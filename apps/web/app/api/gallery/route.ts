import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { sanitizeRichText } from '@/lib/server/crypto';
import { db } from '@/lib/server/db';
import { dbCms } from '@/lib/server/db-cms';

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get('scope');
    let publishedOnly = true;
    let userDistricts: string[] | undefined;
    let superAdmin = false;

    if (scope === 'admin') {
      const ctx = await getAuthenticatedContext();
      if (!ctx || !isAdminRole(ctx.user.role)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
      }
      publishedOnly = false;
      superAdmin = isSuperAdmin(ctx.user);
      userDistricts = ctx.user.districtIds;
    }

    const [allImages, allAlbums, allEvents] = await Promise.all([
      db.listGallery(publishedOnly),
      dbCms.listGalleryAlbums(publishedOnly),
      db.listEvents({ includeUnpublished: !publishedOnly }),
    ]);

    const visibleImages =
      scope === 'admin' && !superAdmin
        ? allImages.filter((img) => {
            if (img.districtId && userDistricts?.includes(img.districtId)) return true;
            if (img.eventId) {
              const evt = allEvents.find((e) => e.id === img.eventId);
              if (evt && evt.districtId && userDistricts?.includes(evt.districtId)) return true;
            }
            return false;
          })
        : allImages.filter((img) => (publishedOnly ? !img.isArchived : true));

    const visibleAlbums =
      scope === 'admin' && !superAdmin
        ? allAlbums.filter((a) => a.districtId && userDistricts?.includes(a.districtId))
        : allAlbums;

    return NextResponse.json({
      success: true,
      gallery: visibleImages,
      albums: visibleAlbums,
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load gallery');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }
    const body = await req.json();

    if (body.action === 'UPSERT_ALBUM') {
      const album = body.album || body;
      if (!album.name) {
        return NextResponse.json({ success: false, error: 'Album name is required' }, { status: 400 });
      }
      if (!isSuperAdmin(ctx.user)) {
        const distId = album.districtId || ctx.user.districtIds?.[0];
        if (!distId || !ctx.user.districtIds?.includes(distId)) {
          return NextResponse.json({ success: false, error: 'District scope violation' }, { status: 403 });
        }
      }
      const saved = await dbCms.upsertGalleryAlbum(
        {
          ...album,
          name: sanitizeRichText(String(album.name)),
          description: album.description ? sanitizeRichText(String(album.description)) : album.description,
        },
        ctx.user.id
      );
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: album.id ? 'GALLERY_ALBUM_UPDATED' : 'GALLERY_ALBUM_CREATED',
        entityType: 'GALLERY_ALBUM',
        entityId: saved.id,
        details: { name: saved.name },
      });
      revalidatePath('/gallery');
      return NextResponse.json({ success: true, album: saved });
    }

    if (body.action === 'BULK_UPDATE' && Array.isArray(body.ids)) {
      const results = [];
      for (const id of body.ids as string[]) {
        const item = (await db.listGallery(false)).find((g) => g.id === id);
        if (!item) continue;
        if (!isSuperAdmin(ctx.user) && (!item.districtId || !ctx.user.districtIds?.includes(item.districtId))) {
          continue;
        }
        const updated = await dbCms.updateGalleryImage(id, body.patch || {});
        if (updated) results.push(updated);
      }
      revalidatePath('/gallery');
      revalidatePath('/');
      return NextResponse.json({ success: true, updatedCount: results.length });
    }

    const items = Array.isArray(body.items) ? body.items : [body];
    const created = [];
    for (const item of items) {
      if (!item.title || !item.imageUrl) {
        return NextResponse.json(
          { success: false, error: 'Each gallery item requires title and imageUrl' },
          { status: 400 }
        );
      }
      if (!isSuperAdmin(ctx.user)) {
        if (item.eventId) {
          const evt = await db.getEventById(item.eventId);
          if (!evt || !canAccessEvent(ctx.user, evt)) {
            return NextResponse.json({ success: false, error: 'Forbidden for target event' }, { status: 403 });
          }
        } else if (!item.districtId || !ctx.user.districtIds?.includes(item.districtId)) {
          return NextResponse.json({ success: false, error: 'Forbidden for target district' }, { status: 403 });
        }
      }
      const added = await dbCms.addGalleryImage({
        title: sanitizeRichText(String(item.title)),
        caption: item.caption ? sanitizeRichText(String(item.caption)) : null,
        altText: item.altText || null,
        focalPoint: item.focalPoint || 'center',
        category: item.category || 'Event Highlights',
        imageUrl: String(item.imageUrl),
        eventId: item.eventId || null,
        districtId: item.districtId || null,
        albumId: item.albumId || null,
        mediaAssetId: item.mediaAssetId || null,
        isPromotional: Boolean(item.isPromotional),
        isFeatured: Boolean(item.isFeatured),
        isPublished: item.isPublished !== false,
      });
      created.push(added);
    }

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'GALLERY_IMAGES_ADDED',
      entityType: 'GALLERY',
      details: { count: created.length },
    });

    revalidatePath('/gallery');
    revalidatePath('/');
    revalidatePath('/about');
    return NextResponse.json({ success: true, created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to add gallery items');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }
    const body = await req.json();
    const { id, patch } = body;
    if (!id || !patch) {
      return NextResponse.json({ success: false, error: 'id and patch are required' }, { status: 400 });
    }

    const existing = (await db.listGallery(false)).find((g) => g.id === id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Gallery item not found' }, { status: 404 });
    }

    if (!isSuperAdmin(ctx.user)) {
      const allowedDistrict = existing.districtId && ctx.user.districtIds?.includes(existing.districtId);
      let allowedEvent = false;
      if (existing.eventId) {
        const evt = await db.getEventById(existing.eventId);
        if (evt) allowedEvent = canAccessEvent(ctx.user, evt);
      }
      if (!allowedDistrict && !allowedEvent) {
        return NextResponse.json({ success: false, error: 'District scope violation' }, { status: 403 });
      }
    }

    const updated = await dbCms.updateGalleryImage(id, {
      ...patch,
      title: patch.title ? sanitizeRichText(String(patch.title)) : undefined,
      caption: patch.caption !== undefined ? (patch.caption ? sanitizeRichText(String(patch.caption)) : null) : undefined,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'GALLERY_IMAGE_UPDATED',
      entityType: 'GALLERY',
      entityId: id,
      details: patch,
    });

    revalidatePath('/gallery');
    revalidatePath('/');
    revalidatePath('/about');
    return NextResponse.json({ success: true, image: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update gallery item');
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Gallery image id is required' }, { status: 400 });
    }

    const existing = (await db.listGallery(false)).find((g) => g.id === id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Gallery item not found' }, { status: 404 });
    }
    if (!isSuperAdmin(ctx.user) && (!existing.districtId || !ctx.user.districtIds?.includes(existing.districtId))) {
      return NextResponse.json({ success: false, error: 'District scope violation' }, { status: 403 });
    }

    await dbCms.deleteGalleryImage(id);
    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'GALLERY_IMAGE_DELETED',
      entityType: 'GALLERY',
      entityId: id,
      details: { title: existing.title },
    });

    revalidatePath('/gallery');
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete gallery item');
  }
}
