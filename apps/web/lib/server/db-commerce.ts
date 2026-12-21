import crypto from 'crypto';
import type {
  AttendanceRecord,
  DiscountCode,
  EventCertificate,
  EventPass,
  EventRegistration,
  FormFieldDefinition,
  PaymentOrder,
  PaymentTransaction,
  RefundRecord,
  RegistrationFormConfig,
  TicketOrder,
  TicketRecord,
  TicketType,
} from '../types';
import {
  assertDatabaseReady,
  generateNextDevRegistrationCode,
  getDevStore,
  isSupabaseConfigured,
  issuePassForRegistrationInDev,
  updateDevStore,
} from './store';
import {
  getSupabaseAdminClient,
  mapRegistrationRow,
  mapTicketRow,
  mapTicketTypeRow,
} from './supabase-db';
import { generateOpaquePassToken } from './crypto';

export const dbCommerce = {
  // ---------------------------------------------------------------------------
  // DYNAMIC REGISTRATION FORM BUILDER & VERSIONING
  // ---------------------------------------------------------------------------
  async getRegistrationForm(eventId: string): Promise<RegistrationFormConfig | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().registrationForms.find((f) => f.eventId === eventId) || null;
    }

    const client = getSupabaseAdminClient();
    const { data: form } = await client
      .from('registration_forms')
      .select('*')
      .eq('event_id', eventId)
      .maybeSingle();

    if (!form) return null;

    let fields: FormFieldDefinition[] = [];
    let versionNumber = 1;
    if (form.active_version_id) {
      const { data: ver } = await client
        .from('registration_form_versions')
        .select('*')
        .eq('id', form.active_version_id)
        .maybeSingle();
      if (ver) {
        versionNumber = ver.version_number || 1;
        fields = Array.isArray(ver.schema_snapshot) ? ver.schema_snapshot : [];
      }
    }

    return {
      id: form.id,
      eventId: form.event_id,
      name: form.name,
      description: form.description,
      isMultiStep: form.is_multi_step,
      allowSaveResume: form.allow_save_resume,
      allowTeam: form.allow_team,
      maxTeamSize: form.max_team_size,
      activeVersionId: form.active_version_id,
      activeVersionNumber: versionNumber,
      fields,
      updatedAt: form.updated_at,
    };
  },

  async saveRegistrationForm(
    eventId: string,
    input: {
      name: string;
      description?: string;
      isMultiStep?: boolean;
      allowSaveResume?: boolean;
      allowTeam?: boolean;
      maxTeamSize?: number;
      fields: FormFieldDefinition[];
    },
    actorId: string
  ): Promise<RegistrationFormConfig> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    const sortedFields = input.fields.map((f, idx) => ({ ...f, displayOrder: idx + 1 }));

    if (!isSupabaseConfigured()) {
      let saved!: RegistrationFormConfig;
      updateDevStore((d) => {
        const existing = d.registrationForms.find((f) => f.eventId === eventId);
        if (existing) {
          existing.name = input.name;
          existing.description = input.description || null;
          existing.isMultiStep = input.isMultiStep ?? existing.isMultiStep;
          existing.allowSaveResume = input.allowSaveResume ?? existing.allowSaveResume;
          existing.allowTeam = input.allowTeam ?? existing.allowTeam;
          existing.maxTeamSize = input.maxTeamSize ?? existing.maxTeamSize;
          existing.activeVersionNumber += 1;
          existing.activeVersionId = crypto.randomUUID();
          existing.fields = sortedFields;
          existing.updatedAt = now;
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            eventId,
            name: input.name,
            description: input.description || null,
            isMultiStep: input.isMultiStep ?? true,
            allowSaveResume: input.allowSaveResume ?? true,
            allowTeam: input.allowTeam ?? false,
            maxTeamSize: input.maxTeamSize ?? 5,
            activeVersionId: crypto.randomUUID(),
            activeVersionNumber: 1,
            fields: sortedFields,
            updatedAt: now,
          };
          d.registrationForms.push(saved);
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    let { data: form } = await client
      .from('registration_forms')
      .select('*')
      .eq('event_id', eventId)
      .maybeSingle();

    if (!form) {
      const { data: created, error } = await client
        .from('registration_forms')
        .insert({
          event_id: eventId,
          name: input.name,
          description: input.description || null,
          is_multi_step: input.isMultiStep ?? true,
          allow_save_resume: input.allowSaveResume ?? true,
          allow_team: input.allowTeam ?? false,
          max_team_size: input.maxTeamSize ?? 5,
          created_by: actorId,
        })
        .select('*')
        .single();
      if (error || !created) throw new Error(error?.message || 'Failed to create form');
      form = created;
    }

    const { data: latestVer } = await client
      .from('registration_form_versions')
      .select('version_number')
      .eq('form_id', form.id)
      .order('version_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextVerNum = (latestVer?.version_number || 0) + 1;
    const { data: ver, error: verErr } = await client
      .from('registration_form_versions')
      .insert({
        form_id: form.id,
        version_number: nextVerNum,
        status: 'PUBLISHED',
        schema_snapshot: sortedFields,
        published_at: now,
        created_by: actorId,
      })
      .select('*')
      .single();

    if (verErr || !ver) throw new Error(verErr?.message || 'Failed to version registration form');

    await client
      .from('registration_forms')
      .update({
        name: input.name,
        description: input.description || null,
        is_multi_step: input.isMultiStep ?? true,
        allow_save_resume: input.allowSaveResume ?? true,
        allow_team: input.allowTeam ?? false,
        max_team_size: input.maxTeamSize ?? 5,
        active_version_id: ver.id,
        updated_at: now,
      })
      .eq('id', form.id);

    return {
      id: form.id,
      eventId,
      name: input.name,
      description: input.description || null,
      isMultiStep: input.isMultiStep ?? true,
      allowSaveResume: input.allowSaveResume ?? true,
      allowTeam: input.allowTeam ?? false,
      maxTeamSize: input.maxTeamSize ?? 5,
      activeVersionId: ver.id,
      activeVersionNumber: nextVerNum,
      fields: sortedFields,
      updatedAt: now,
    };
  },

  // ---------------------------------------------------------------------------
  // TICKET TYPES, DISCOUNTS & ATOMIC INVENTORY RESERVATIONS
  // ---------------------------------------------------------------------------
  async listTicketTypes(eventId: string, includeInactive = false): Promise<TicketType[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().ticketTypes.filter((t) => t.eventId === eventId);
      if (!includeInactive) list = list.filter((t) => t.isActive);
      return list.sort((a, b) => a.displayOrder - b.displayOrder);
    }
    const client = getSupabaseAdminClient();
    await client.rpc('fn_release_expired_reservations');
    let q = client.from('ticket_types').select('*').eq('event_id', eventId);
    if (!includeInactive) q = q.eq('is_active', true);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map(mapTicketTypeRow);
  },

  async upsertTicketType(input: Partial<TicketType> & { eventId: string; name: string; pricePaise: number; totalQuantity: number }): Promise<TicketType> {
    assertDatabaseReady();
    if (!Number.isInteger(input.pricePaise) || input.pricePaise < 0) {
      throw new Error('Ticket price must be a non-negative integer in paise.');
    }
    if (!isSupabaseConfigured()) {
      let saved!: TicketType;
      updateDevStore((d) => {
        const existing = input.id ? d.ticketTypes.find((t) => t.id === input.id) : null;
        if (existing) {
          Object.assign(existing, input);
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            eventId: input.eventId,
            name: input.name,
            tamilName: input.tamilName || null,
            description: input.description || null,
            pricePaise: input.pricePaise,
            currency: input.currency || 'INR',
            totalQuantity: input.totalQuantity,
            reservedQuantity: 0,
            soldQuantity: 0,
            salesOpenAt: input.salesOpenAt || null,
            salesCloseAt: input.salesCloseAt || null,
            minPerOrder: input.minPerOrder ?? 1,
            maxPerOrder: input.maxPerOrder ?? 5,
            eligibility: input.eligibility || null,
            isRefundable: Boolean(input.isRefundable),
            cancellationPolicy: input.cancellationPolicy || null,
            isActive: input.isActive !== false,
            displayOrder: input.displayOrder ?? d.ticketTypes.filter((t) => t.eventId === input.eventId).length + 1,
          };
          d.ticketTypes.push(saved);
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('ticket_types')
      .upsert({
        ...(input.id ? { id: input.id } : {}),
        event_id: input.eventId,
        name: input.name,
        tamil_name: input.tamilName || null,
        description: input.description || null,
        price_paise: input.pricePaise,
        currency: input.currency || 'INR',
        total_quantity: input.totalQuantity,
        sales_open_at: input.salesOpenAt || null,
        sales_close_at: input.salesCloseAt || null,
        min_per_order: input.minPerOrder ?? 1,
        max_per_order: input.maxPerOrder ?? 5,
        eligibility: input.eligibility || null,
        is_refundable: Boolean(input.isRefundable),
        cancellation_policy: input.cancellationPolicy || null,
        is_active: input.isActive !== false,
        display_order: input.displayOrder ?? 1,
        updated_at: new Date().toISOString(),
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save ticket type');
    return mapTicketTypeRow(data);
  },

  async validateDiscountCode(code: string, eventId: string, subtotalPaise: number): Promise<{
    valid: boolean;
    discountPaise: number;
    discountRecord?: DiscountCode;
    reason?: string;
  }> {
    assertDatabaseReady();
    const clean = code.trim().toUpperCase();
    let rec: DiscountCode | undefined;
    if (!isSupabaseConfigured()) {
      rec = getDevStore().discountCodes.find(
        (d) => d.code.toUpperCase() === clean && d.isActive && (!d.eventId || d.eventId === eventId)
      );
    } else {
      const client = getSupabaseAdminClient();
      const { data } = await client
        .from('discount_codes')
        .select('*')
        .ilike('code', clean)
        .eq('is_active', true)
        .maybeSingle();
      if (data && (!data.event_id || data.event_id === eventId)) {
        rec = {
          id: data.id,
          eventId: data.event_id,
          code: data.code,
          description: data.description,
          discountType: data.discount_type,
          discountValue: data.discount_value,
          maxDiscountPaise: data.max_discount_paise,
          minOrderPaise: data.min_order_paise,
          maxUses: data.max_uses,
          usedCount: data.used_count,
          validFrom: data.valid_from,
          validUntil: data.valid_until,
          isActive: data.is_active,
        };
      }
    }

    if (!rec) return { valid: false, discountPaise: 0, reason: 'Invalid or inactive discount code.' };
    const now = Date.now();
    if (rec.validFrom && new Date(rec.validFrom).getTime() > now) {
      return { valid: false, discountPaise: 0, reason: 'Discount code is not active yet.' };
    }
    if (rec.validUntil && new Date(rec.validUntil).getTime() < now) {
      return { valid: false, discountPaise: 0, reason: 'Discount code has expired.' };
    }
    if (rec.maxUses !== null && rec.maxUses !== undefined && rec.usedCount >= rec.maxUses) {
      return { valid: false, discountPaise: 0, reason: 'Discount code usage limit reached.' };
    }
    if (subtotalPaise < rec.minOrderPaise) {
      return {
        valid: false,
        discountPaise: 0,
        reason: `Minimum order value of ₹${(rec.minOrderPaise / 100).toFixed(2)} required.`,
      };
    }

    let discountPaise =
      rec.discountType === 'PERCENTAGE'
        ? Math.floor((subtotalPaise * rec.discountValue) / 100)
        : rec.discountValue;

    if (rec.maxDiscountPaise && discountPaise > rec.maxDiscountPaise) {
      discountPaise = rec.maxDiscountPaise;
    }
    discountPaise = Math.min(discountPaise, subtotalPaise);

    return { valid: true, discountPaise, discountRecord: rec };
  },

  async createTicketOrderWithReservation(input: {
    eventId: string;
    registrationId?: string | null;
    userId: string;
    items: Array<{ ticketTypeId: string; quantity: number }>;
    discountCode?: string;
    additionalFeePaise?: number;
  }): Promise<{ order: TicketOrder; reserved: boolean; error?: string }> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const orderId = crypto.randomUUID();
    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const ticketTypes = await this.listTicketTypes(input.eventId, false);
    const resolvedItems: TicketOrder['items'] = [];
    let subtotalPaise = input.additionalFeePaise || 0;

    for (const reqItem of input.items) {
      const tt = ticketTypes.find((t) => t.id === reqItem.ticketTypeId);
      if (!tt) {
        return { order: null as any, reserved: false, error: 'Selected ticket type is unavailable.' };
      }
      if (reqItem.quantity < tt.minPerOrder || reqItem.quantity > tt.maxPerOrder) {
        return {
          order: null as any,
          reserved: false,
          error: `Quantity for ${tt.name} must be between ${tt.minPerOrder} and ${tt.maxPerOrder}.`,
        };
      }
      const lineTotal = tt.pricePaise * reqItem.quantity;
      subtotalPaise += lineTotal;
      resolvedItems.push({
        ticketTypeId: tt.id,
        ticketName: tt.name,
        unitPricePaise: tt.pricePaise,
        quantity: reqItem.quantity,
        lineTotalPaise: lineTotal,
      });
    }

    let discountPaise = 0;
    let discountCodeId: string | null = null;
    if (input.discountCode) {
      const disc = await this.validateDiscountCode(input.discountCode, input.eventId, subtotalPaise);
      if (!disc.valid) {
        return { order: null as any, reserved: false, error: disc.reason };
      }
      discountPaise = disc.discountPaise;
      discountCodeId = disc.discountRecord?.id || null;
    }

    const totalPaise = Math.max(0, subtotalPaise - discountPaise);

    if (!isSupabaseConfigured()) {
      let reservationOk = true;
      let errMsg = '';
      let createdOrder!: TicketOrder;

      updateDevStore((d) => {
        for (const reqItem of input.items) {
          const tt = d.ticketTypes.find((t) => t.id === reqItem.ticketTypeId);
          if (!tt) {
            reservationOk = false;
            errMsg = 'Ticket type not found.';
            return;
          }
          const available = tt.totalQuantity - tt.reservedQuantity - tt.soldQuantity;
          if (available < reqItem.quantity) {
            reservationOk = false;
            errMsg = `Insufficient tickets remaining for ${tt.name}. Only ${Math.max(0, available)} left.`;
            return;
          }
        }

        for (const reqItem of input.items) {
          const tt = d.ticketTypes.find((t) => t.id === reqItem.ticketTypeId)!;
          tt.reservedQuantity += reqItem.quantity;
        }

        createdOrder = {
          id: orderId,
          orderNumber,
          eventId: input.eventId,
          registrationId: input.registrationId || null,
          userId: input.userId,
          subtotalPaise,
          discountPaise,
          taxPaise: 0,
          totalPaise,
          currency: 'INR',
          discountCode: input.discountCode || null,
          status: totalPaise === 0 ? 'PAID' : 'RESERVED',
          items: resolvedItems,
          expiresAt,
          createdAt: now,
          updatedAt: now,
        };
        d.ticketOrders.push(createdOrder);
      });

      if (!reservationOk) {
        return { order: null as any, reserved: false, error: errMsg };
      }
      return { order: createdOrder, reserved: true };
    }

    const client = getSupabaseAdminClient();
    const { data: orderRow, error: orderErr } = await client
      .from('ticket_orders')
      .insert({
        id: orderId,
        order_number: orderNumber,
        event_id: input.eventId,
        registration_id: input.registrationId || null,
        user_id: input.userId,
        subtotal_paise: subtotalPaise,
        discount_paise: discountPaise,
        tax_paise: 0,
        total_paise: totalPaise,
        currency: 'INR',
        discount_code_id: discountCodeId,
        status: 'RESERVED',
        expires_at: expiresAt,
      })
      .select('*')
      .single();

    if (orderErr || !orderRow) {
      return { order: null as any, reserved: false, error: orderErr?.message || 'Failed to create ticket order' };
    }

    await client.from('ticket_order_items').insert(
      resolvedItems.map((it) => ({
        ticket_order_id: orderId,
        ticket_type_id: it.ticketTypeId,
        ticket_name_snapshot: it.ticketName,
        unit_price_paise: it.unitPricePaise,
        quantity: it.quantity,
        line_total_paise: it.lineTotalPaise,
      }))
    );

    for (const reqItem of input.items) {
      const { data: ok, error: resErr } = await client.rpc('fn_reserve_ticket_inventory', {
        p_ticket_type_id: reqItem.ticketTypeId,
        p_quantity: reqItem.quantity,
        p_order_id: orderId,
        p_user_id: input.userId,
        p_expires_at: expiresAt,
      });
      if (resErr || !ok) {
        await client.from('ticket_orders').update({ status: 'CANCELLED' }).eq('id', orderId);
        return {
          order: null as any,
          reserved: false,
          error: 'Tickets sold out or insufficient inventory remaining.',
        };
      }
    }

    return {
      order: {
        id: orderRow.id,
        orderNumber: orderRow.order_number,
        eventId: orderRow.event_id,
        registrationId: orderRow.registration_id,
        userId: orderRow.user_id,
        subtotalPaise,
        discountPaise,
        taxPaise: 0,
        totalPaise,
        currency: 'INR',
        discountCode: input.discountCode || null,
        status: 'RESERVED',
        items: resolvedItems,
        expiresAt,
        createdAt: now,
        updatedAt: now,
      },
      reserved: true,
    };
  },

  async issueTicketsForOrderOrRegistration(input: {
    eventId: string;
    registration?: EventRegistration | null;
    ticketOrder?: TicketOrder | null;
    userId: string;
    attendeeName: string;
    attendeePhone?: string;
    attendeeEmail?: string;
  }): Promise<{ tickets: TicketRecord[]; legacyPass: EventPass | null }> {
    assertDatabaseReady();
    const now = new Date().toISOString();

    if (!isSupabaseConfigured()) {
      const issued: TicketRecord[] = [];
      let legacyPass: EventPass | null = null;
      updateDevStore((d) => {
        if (input.ticketOrder) {
          const ord = d.ticketOrders.find((o) => o.id === input.ticketOrder!.id);
          if (ord && ord.status !== 'PAID') {
            ord.status = 'PAID';
            ord.updatedAt = now;
            for (const item of ord.items) {
              const tt = d.ticketTypes.find((t) => t.id === item.ticketTypeId);
              if (tt) {
                tt.reservedQuantity = Math.max(0, tt.reservedQuantity - item.quantity);
                tt.soldQuantity += item.quantity;
              }
            }
          }
          const existing = d.tickets.filter((t) => t.ticketOrderId === input.ticketOrder!.id);
          if (existing.length > 0) {
            issued.push(...existing);
          } else {
            for (const item of input.ticketOrder.items) {
              for (let q = 0; q < item.quantity; q++) {
                const tkt: TicketRecord = {
                  id: crypto.randomUUID(),
                  ticketCode: `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
                  ticketOrderId: input.ticketOrder.id,
                  ticketTypeId: item.ticketTypeId,
                  ticketTypeName: item.ticketName,
                  eventId: input.eventId,
                  registrationId: input.registration?.id || null,
                  registrationCode: input.registration?.registrationCode || null,
                  userId: input.userId,
                  attendeeName: input.attendeeName,
                  attendeePhone: input.attendeePhone || null,
                  attendeeEmail: input.attendeeEmail || null,
                  passToken: generateOpaquePassToken(),
                  status: 'ACTIVE',
                  unitPricePaise: item.unitPricePaise,
                  issuedAt: now,
                };
                d.tickets.push(tkt);
                issued.push(tkt);
              }
            }
          }
        }

        if (input.registration) {
          legacyPass = issuePassForRegistrationInDev(d, input.registration);
          if (issued.length === 0) {
            const existingForReg = d.tickets.filter((t) => t.registrationId === input.registration!.id);
            if (existingForReg.length > 0) {
              issued.push(...existingForReg);
            } else {
              const tkt: TicketRecord = {
                id: crypto.randomUUID(),
                ticketCode: `TKT-${input.registration.registrationCode}`,
                eventId: input.eventId,
                registrationId: input.registration.id,
                registrationCode: input.registration.registrationCode,
                userId: input.userId,
                attendeeName: input.attendeeName,
                attendeePhone: input.attendeePhone || null,
                attendeeEmail: input.attendeeEmail || null,
                passToken: legacyPass.passToken,
                status: 'ACTIVE',
                unitPricePaise: input.registration.feePaise,
                issuedAt: now,
              };
              d.tickets.push(tkt);
              issued.push(tkt);
            }
          }
        }
      });
      return { tickets: issued, legacyPass };
    }

    const client = getSupabaseAdminClient();
    const issued: TicketRecord[] = [];
    let legacyPass: EventPass | null = null;

    if (input.ticketOrder) {
      await client.rpc('fn_confirm_ticket_order', { p_order_id: input.ticketOrder.id });
      const { data: existingTkts } = await client
        .from('tickets')
        .select('*')
        .eq('ticket_order_id', input.ticketOrder.id);

      if (existingTkts && existingTkts.length > 0) {
        issued.push(...existingTkts.map(mapTicketRow));
      } else {
        const toInsert: any[] = [];
        for (const item of input.ticketOrder.items) {
          for (let q = 0; q < item.quantity; q++) {
            toInsert.push({
              ticket_code: `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
              ticket_order_id: input.ticketOrder.id,
              ticket_type_id: item.ticketTypeId,
              event_id: input.eventId,
              registration_id: input.registration?.id || null,
              user_id: input.userId,
              attendee_name: input.attendeeName,
              attendee_phone: input.attendeePhone || null,
              attendee_email: input.attendeeEmail || null,
              pass_token: generateOpaquePassToken(),
              status: 'ACTIVE',
              unit_price_paise: item.unitPricePaise,
            });
          }
        }
        const { data: insertedTkts } = await client.from('tickets').insert(toInsert).select('*');
        issued.push(...(insertedTkts || []).map(mapTicketRow));
      }
    }

    if (input.registration) {
      const { data: existingPass } = await client
        .from('event_passes')
        .select('*')
        .eq('registration_id', input.registration.id)
        .maybeSingle();

      const passToken = existingPass?.pass_token || issued[0]?.passToken || generateOpaquePassToken();
      if (!existingPass) {
        const { data: createdPass } = await client
          .from('event_passes')
          .insert({
            registration_id: input.registration.id,
            event_id: input.eventId,
            user_id: input.userId,
            pass_token: passToken,
            status: 'ACTIVE',
          })
          .select('*')
          .single();
        if (createdPass) {
          legacyPass = {
            id: createdPass.id,
            registrationId: createdPass.registration_id,
            registrationCode: input.registration.registrationCode,
            eventId: createdPass.event_id,
            userId: createdPass.user_id,
            passToken: createdPass.pass_token,
            status: createdPass.status,
            issuedAt: createdPass.issued_at,
          };
        }
      } else {
        legacyPass = {
          id: existingPass.id,
          registrationId: existingPass.registration_id,
          registrationCode: input.registration.registrationCode,
          eventId: existingPass.event_id,
          userId: existingPass.user_id,
          passToken: existingPass.pass_token,
          status: existingPass.status,
          issuedAt: existingPass.issued_at,
        };
      }

      if (issued.length === 0) {
        const { data: tkt } = await client
          .from('tickets')
          .insert({
            ticket_code: `TKT-${input.registration.registrationCode}`,
            event_id: input.eventId,
            registration_id: input.registration.id,
            user_id: input.userId,
            attendee_name: input.attendeeName,
            attendee_phone: input.attendeePhone || null,
            attendee_email: input.attendeeEmail || null,
            pass_token: passToken,
            status: 'ACTIVE',
            unit_price_paise: input.registration.feePaise,
          })
          .select('*')
          .single();
        if (tkt) issued.push(mapTicketRow(tkt));
      }
    }

    return { tickets: issued, legacyPass };
  },

  async listTicketsForUser(userId: string): Promise<TicketRecord[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().tickets.filter((t) => t.userId === userId);
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('tickets')
      .select('*')
      .eq('user_id', userId)
      .order('issued_at', { ascending: false });
    return (data || []).map(mapTicketRow);
  },

  async listTickets(filters?: { eventId?: string }): Promise<TicketRecord[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().tickets;
      if (filters?.eventId) list = list.filter((t) => t.eventId === filters.eventId);
      return list;
    }
    const client = getSupabaseAdminClient();
    const buildQuery = (selectClause: string) => {
      let q = client.from('tickets').select(selectClause);
      if (filters?.eventId) q = q.eq('event_id', filters.eventId);
      return q.order('issued_at', { ascending: false });
    };
    let { data, error } = await buildQuery('*, ticket_types(name), event_registrations(registration_code)');
    if (error) {
      const fallback = await buildQuery('*');
      data = fallback.data;
    }
    return (data || []).map(mapTicketRow);
  },

  async listTicketsForEvent(eventId: string): Promise<TicketRecord[]> {
    return this.listTickets({ eventId });
  },

  async revokeTicket(ticketId: string, reason: string): Promise<void> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        const t = d.tickets.find((x) => x.id === ticketId);
        if (t) {
          t.status = 'REVOKED';
          t.revokedAt = now;
          t.revokedReason = reason;
        }
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client
      .from('tickets')
      .update({ status: 'REVOKED', revoked_at: now, revoked_reason: reason })
      .eq('id', ticketId);
  },

  // ---------------------------------------------------------------------------
  // REGISTRATIONS
  // ---------------------------------------------------------------------------
  async listRegistrations(filters?: { userId?: string; eventId?: string; districtId?: string }): Promise<EventRegistration[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().registrations;
      if (filters?.userId) list = list.filter((r) => r.userId === filters.userId);
      if (filters?.eventId) list = list.filter((r) => r.eventId === filters.eventId);
      if (filters?.districtId) list = list.filter((r) => r.districtId === filters.districtId);
      return list;
    }
    const client = getSupabaseAdminClient();
    let q = client.from('event_registrations').select('*');
    if (filters?.userId) q = q.eq('user_id', filters.userId);
    if (filters?.eventId) q = q.eq('event_id', filters.eventId);
    if (filters?.districtId) q = q.eq('district_id', filters.districtId);
    const { data } = await q.order('created_at', { ascending: false });
    return (data || []).map(mapRegistrationRow);
  },

  async getRegistrationById(id: string): Promise<EventRegistration | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().registrations.find((r) => r.id === id) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('event_registrations').select('*').eq('id', id).maybeSingle();
    return data ? mapRegistrationRow(data) : null;
  },

  async upsertRegistration(input: {
    eventId: string;
    eventCode: string;
    userId: string;
    districtId?: string | null;
    categoryId?: string | null;
    categoryName?: string | null;
    formVersionId?: string | null;
    ticketTypeId?: string | null;
    ticketQuantity?: number;
    fullName: string;
    phone: string;
    email: string;
    district: string;
    city: string;
    dateOfBirth?: string | null;
    guardianName?: string | null;
    guardianPhone?: string | null;
    cakeName?: string | null;
    experienceLevel?: string | null;
    participantDescription?: string | null;
    specialRequirements?: string | null;
    registrationType?: 'INDIVIDUAL' | 'TEAM';
    teamName?: string | null;
    teamMembers?: EventRegistration['teamMembers'];
    answersJson?: Record<string, unknown>;
    feePaise: number;
    discountCode?: string | null;
    discountPaise?: number;
    totalPaise: number;
    status: EventRegistration['status'];
    paymentStatus: EventRegistration['paymentStatus'];
    policyVersionAccepted?: string | null;
    consentAcceptedAt?: string | null;
  }): Promise<{ registration: EventRegistration; duplicateConfirmed: boolean }> {
    assertDatabaseReady();
    const now = new Date().toISOString();

    if (!isSupabaseConfigured()) {
      let saved!: EventRegistration;
      let duplicateConfirmed = false;
      updateDevStore((d) => {
        const existing = d.registrations.find(
          (r) =>
            r.eventId === input.eventId &&
            r.userId === input.userId &&
            r.status !== 'CANCELLED' &&
            r.status !== 'REJECTED'
        );
        if (existing && existing.status === 'CONFIRMED' && (existing.paymentStatus === 'PAID' || existing.feePaise === 0)) {
          duplicateConfirmed = true;
          saved = existing;
          return;
        }
        if (existing) {
          Object.assign(existing, {
            ...input,
            updatedAt: now,
          });
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            registrationCode: generateNextDevRegistrationCode(d, input.eventCode),
            eventId: input.eventId,
            userId: input.userId,
            districtId: input.districtId || null,
            categoryId: input.categoryId || null,
            categoryName: input.categoryName || null,
            formVersionId: input.formVersionId || null,
            ticketTypeId: input.ticketTypeId || null,
            ticketQuantity: input.ticketQuantity || 1,
            fullName: input.fullName,
            phone: input.phone,
            email: input.email,
            district: input.district,
            city: input.city,
            dateOfBirth: input.dateOfBirth || null,
            guardianName: input.guardianName || null,
            guardianPhone: input.guardianPhone || null,
            cakeName: input.cakeName || null,
            experienceLevel: input.experienceLevel || null,
            participantDescription: input.participantDescription || null,
            specialRequirements: input.specialRequirements || null,
            registrationType: input.registrationType || 'INDIVIDUAL',
            teamName: input.teamName || null,
            teamMembers: input.teamMembers || [],
            answersJson: input.answersJson || {},
            feePaise: input.feePaise,
            discountCode: input.discountCode || null,
            discountPaise: input.discountPaise || 0,
            taxPaise: 0,
            totalPaise: input.totalPaise,
            currency: 'INR',
            status: input.status,
            paymentStatus: input.paymentStatus,
            eligibilityStatus: 'PENDING_REVIEW',
            policyVersionAccepted: input.policyVersionAccepted || null,
            consentAcceptedAt: input.consentAcceptedAt || null,
            createdAt: now,
            updatedAt: now,
          };
          d.registrations.push(saved);
        }
      });
      return { registration: saved, duplicateConfirmed };
    }

    const client = getSupabaseAdminClient();
    const { data: existing } = await client
      .from('event_registrations')
      .select('*')
      .eq('event_id', input.eventId)
      .eq('user_id', input.userId)
      .not('status', 'in', '("CANCELLED","REJECTED")')
      .maybeSingle();

    if (existing && existing.status === 'CONFIRMED' && (existing.payment_status === 'PAID' || existing.fee_paise === 0)) {
      return { registration: mapRegistrationRow(existing), duplicateConfirmed: true };
    }

    const dbPayload = {
      event_id: input.eventId,
      user_id: input.userId,
      district_id: input.districtId || null,
      category_id: input.categoryId || null,
      form_version_id: input.formVersionId || null,
      ticket_type_id: input.ticketTypeId || null,
      ticket_quantity: input.ticketQuantity || 1,
      full_name: input.fullName,
      phone: input.phone,
      email: input.email,
      district: input.district,
      city: input.city,
      date_of_birth: input.dateOfBirth || null,
      guardian_name: input.guardianName || null,
      guardian_phone: input.guardianPhone || null,
      cake_name: input.cakeName || null,
      experience_level: input.experienceLevel || null,
      participant_description: input.participantDescription || null,
      special_requirements: input.specialRequirements || null,
      registration_type: input.registrationType || 'INDIVIDUAL',
      team_name: input.teamName || null,
      answers_json: input.answersJson || {},
      fee_paise: input.feePaise,
      discount_code: input.discountCode || null,
      discount_paise: input.discountPaise || 0,
      tax_paise: 0,
      total_paise: input.totalPaise,
      currency: 'INR',
      status: input.status,
      payment_status: input.paymentStatus,
      policy_version_accepted: input.policyVersionAccepted || null,
      consent_accepted_at: input.consentAcceptedAt || null,
      updated_at: now,
    };

    if (existing) {
      const { data: updated, error } = await client
        .from('event_registrations')
        .update(dbPayload)
        .eq('id', existing.id)
        .select('*')
        .single();
      if (error || !updated) throw new Error(error?.message || 'Failed to update registration');
      return { registration: mapRegistrationRow(updated), duplicateConfirmed: false };
    }

    const { data: regCode } = await client.rpc('fn_generate_event_reg_code', {
      p_event_code: input.eventCode,
    });

    const { data: created, error } = await client
      .from('event_registrations')
      .insert({
        ...dbPayload,
        registration_code: regCode || `THZ-${input.eventCode.toUpperCase()}-${Date.now().toString().slice(-6)}`,
        eligibility_status: 'PENDING_REVIEW',
      })
      .select('*')
      .single();

    if (error || !created) throw new Error(error?.message || 'Failed to insert registration');
    return { registration: mapRegistrationRow(created), duplicateConfirmed: false };
  },

  async updateRegistrationStatus(
    registrationId: string,
    patch: Partial<{
      status: EventRegistration['status'];
      paymentStatus: EventRegistration['paymentStatus'];
      eligibilityStatus: EventRegistration['eligibilityStatus'];
      approvedBy: string;
      approvedAt: string;
      rejectionReason: string;
    }>
  ): Promise<EventRegistration | null> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let updated: EventRegistration | null = null;
      updateDevStore((d) => {
        const reg = d.registrations.find((r) => r.id === registrationId);
        if (!reg) return;
        Object.assign(reg, patch, { updatedAt: now });
        updated = reg;
      });
      return updated;
    }
    const client = getSupabaseAdminClient();
    const dbPatch: Record<string, unknown> = { updated_at: now };
    if (patch.status) dbPatch.status = patch.status;
    if (patch.paymentStatus) dbPatch.payment_status = patch.paymentStatus;
    if (patch.eligibilityStatus) dbPatch.eligibility_status = patch.eligibilityStatus;
    if (patch.approvedBy) dbPatch.approved_by = patch.approvedBy;
    if (patch.approvedAt) dbPatch.approved_at = patch.approvedAt;
    if (patch.rejectionReason !== undefined) dbPatch.rejection_reason = patch.rejectionReason;
    const { data } = await client
      .from('event_registrations')
      .update(dbPatch)
      .eq('id', registrationId)
      .select('*')
      .maybeSingle();
    return data ? mapRegistrationRow(data) : null;
  },

  // ---------------------------------------------------------------------------
  // PAYMENTS, WEBHOOKS & REFUNDS
  // ---------------------------------------------------------------------------
  async createPaymentOrder(order: PaymentOrder): Promise<PaymentOrder> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.paymentOrders.push(order);
      });
      return order;
    }
    const client = getSupabaseAdminClient();
    await client.from('payment_orders').insert({
      id: order.id,
      registration_id: order.registrationId,
      ticket_order_id: order.ticketOrderId || null,
      event_id: order.eventId || null,
      district_id: order.districtId || null,
      user_id: order.userId,
      gateway: order.gateway,
      gateway_order_id: order.gatewayOrderId,
      amount_paise: order.amountPaise,
      currency: order.currency,
      receipt_number: order.receiptNumber,
      status: order.status,
      is_test_mode: order.isTestMode,
    });
    return order;
  },

  async getPaymentOrderByGatewayId(gatewayOrderId: string): Promise<PaymentOrder | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().paymentOrders.find((o) => o.gatewayOrderId === gatewayOrderId) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('payment_orders')
      .select('*')
      .eq('gateway_order_id', gatewayOrderId)
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      registrationId: data.registration_id,
      ticketOrderId: data.ticket_order_id,
      eventId: data.event_id,
      districtId: data.district_id,
      userId: data.user_id,
      gateway: data.gateway,
      gatewayOrderId: data.gateway_order_id,
      amountPaise: data.amount_paise,
      currency: data.currency,
      receiptNumber: data.receipt_number,
      status: data.status,
      isTestMode: data.is_test_mode,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async listPayments(filters?: { userId?: string; eventId?: string; districtId?: string }): Promise<PaymentTransaction[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().payments;
      if (filters?.userId) list = list.filter((p) => p.userId === filters.userId);
      if (filters?.eventId) list = list.filter((p) => p.eventId === filters.eventId);
      if (filters?.districtId) list = list.filter((p) => p.districtId === filters.districtId);
      return list;
    }
    const client = getSupabaseAdminClient();
    let q = client.from('payments').select('*');
    if (filters?.userId) q = q.eq('user_id', filters.userId);
    if (filters?.eventId) q = q.eq('event_id', filters.eventId);
    if (filters?.districtId) q = q.eq('district_id', filters.districtId);
    const { data } = await q.order('created_at', { ascending: false });
    return (data || []).map((r: any) => ({
      id: r.id,
      paymentOrderId: r.payment_order_id,
      registrationId: r.registration_id,
      ticketOrderId: r.ticket_order_id,
      eventId: r.event_id,
      districtId: r.district_id,
      registrationCode: r.registration_code || '',
      userId: r.user_id,
      participantName: r.participant_name || '',
      gateway: r.gateway,
      gatewayOrderId: r.gateway_order_id,
      gatewayPaymentId: r.gateway_payment_id,
      amountPaise: r.amount_paise,
      currency: r.currency,
      method: r.method,
      status: r.status,
      verifiedVia: r.verified_via,
      failureReason: r.failure_reason,
      paidAt: r.paid_at,
      createdAt: r.created_at,
    }));
  },

  async recordPaymentTransaction(tx: PaymentTransaction): Promise<void> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        const ord = d.paymentOrders.find((o) => o.id === tx.paymentOrderId);
        if (ord) {
          ord.status = tx.status === 'CAPTURED' ? 'PAID' : (tx.status as any);
          ord.updatedAt = now;
        }
        d.payments.push(tx);
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client
      .from('payment_orders')
      .update({
        status: tx.status === 'CAPTURED' ? 'PAID' : tx.status,
        updated_at: now,
      })
      .eq('id', tx.paymentOrderId);

    await client.from('payments').insert({
      id: tx.id,
      payment_order_id: tx.paymentOrderId,
      registration_id: tx.registrationId,
      ticket_order_id: tx.ticketOrderId || null,
      event_id: tx.eventId || null,
      district_id: tx.districtId || null,
      user_id: tx.userId,
      gateway: tx.gateway,
      gateway_order_id: tx.gatewayOrderId,
      gateway_payment_id: tx.gatewayPaymentId || null,
      amount_paise: tx.amountPaise,
      currency: tx.currency,
      method: tx.method || null,
      status: tx.status,
      verified_via: tx.verifiedVia || null,
      failure_reason: tx.failureReason || null,
      paid_at: tx.paidAt || null,
    });
  },

  async recordWebhookEventIfNew(eventId: string, eventType: string, orderId?: string, paymentId?: string, payload?: unknown): Promise<boolean> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let isNew = false;
      updateDevStore((d) => {
        if (!d.webhookEventIds.includes(eventId)) {
          d.webhookEventIds.push(eventId);
          isNew = true;
        }
      });
      return isNew;
    }
    const client = getSupabaseAdminClient();
    const { data: existing } = await client
      .from('payment_webhook_events')
      .select('id')
      .eq('gateway_event_id', eventId)
      .maybeSingle();
    if (existing) return false;
    await client.from('payment_webhook_events').insert({
      gateway: 'RAZORPAY',
      gateway_event_id: eventId,
      event_type: eventType,
      gateway_order_id: orderId || null,
      gateway_payment_id: paymentId || null,
      payload: payload || {},
      status: 'PROCESSED',
      processed_at: new Date().toISOString(),
    });
    return true;
  },

  async listRefunds(filters?: { districtId?: string; eventId?: string }): Promise<RefundRecord[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().refunds;
      if (filters?.districtId) list = list.filter((r) => r.districtId === filters.districtId);
      if (filters?.eventId) list = list.filter((r) => r.eventId === filters.eventId);
      return list;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('refunds').select('*').order('created_at', { ascending: false });
    return (data || []).map((r: any) => ({
      id: r.id,
      paymentId: r.payment_id,
      registrationId: r.registration_id,
      ticketOrderId: r.ticket_order_id,
      gatewayRefundId: r.gateway_refund_id,
      amountPaise: r.amount_paise,
      refundType: r.refund_type || 'FULL',
      reason: r.reason,
      status: r.status,
      requestedBy: r.requested_by,
      approvedBy: r.approved_by,
      notes: r.notes,
      processedAt: r.processed_at,
      createdAt: r.created_at,
    }));
  },

  async createRefundRecord(input: Omit<RefundRecord, 'id' | 'createdAt'>): Promise<RefundRecord> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      const rec: RefundRecord = { id: crypto.randomUUID(), ...input, createdAt: now };
      updateDevStore((d) => {
        d.refunds.unshift(rec);
      });
      return rec;
    }
    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('refunds')
      .insert({
        payment_id: input.paymentId,
        registration_id: input.registrationId || null,
        ticket_order_id: input.ticketOrderId || null,
        amount_paise: input.amountPaise,
        refund_type: input.refundType,
        reason: input.reason,
        status: input.status,
        requested_by: input.requestedBy || null,
        notes: input.notes || null,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to create refund record');
    return {
      id: data.id,
      paymentId: data.payment_id,
      registrationId: data.registration_id,
      ticketOrderId: data.ticket_order_id,
      amountPaise: data.amount_paise,
      refundType: data.refund_type,
      reason: data.reason,
      status: data.status,
      requestedBy: data.requested_by,
      createdAt: data.created_at,
    };
  },

  // ---------------------------------------------------------------------------
  // QR PASS VERIFICATION & ATOMIC ATTENDANCE CHECK-IN
  // ---------------------------------------------------------------------------
  async verifyAndCheckIn(input: {
    eventId?: string;
    passToken?: string;
    registrationCode?: string;
    ticketCode?: string;
    checkIn: boolean;
    actorId: string;
    entryLocation?: string;
    isManualOverride?: boolean;
    overrideReason?: string;
  }) {
    assertDatabaseReady();
    const now = new Date().toISOString();

    // Support both unified `tickets` and legacy `event_passes`
    if (!isSupabaseConfigured()) {
      const store = getDevStore();
      const ticket = input.passToken
        ? store.tickets.find((t) => t.passToken === input.passToken!.trim())
        : input.ticketCode
        ? store.tickets.find((t) => t.ticketCode.toUpperCase() === input.ticketCode!.trim().toUpperCase())
        : input.registrationCode
        ? store.tickets.find((t) => t.registrationCode?.toUpperCase() === input.registrationCode!.trim().toUpperCase())
        : undefined;

      const reg = ticket?.registrationId
        ? store.registrations.find((r) => r.id === ticket.registrationId)
        : input.registrationCode
        ? store.registrations.find((r) => r.registrationCode.toUpperCase() === input.registrationCode!.trim().toUpperCase())
        : undefined;

      const pass = input.passToken
        ? store.passes.find((p) => p.passToken === input.passToken!.trim())
        : reg
        ? store.passes.find((p) => p.registrationId === reg.id)
        : undefined;

      if (!ticket && !reg && !pass) {
        return { success: false, status: 'INVALID_TICKET', message: 'Invalid ticket or pass token.' };
      }

      const targetEventId = ticket?.eventId || reg?.eventId || pass?.eventId;
      if (input.eventId && targetEventId !== input.eventId) {
        return { success: false, status: 'WRONG_EVENT', message: 'This ticket belongs to a different event.' };
      }

      if (ticket?.status === 'CANCELLED' || reg?.status === 'CANCELLED') {
        return { success: false, status: 'CANCELLED_TICKET', message: 'Ticket has been cancelled.' };
      }

      if (ticket?.status === 'REVOKED' || pass?.status === 'REVOKED') {
        return { success: false, status: 'REVOKED_TICKET', message: 'Ticket has been revoked by administration.' };
      }

      if (reg && reg.feePaise > 0 && reg.paymentStatus !== 'PAID') {
        return {
          success: false,
          status: 'PAYMENT_PENDING',
          message: 'Payment pending for this registration.',
          registration: { registrationCode: reg.registrationCode, fullName: reg.fullName },
        };
      }

      if (reg && reg.status !== 'CONFIRMED' && !input.isManualOverride) {
        return {
          success: false,
          status: 'REGISTRATION_NOT_CONFIRMED',
          message: 'Registration is not confirmed yet.',
          registration: { registrationCode: reg.registrationCode, fullName: reg.fullName },
        };
      }

      const existingAtt = store.attendance.find(
        (a) =>
          (ticket && a.ticketId === ticket.id) ||
          (reg && a.registrationId === reg.id)
      );

      if (existingAtt) {
        return {
          success: false,
          status: 'ALREADY_CHECKED_IN',
          message: 'Already checked in.',
          checkedInAt: existingAtt.checkedInAt,
          registration: {
            registrationCode: reg?.registrationCode || ticket?.ticketCode,
            fullName: reg?.fullName || ticket?.attendeeName,
            categoryName: reg?.categoryName || ticket?.ticketTypeName,
          },
        };
      }

      if (input.checkIn) {
        updateDevStore((d) => {
          d.attendance.push({
            id: crypto.randomUUID(),
            eventId: targetEventId!,
            districtId: reg?.districtId || null,
            registrationId: reg?.id || null,
            ticketId: ticket?.id || null,
            registrationCode: reg?.registrationCode || ticket?.ticketCode || 'PASS',
            participantName: reg?.fullName || ticket?.attendeeName || 'Participant',
            categoryName: reg?.categoryName || ticket?.ticketTypeName || null,
            passId: pass?.id || ticket?.id || crypto.randomUUID(),
            checkedInBy: input.actorId,
            checkInMethod: input.passToken ? 'QR_SCAN' : 'MANUAL_ID',
            entryLocation: input.entryLocation || 'Main Gate',
            isManualOverride: Boolean(input.isManualOverride),
            overrideReason: input.overrideReason || null,
            checkedInAt: now,
          });
          if (ticket) {
            const t = d.tickets.find((x) => x.id === ticket.id);
            if (t) {
              t.status = 'USED';
              t.checkedInAt = now;
              t.checkedInBy = input.actorId;
            }
          }
        });
      }

      return {
        success: true,
        status: input.checkIn ? 'SUCCESSFULLY_CHECKED_IN' : 'VALID_TICKET',
        message: input.checkIn ? 'Successfully checked in!' : 'Valid ticket.',
        registration: {
          registrationCode: reg?.registrationCode || ticket?.ticketCode,
          fullName: reg?.fullName || ticket?.attendeeName,
          categoryName: reg?.categoryName || ticket?.ticketTypeName,
          district: reg?.district || '',
        },
      };
    }

    const client = getSupabaseAdminClient();
    let ticketRow: any = null;
    let passRow: any = null;

    if (input.passToken) {
      const cleanToken = input.passToken.trim();
      const { data } = await client.from('tickets').select('*').eq('pass_token', cleanToken).maybeSingle();
      ticketRow = data;
      if (!ticketRow) {
        const { data: pRow } = await client
          .from('event_passes')
          .select('*')
          .eq('pass_token', cleanToken)
          .maybeSingle();
        passRow = pRow;
      }
    } else if (input.ticketCode) {
      const { data } = await client.from('tickets').select('*').ilike('ticket_code', input.ticketCode.trim()).maybeSingle();
      ticketRow = data;
    }

    let regRow: any = null;
    const regLookupId = ticketRow?.registration_id || passRow?.registration_id;
    if (regLookupId) {
      const { data } = await client.from('event_registrations').select('*').eq('id', regLookupId).maybeSingle();
      regRow = data;
    } else if (input.registrationCode) {
      const { data } = await client
        .from('event_registrations')
        .select('*')
        .ilike('registration_code', input.registrationCode.trim())
        .maybeSingle();
      regRow = data;
    }

    if (!ticketRow && regRow) {
      const { data: regTickets } = await client
        .from('tickets')
        .select('*')
        .eq('registration_id', regRow.id)
        .order('issued_at', { ascending: true })
        .limit(1);
      ticketRow = regTickets?.[0] || null;
    }

    if (!ticketRow && !regRow && !passRow) {
      return { success: false, status: 'INVALID_TICKET', message: 'Invalid ticket or pass token.' };
    }

    const targetEventId = ticketRow?.event_id || regRow?.event_id || passRow?.event_id;
    if (input.eventId && targetEventId !== input.eventId) {
      return { success: false, status: 'WRONG_EVENT', message: 'This ticket belongs to a different event.' };
    }

    if (ticketRow?.status === 'CANCELLED' || regRow?.status === 'CANCELLED') {
      return { success: false, status: 'CANCELLED_TICKET', message: 'Ticket has been cancelled.' };
    }
    if (ticketRow?.status === 'REVOKED' || passRow?.status === 'REVOKED') {
      return { success: false, status: 'REVOKED_TICKET', message: 'Ticket has been revoked.' };
    }
    if (regRow && regRow.fee_paise > 0 && regRow.payment_status !== 'PAID') {
      return { success: false, status: 'PAYMENT_PENDING', message: 'Payment pending.' };
    }
    if (regRow && regRow.status !== 'CONFIRMED' && !input.isManualOverride) {
      return { success: false, status: 'REGISTRATION_NOT_CONFIRMED', message: 'Registration not confirmed.' };
    }

    if (ticketRow?.checked_in_at) {
      return {
        success: false,
        status: 'ALREADY_CHECKED_IN',
        message: 'Already checked in.',
        checkedInAt: ticketRow.checked_in_at,
        registration: {
          registrationCode: regRow?.registration_code || ticketRow.ticket_code,
          fullName: regRow?.full_name || ticketRow.attendee_name,
        },
      };
    }

    if (ticketRow || regRow) {
      let existingAttQuery = client.from('event_attendance').select('id, checked_in_at');
      if (ticketRow && regRow) {
        existingAttQuery = existingAttQuery.or(`ticket_id.eq.${ticketRow.id},registration_id.eq.${regRow.id}`);
      } else if (ticketRow) {
        existingAttQuery = existingAttQuery.eq('ticket_id', ticketRow.id);
      } else if (regRow) {
        existingAttQuery = existingAttQuery.eq('registration_id', regRow.id);
      }
      const { data: existingAtt } = await existingAttQuery.limit(1).maybeSingle();
      if (existingAtt) {
        return {
          success: false,
          status: 'ALREADY_CHECKED_IN',
          message: 'Already checked in.',
          checkedInAt: existingAtt.checked_in_at,
          registration: {
            registrationCode: regRow?.registration_code || ticketRow?.ticket_code,
            fullName: regRow?.full_name || ticketRow?.attendee_name,
          },
        };
      }
    }

    if (input.checkIn) {
      if (ticketRow) {
        // Atomic conditional update to prevent simultaneous duplicate check-in race conditions
        const { data: updatedTkt, error: ticketUpdateErr } = await client
          .from('tickets')
          .update({ status: 'USED', checked_in_at: now, checked_in_by: input.actorId })
          .eq('id', ticketRow.id)
          .is('checked_in_at', null)
          .select('id')
          .maybeSingle();

        if (ticketUpdateErr) {
          throw new Error(ticketUpdateErr.message || 'Failed to update ticket check-in status.');
        }
        if (!updatedTkt) {
          return { success: false, status: 'ALREADY_CHECKED_IN', message: 'Already checked in.' };
        }
      }

      if (!passRow && regRow) {
        const { data: pRow } = await client
          .from('event_passes')
          .select('id')
          .eq('registration_id', regRow.id)
          .maybeSingle();
        passRow = pRow;
      }

      let resolvedDistrictId: string | null = regRow?.district_id || null;
      if (!resolvedDistrictId && targetEventId) {
        const { data: evtRow } = await client
          .from('thezar_events')
          .select('district_id')
          .eq('id', targetEventId)
          .maybeSingle();
        resolvedDistrictId = evtRow?.district_id || null;
      }

      const canInsertAttendance = Boolean((regRow && passRow) || ticketRow);
      if (canInsertAttendance) {
        const { error: attErr } = await client.from('event_attendance').insert({
          event_id: targetEventId,
          district_id: resolvedDistrictId,
          registration_id: regRow?.id || null,
          ticket_id: ticketRow?.id || null,
          pass_id: passRow?.id || null,
          checked_in_by: input.actorId,
          check_in_method: input.passToken ? 'QR_SCAN' : 'MANUAL_ID',
          entry_location: input.entryLocation || 'Main Gate',
          is_manual_override: Boolean(input.isManualOverride),
          override_reason: input.overrideReason || null,
          checked_in_at: now,
        });
        if (attErr && attErr.code === '23505') {
          return { success: false, status: 'ALREADY_CHECKED_IN', message: 'Already checked in.' };
        }
        // Note: if migration 009 is not yet applied (23502 NOT NULL on pass_id/registration_id),
        // tickets.checked_in_at is still persisted and surfaced via listAttendance().
      }
    }

    let resolvedTicketTypeName: string | null = null;
    if (ticketRow?.ticket_type_id) {
      const { data: ttRow } = await client
        .from('ticket_types')
        .select('name')
        .eq('id', ticketRow.ticket_type_id)
        .maybeSingle();
      resolvedTicketTypeName = ttRow?.name || null;
    }

    let resolvedCategoryName: string | null = null;
    if (regRow?.category_id) {
      const { data: catRow } = await client
        .from('event_categories')
        .select('name')
        .eq('id', regRow.category_id)
        .maybeSingle();
      resolvedCategoryName = catRow?.name || null;
    }

    return {
      success: true,
      status: input.checkIn ? 'SUCCESSFULLY_CHECKED_IN' : 'VALID_TICKET',
      message: input.checkIn ? 'Successfully checked in!' : 'Valid ticket.',
      registration: {
        registrationCode: regRow?.registration_code || ticketRow?.ticket_code,
        fullName: regRow?.full_name || ticketRow?.attendee_name,
        categoryName: resolvedCategoryName || resolvedTicketTypeName,
        district: regRow?.district || '',
      },
    };
  },

  async listAttendance(filters?: { eventId?: string; districtId?: string }): Promise<AttendanceRecord[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().attendance;
      if (filters?.eventId) list = list.filter((a) => a.eventId === filters.eventId);
      if (filters?.districtId) list = list.filter((a) => a.districtId === filters.districtId);
      return list;
    }
    const client = getSupabaseAdminClient();
    const buildAttQuery = (selectClause: string) => {
      let q = client.from('event_attendance').select(selectClause);
      if (filters?.eventId) q = q.eq('event_id', filters.eventId);
      if (filters?.districtId) q = q.eq('district_id', filters.districtId);
      return q.order('checked_in_at', { ascending: false });
    };

    const buildTicketQuery = (selectClause: string) => {
      let q = client.from('tickets').select(selectClause).not('checked_in_at', 'is', null);
      if (filters?.eventId) q = q.eq('event_id', filters.eventId);
      return q.order('checked_in_at', { ascending: false });
    };

    let [{ data: attRows, error: attErr }, { data: checkedInTickets, error: ticketErr }] = await Promise.all([
      buildAttQuery(
        '*, event_registrations(registration_code, full_name, district_id, event_categories(name)), tickets(ticket_code, attendee_name, ticket_types(name))'
      ),
      buildTicketQuery(
        '*, ticket_types(name), event_registrations(registration_code, full_name, district_id, event_categories(name)), thezar_events(district_id)'
      ),
    ]);

    if (attErr) {
      const fallbackAtt = await buildAttQuery('*');
      attRows = fallbackAtt.data;
    }
    if (ticketErr) {
      const fallbackTickets = await buildTicketQuery('*');
      checkedInTickets = fallbackTickets.data;
    }

    const mappedAttendance: AttendanceRecord[] = (attRows || []).map((r: any) => ({
      id: r.id,
      eventId: r.event_id,
      districtId: r.district_id || r.event_registrations?.district_id || null,
      registrationId: r.registration_id,
      ticketId: r.ticket_id,
      registrationCode: r.event_registrations?.registration_code || r.tickets?.ticket_code || '',
      participantName: r.event_registrations?.full_name || r.tickets?.attendee_name || 'Participant',
      categoryName: r.event_registrations?.event_categories?.name || r.tickets?.ticket_types?.name || null,
      passId: r.pass_id || r.ticket_id || r.id,
      checkedInBy: r.checked_in_by,
      checkInMethod: r.check_in_method,
      entryLocation: r.entry_location,
      isManualOverride: r.is_manual_override,
      overrideReason: r.override_reason,
      checkedInAt: r.checked_in_at,
    }));

    const seenTicketIds = new Set(mappedAttendance.map((a) => a.ticketId).filter(Boolean));
    const seenRegIds = new Set(mappedAttendance.map((a) => a.registrationId).filter(Boolean));

    for (const t of (checkedInTickets || []) as any[]) {
      if (t.id && seenTicketIds.has(t.id)) continue;
      if (t.registration_id && seenRegIds.has(t.registration_id)) continue;

      const resolvedDistrict = t.event_registrations?.district_id || t.thezar_events?.district_id || null;
      if (filters?.districtId && resolvedDistrict !== filters.districtId) continue;

      mappedAttendance.push({
        id: t.id,
        eventId: t.event_id,
        districtId: resolvedDistrict,
        registrationId: t.registration_id || null,
        ticketId: t.id,
        registrationCode: t.ticket_code || t.event_registrations?.registration_code || '',
        participantName: t.attendee_name || t.event_registrations?.full_name || 'Participant',
        categoryName: t.ticket_types?.name || t.event_registrations?.event_categories?.name || null,
        passId: t.id,
        checkedInBy: t.checked_in_by || null,
        checkInMethod: 'QR_SCAN',
        entryLocation: 'Main Gate',
        isManualOverride: false,
        overrideReason: null,
        checkedInAt: t.checked_in_at,
      });
    }

    return mappedAttendance.sort(
      (a, b) => new Date(b.checkedInAt).getTime() - new Date(a.checkedInAt).getTime()
    );
  },

  // ---------------------------------------------------------------------------
  // CERTIFICATES
  // ---------------------------------------------------------------------------
  async listCertificatesForUser(userId: string): Promise<EventCertificate[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().certificates.filter((c) => c.userId === userId && !c.revokedAt);
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('event_certificates')
      .select('*')
      .eq('user_id', userId)
      .is('revoked_at', null);
    return (data || []).map((r: any) => ({
      id: r.id,
      eventId: r.event_id,
      registrationId: r.registration_id,
      ticketId: r.ticket_id,
      userId: r.user_id,
      certificateCode: r.certificate_code,
      certificateType: r.certificate_type,
      participantName: r.participant_name,
      issuedAt: r.issued_at,
      revokedAt: r.revoked_at,
    }));
  },

  async verifyCertificate(code: string): Promise<EventCertificate | null> {
    assertDatabaseReady();
    const clean = code.trim().toUpperCase();
    if (!isSupabaseConfigured()) {
      return getDevStore().certificates.find((c) => c.certificateCode.toUpperCase() === clean && !c.revokedAt) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('event_certificates')
      .select('*')
      .ilike('certificate_code', clean)
      .is('revoked_at', null)
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      eventId: data.event_id,
      registrationId: data.registration_id,
      ticketId: data.ticket_id,
      userId: data.user_id,
      certificateCode: data.certificate_code,
      certificateType: data.certificate_type,
      participantName: data.participant_name,
      issuedAt: data.issued_at,
      revokedAt: data.revoked_at,
    };
  },
};
