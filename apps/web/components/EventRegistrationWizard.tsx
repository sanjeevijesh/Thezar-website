'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Save,
  AlertCircle,
  Lock,
  Ticket,
  Tag,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import type {
  District,
  EventCategory,
  EventRegistration,
  FormFieldDefinition,
  RegistrationFormConfig,
  ThezarEvent,
  TicketType,
} from '@/lib/types';

interface EventRegistrationWizardProps {
  eventSlug?: string;
  preselectedCategorySlug?: string;
}

export function EventRegistrationWizard({
  eventSlug,
  preselectedCategorySlug,
}: EventRegistrationWizardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authUser, setAuthUser] = useState<any>(null);
  const [event, setEvent] = useState<ThezarEvent | null>(null);
  const [districts, setDistricts] = useState<District[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [formConfig, setFormConfig] = useState<RegistrationFormConfig | null>(null);
  const [existingReg, setExistingReg] = useState<EventRegistration | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    district: '',
    districtId: '',
    city: '',
    dateOfBirth: '',
    guardianName: '',
    guardianPhone: '',
    categoryId: '',
    ticketTypeId: '',
    ticketQuantity: 1,
    discountCode: '',
    registrationType: 'INDIVIDUAL' as 'INDIVIDUAL' | 'TEAM',
    teamName: '',
    acceptPolicies: false,
  });

  const [dynamicAnswers, setDynamicAnswers] = useState<Record<string, any>>({});

  useEffect(() => {
    async function load() {
      try {
        const [sessRes, distRes, evtListRes] = await Promise.all([
          fetch('/api/auth/session'),
          fetch('/api/districts'),
          fetch('/api/events'),
        ]);
        const sess = await sessRes.json();
        const distData = await distRes.json();
        const evtListData = await evtListRes.json();

        const allDistricts: District[] = distData?.districts || [];
        setDistricts(allDistricts);

        let targetEvent: ThezarEvent | null = null;
        if (eventSlug) {
          const singleRes = await fetch(`/api/events/${encodeURIComponent(eventSlug)}`);
          const singleData = await singleRes.json();
          if (singleData?.event) {
            targetEvent = singleData.event;
            setCategories(singleData.categories || []);
            setTicketTypes(singleData.ticketTypes || []);
            setFormConfig(singleData.registrationForm || null);
          }
        } else {
          targetEvent = evtListData?.featuredEvent || evtListData?.events?.[0] || null;
          if (targetEvent) {
            const singleRes = await fetch(`/api/events/${encodeURIComponent(targetEvent.slug)}`);
            const singleData = await singleRes.json();
            setCategories(singleData.categories || []);
            setTicketTypes(singleData.ticketTypes || []);
            setFormConfig(singleData.registrationForm || null);
          }
        }

        if (targetEvent) {
          setEvent(targetEvent);
          const defaultDist = allDistricts.find((d) => d.id === targetEvent!.districtId) || allDistricts[0];
          setForm((f) => ({
            ...f,
            districtId: defaultDist?.id || '',
            district: defaultDist?.name || '',
          }));
        }

        if (sess?.authenticated && sess.user) {
          setAuthUser(sess.user);
          setForm((f) => ({
            ...f,
            fullName: f.fullName || sess.user.fullName || '',
            phone: f.phone || sess.user.phone || '',
            email: f.email || sess.user.email || '',
            city: f.city || sess.user.city || '',
          }));

          const regRes = await fetch('/api/registrations');
          const regData = await regRes.json();
          const matchingReg: EventRegistration | undefined = (regData?.registrations || []).find(
            (r: EventRegistration) => r.eventId === targetEvent?.id
          );
          if (matchingReg) {
            setExistingReg(matchingReg);
            setForm((f) => ({
              ...f,
              fullName: matchingReg.fullName || f.fullName,
              phone: matchingReg.phone || f.phone,
              email: matchingReg.email || f.email,
              district: matchingReg.district || f.district,
              districtId: matchingReg.districtId || f.districtId,
              city: matchingReg.city || f.city,
              dateOfBirth: matchingReg.dateOfBirth || '',
              guardianName: matchingReg.guardianName || '',
              guardianPhone: matchingReg.guardianPhone || '',
              categoryId: matchingReg.categoryId || '',
              ticketTypeId: matchingReg.ticketTypeId || '',
              ticketQuantity: matchingReg.ticketQuantity || 1,
              registrationType: matchingReg.registrationType || 'INDIVIDUAL',
              teamName: matchingReg.teamName || '',
              acceptPolicies: Boolean(matchingReg.consentAcceptedAt),
            }));
            if (matchingReg.answersJson) {
              setDynamicAnswers(matchingReg.answersJson);
            }
          }
        }
      } catch {
        setError('Unable to load registration form. Please refresh.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [eventSlug]);

  useEffect(() => {
    if (categories.length > 0 && !form.categoryId) {
      const pre = categories.find((c) => c.slug === preselectedCategorySlug);
      setForm((f) => ({ ...f, categoryId: pre?.id || categories[0].id }));
    }
  }, [categories, preselectedCategorySlug, form.categoryId]);

  useEffect(() => {
    if (ticketTypes.length > 0 && !form.ticketTypeId) {
      setForm((f) => ({ ...f, ticketTypeId: ticketTypes[0].id }));
    }
  }, [ticketTypes, form.ticketTypeId]);

  const selectedTicket = ticketTypes.find((t) => t.id === form.ticketTypeId) || null;
  const selectedCategory = categories.find((c) => c.id === form.categoryId) || null;
  const estimatedUnitPaise = selectedTicket
    ? selectedTicket.pricePaise
    : event?.isFree
    ? 0
    : event?.registrationFeePaise || 0;
  const estimatedTotalPaise =
    estimatedUnitPaise * (form.ticketQuantity || 1) + (selectedCategory?.additionalFeePaise || 0);
  const estimatedTotalRupees = (estimatedTotalPaise / 100).toFixed(2);

  const shouldShowField = (field: FormFieldDefinition) => {
    if (!field.conditionalLogic) return true;
    const { dependsOnKey, operator, value } = field.conditionalLogic;
    const currentVal = String(dynamicAnswers[dependsOnKey] ?? '');
    if (operator === 'EQUALS') return currentVal === value;
    if (operator === 'NOT_EQUALS') return currentVal !== value;
    if (operator === 'CONTAINS') return currentVal.includes(value);
    return true;
  };

  const validateStep1 = () => {
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return false;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (!form.district.trim() || !form.city.trim()) {
      setError('Please select your district and enter your city or town.');
      return false;
    }
    return true;
  };

  const handleSave = async (submitForPayment: boolean) => {
    if (!event) return;
    setError(null);
    setSavedNotice(null);

    if (!validateStep1()) return;
    if (submitForPayment && !form.acceptPolicies) {
      setError('Please accept the event rules, Terms & Conditions, Privacy Policy, and Refund Policy.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          categoryId: form.categoryId || null,
          ticketTypeId: form.ticketTypeId || null,
          ticketQuantity: form.ticketQuantity,
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          district: form.district,
          districtId: form.districtId || null,
          city: form.city,
          dateOfBirth: form.dateOfBirth || null,
          guardianName: form.guardianName || null,
          guardianPhone: form.guardianPhone || null,
          cakeName: dynamicAnswers.cakeName || null,
          experienceLevel: dynamicAnswers.experienceLevel || null,
          participantDescription: dynamicAnswers.participantDescription || null,
          specialRequirements: dynamicAnswers.specialRequirements || null,
          registrationType: form.registrationType,
          teamName: form.teamName || null,
          answersJson: dynamicAnswers,
          discountCode: form.discountCode || undefined,
          acceptPolicies: form.acceptPolicies,
          submitForPayment,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not save registration.');
      } else {
        setExistingReg(data.registration);
        if (submitForPayment) {
          if (data.requiresPayment) {
            router.push(`/payment?registrationId=${data.registration.id}`);
          } else {
            router.push(`/registration-success?registrationId=${data.registration.id}`);
          }
        } else {
          setSavedNotice(`Draft saved (${data.registration.registrationCode}). You can resume anytime.`);
        }
      }
    } catch {
      setError('Network error while saving registration.');
    } finally {
      setSaving(false);
    }
  };

  const renderDynamicField = (field: FormFieldDefinition) => {
    if (!shouldShowField(field)) return null;
    if (field.fieldType === 'INFO_HEADING') {
      return (
        <div key={field.id} className="pt-2 border-b border-[#E2E8F0] pb-1">
          <h3 className="font-heading text-base font-bold text-[#171717]">{field.label}</h3>
          {field.helpText && <p className="text-xs text-[#64748B]">{field.helpText}</p>}
        </div>
      );
    }
    if (field.fieldType === 'SECTION_DIVIDER') {
      return <div key={field.id} className="gold-rule my-2" />;
    }

    const val = dynamicAnswers[field.fieldKey] ?? field.defaultValue ?? '';
    const setVal = (next: any) => setDynamicAnswers((prev) => ({ ...prev, [field.fieldKey]: next }));

    return (
      <div key={field.id} className="space-y-1.5">
        <label className="block text-xs font-medium text-[#171717]">
          {field.label} {field.isRequired && <span className="text-[#DC2626]">*</span>}
        </label>
        {field.tamilLabel && <p className="font-tamil text-[11px] text-[#64748B]">{field.tamilLabel}</p>}

        {field.fieldType === 'PARAGRAPH' ? (
          <textarea
            rows={3}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder={field.placeholder || ''}
            required={field.isRequired}
            className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white text-sm focus:border-[#292929] focus:outline-none"
          />
        ) : field.fieldType === 'DROPDOWN' ? (
          <select
            value={val}
            onChange={(e) => setVal(e.target.value)}
            required={field.isRequired}
            className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
          >
            <option value="">Select an option</option>
            {(field.options || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        ) : field.fieldType === 'RADIO' ? (
          <div className="flex flex-wrap gap-3">
            {(field.options || []).map((opt) => (
              <label key={opt} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name={field.fieldKey}
                  checked={val === opt}
                  onChange={() => setVal(opt)}
                  className="accent-[#292929]"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        ) : field.fieldType === 'CHECKBOXES' || field.fieldType === 'MULTI_CHOICE' ? (
          <div className="flex flex-wrap gap-3">
            {(field.options || []).map((opt) => {
              const arr = Array.isArray(val) ? val : [];
              const checked = arr.includes(opt);
              return (
                <label key={opt} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setVal(e.target.checked ? [...arr, opt] : arr.filter((x: string) => x !== opt))
                    }
                    className="accent-[#292929]"
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <input
            type={
              field.fieldType === 'NUMBER'
                ? 'number'
                : field.fieldType === 'DATE'
                ? 'date'
                : field.fieldType === 'EMAIL'
                ? 'email'
                : 'text'
            }
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder={field.placeholder || ''}
            required={field.isRequired}
            className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white text-sm focus:border-[#292929] focus:outline-none"
          />
        )}
        {field.helpText && <p className="text-[11px] text-[#64748B]">{field.helpText}</p>}
      </div>
    );
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-[#FAFAFA] py-16 px-4">
          <div className="max-w-3xl mx-auto h-64 rounded-[12px] bg-[#F1F5F9] animate-pulse" />
        </main>
        <Footer />
      </>
    );
  }

  if (!event) {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-[#FAFAFA] py-16 px-4 text-center space-y-4">
          <h1 className="font-heading text-3xl font-bold text-[#171717]">Event Not Found</h1>
          <Link href="/events" className="inline-block px-6 py-3 rounded-[8px] bg-[#292929] text-white text-sm font-semibold">
            Browse All Events
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  if (!authUser) {
    const returnUrl = `/events/${event.slug}/register`;
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-[#FAFAFA] py-16 px-4">
          <div className="max-w-xl mx-auto bg-white rounded-[16px] p-8 border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-[#292929] text-[#E9B44C] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
              Sign In to Register for {event.name}
            </h1>
            <p className="text-sm text-[#64748B]">
              Use your single THEZAR Participant Account via mobile OTP to register, save drafts,
              and access all your QR event passes in one wallet.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href={`/login?next=${encodeURIComponent(returnUrl)}`}
                className="px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[44px]"
              >
                Sign In with Mobile OTP
              </Link>
              <Link
                href={`/signup?next=${encodeURIComponent(returnUrl)}`}
                className="px-6 py-3 rounded-[8px] border border-[#E2E8F0] text-[#292929] hover:bg-[#FAFAFA] text-sm font-semibold min-h-[44px]"
              >
                Create Account
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (existingReg?.status === 'CONFIRMED' && (existingReg.paymentStatus === 'PAID' || existingReg.feePaise === 0)) {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-[#FAFAFA] py-16 px-4">
          <div className="max-w-xl mx-auto bg-white rounded-[16px] p-8 border border-[#E9B44C] shadow-[0_12px_32px_rgba(0,0,0,0.08)] text-center space-y-5">
            <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto" />
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
              You Are Registered for {event.name}!
            </h1>
            <p className="text-sm text-[#64748B]">
              Registration ID:{' '}
              <strong className="font-mono text-[#171717]">{existingReg.registrationCode}</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/tickets"
                className="px-6 py-3 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold"
              >
                Open Digital Ticket Wallet
              </Link>
              <Link
                href="/events"
                className="px-6 py-3 rounded-[8px] border border-[#E2E8F0] text-[#292929] hover:bg-[#FAFAFA] text-sm font-semibold"
              >
                Explore More Events
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              THEZAR EVENT REGISTRATION
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717]">
              {event.name}
            </h1>
            {event.tamilName && <p className="font-tamil text-base text-[#64748B]">{event.tamilName}</p>}
          </div>

          {/* Step Indicator */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
            {[
              { n: 1, label: '1. Participant Info' },
              { n: 2, label: '2. Tickets & Form' },
              { n: 3, label: '3. Review & Confirm' },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => setStep(s.n as 1 | 2 | 3)}
                className={`py-2.5 px-2 rounded-[8px] border cursor-pointer transition-colors ${
                  step === s.n
                    ? 'bg-[#292929] text-white border-[#292929]'
                    : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F5F5F5]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-[16px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_4px_16px_rgba(0,0,0,0.06)] space-y-6">
            {error && (
              <div role="alert" className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-sm flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {savedNotice && (
              <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-sm flex gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{savedNotice}</span>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Participant Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#171717]">Full Name *</label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm focus:border-[#292929] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#171717]">Mobile Number *</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                      className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm focus:border-[#292929] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#171717]">Email Address *</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm focus:border-[#292929] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#171717]">District *</label>
                    <select
                      value={form.districtId}
                      onChange={(e) => {
                        const d = districts.find((x) => x.id === e.target.value);
                        setForm({ ...form, districtId: e.target.value, district: d?.name || '' });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
                    >
                      <option value="">Select District</option>
                      {districts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#171717]">City / Town *</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Enter your city or town"
                      className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm focus:border-[#292929] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-3">
                  <button
                    type="button"
                    onClick={() => validateStep1() && setStep(2)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer"
                  >
                    <span>Next: Tickets &amp; Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-heading text-xl font-bold text-[#171717]">
                  Ticket Selection &amp; Event Details
                </h2>

                {ticketTypes.length > 0 && (
                  <div className="space-y-2.5">
                    <label className="block text-xs font-medium text-[#171717]">Select Ticket / Pass Type</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {ticketTypes.map((tt) => {
                        const available = Math.max(0, tt.totalQuantity - tt.reservedQuantity - tt.soldQuantity);
                        const selected = form.ticketTypeId === tt.id;
                        return (
                          <button
                            key={tt.id}
                            type="button"
                            disabled={available === 0}
                            onClick={() => setForm({ ...form, ticketTypeId: tt.id })}
                            className={`text-left p-4 rounded-[10px] border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#FFFAF0] text-[#171717] border-2 border-[#E9B44C]'
                                : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1]'
                            } ${available === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-heading font-bold text-sm flex items-center gap-1.5 text-[#171717]">
                                <Ticket className="w-4 h-4 text-[#805A12]" />
                                {tt.name}
                              </span>
                              <span className="font-bold text-sm text-[#171717]">
                                {tt.pricePaise === 0 ? 'Free' : `₹${(tt.pricePaise / 100).toFixed(0)}`}
                              </span>
                            </div>
                            <p className="text-xs mt-1 text-[#64748B]">
                              {available > 0 ? `${available} available` : 'Sold Out'}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {categories.length > 0 && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#171717]">Competition / Participation Category</label>
                    <select
                      value={form.categoryId}
                      onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                          {c.additionalFeePaise ? ` (+₹${(c.additionalFeePaise / 100).toFixed(0)})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {event.allowTeam && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#171717]">Participation Type</label>
                      <select
                        value={form.registrationType}
                        onChange={(e) => setForm({ ...form, registrationType: e.target.value as any })}
                        className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
                      >
                        <option value="INDIVIDUAL">Individual</option>
                        <option value="TEAM">Team</option>
                      </select>
                    </div>
                    {form.registrationType === 'TEAM' && (
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#171717]">Team Name</label>
                        <input
                          type="text"
                          value={form.teamName}
                          onChange={(e) => setForm({ ...form, teamName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm focus:border-[#292929] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Dynamic Event Registration Form Fields */}
                {formConfig?.fields.map((f) => renderDynamicField(f))}

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#171717] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#805A12]" />
                    <span>Promo / Discount Code (Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.discountCode}
                    onChange={(e) => setForm({ ...form, discountCode: e.target.value.toUpperCase() })}
                    placeholder="Enter discount code if applicable"
                    className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm font-mono uppercase focus:border-[#292929] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] text-[#292929] text-sm font-semibold cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave(false)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] text-[#292929] text-sm font-semibold cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Draft</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer"
                    >
                      <span>Review &amp; Confirm</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-heading text-xl font-bold text-[#171717]">
                  Review Your Registration
                </h2>

                <div className="p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-2 text-sm text-[#171717]">
                  <p><strong>Event:</strong> {event.name}</p>
                  <p><strong>Participant:</strong> {form.fullName} ({form.phone})</p>
                  <p><strong>District &amp; City:</strong> {form.district}, {form.city}</p>
                  {selectedCategory && <p><strong>Category:</strong> {selectedCategory.name}</p>}
                  {selectedTicket && <p><strong>Ticket:</strong> {selectedTicket.name} × {form.ticketQuantity}</p>}
                  <p className="text-base font-bold text-[#171717] pt-2 border-t border-[#E2E8F0]">
                    Estimated Total: {estimatedTotalPaise === 0 ? 'Free' : `₹${estimatedTotalRupees}`}
                  </p>
                </div>

                <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#64748B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.acceptPolicies}
                    onChange={(e) => setForm({ ...form, acceptPolicies: e.target.checked })}
                    className="mt-1 accent-[#292929]"
                  />
                  <span>
                    I confirm that my details are accurate and accept the{' '}
                    <Link href="/rules" className="text-[#171717] font-medium underline">Event Rules</Link>,{' '}
                    <Link href="/terms-and-conditions" className="text-[#171717] font-medium underline">Terms &amp; Conditions</Link>,{' '}
                    <Link href="/privacy-policy" className="text-[#171717] font-medium underline">Privacy Policy</Link>, and{' '}
                    <Link href="/refund-policy" className="text-[#171717] font-medium underline">Refund Policy</Link>.
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] text-[#292929] text-sm font-semibold cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave(true)}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[48px] cursor-pointer transition-colors shadow-sm"
                  >
                    <span>
                      {saving
                        ? 'Submitting...'
                        : estimatedTotalPaise === 0
                        ? 'Complete Free Registration'
                        : `Proceed to Checkout • ₹${estimatedTotalRupees}`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
