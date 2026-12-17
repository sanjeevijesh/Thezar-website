import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCms } from '@/lib/server/db-cms';
import { isSupabaseConfigured } from '@/lib/server/store';
import { getSupabaseAdminClient } from '@/lib/server/supabase-db';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'video/mp4',
]);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function GET(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    const category = req.nextUrl.searchParams.get('category') || undefined;
    let assets = await db.listMediaAssets(category);
    if (!isSuperAdmin(ctx.user)) {
      assets = assets.filter(
        (a) => !a.isPrivate || (a.districtId && ctx.user.districtIds?.includes(a.districtId))
      );
    }
    return NextResponse.json({ success: true, assets });
  } catch (err) {
    return handleApiError(err, 'Failed to load media library');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role) || !hasAdminPermission(ctx.user, 'canManageMedia')) {
      return NextResponse.json({ success: false, error: 'Media upload permission required' }, { status: 403 });
    }

    const contentType = req.headers.get('content-type') || '';

    // Support URL registration or multipart file upload
    if (contentType.includes('application/json')) {
      const body = await req.json();
      if (!body.publicUrl || !body.fileName) {
        return NextResponse.json({ success: false, error: 'fileName and publicUrl are required' }, { status: 400 });
      }
      const asset = await db.saveMediaAsset({
        fileName: body.fileName,
        storageBucket: body.storageBucket || 'external',
        storagePath: body.publicUrl,
        publicUrl: body.publicUrl,
        mimeType: body.mimeType || 'image/jpeg',
        fileSizeBytes: Number(body.fileSizeBytes || 0),
        category: body.category || 'WEBSITE_ASSET',
        folder: body.folder || 'general',
        altText: body.altText || '',
        isPrivate: Boolean(body.isPrivate),
        districtId: body.districtId || null,
        eventId: body.eventId || null,
        uploadedBy: ctx.user.id,
      });
      return NextResponse.json({ success: true, asset }, { status: 201 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ success: false, error: 'File is required' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, error: `Unsupported file type (${file.type}). Allowed: JPEG, PNG, WebP, GIF, PDF, MP4.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'File exceeds the 10 MB maximum upload limit.' },
        { status: 400 }
      );
    }

    const folder = String(formData.get('folder') || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
    const category = String(formData.get('category') || 'WEBSITE_ASSET');
    const altText = String(formData.get('altText') || '');
    const isPrivate = formData.get('isPrivate') === 'true';
    const eventId = formData.get('eventId') ? String(formData.get('eventId')) : null;
    const districtId = formData.get('districtId') ? String(formData.get('districtId')) : null;

    const ext = file.name.split('.').pop() || 'bin';
    const safePath = `${folder}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    let publicUrl = '';
    const bucket = isPrivate ? 'thezar-private-docs' : 'thezar-public-media';

    if (isSupabaseConfigured()) {
      const client = getSupabaseAdminClient();
      let { error: uploadErr } = await client.storage.from(bucket).upload(safePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

      // Auto-create storage bucket if missing in a fresh Supabase project
      if (uploadErr && /bucket|not found/i.test(uploadErr.message)) {
        await client.storage.createBucket(bucket, {
          public: !isPrivate,
          fileSizeLimit: MAX_FILE_SIZE_BYTES,
        });
        const retry = await client.storage.from(bucket).upload(safePath, buffer, {
          contentType: file.type,
          upsert: false,
        });
        uploadErr = retry.error;
      }

      if (uploadErr) {
        return NextResponse.json(
          { success: false, error: `Storage upload failed: ${uploadErr.message}` },
          { status: 502 }
        );
      }
      if (isPrivate) {
        const { data: signed } = await client.storage.from(bucket).createSignedUrl(safePath, 3600);
        publicUrl = signed?.signedUrl || safePath;
      } else {
        const { data: pub } = client.storage.from(bucket).getPublicUrl(safePath);
        publicUrl = pub.publicUrl;
      }
    } else {
      // Development fallback: data URI for instant preview without writing to Vercel local fs in production
      publicUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
    }

    const asset = await db.saveMediaAsset({
      fileName: file.name,
      storageBucket: bucket,
      storagePath: safePath,
      publicUrl,
      mimeType: file.type,
      fileSizeBytes: file.size,
      category,
      folder,
      altText,
      isPrivate,
      districtId,
      eventId,
      uploadedBy: ctx.user.id,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'MEDIA_UPLOADED',
      entityType: 'MEDIA',
      entityId: asset.id,
      eventId,
      districtId,
      details: { fileName: asset.fileName, category, size: asset.fileSizeBytes },
    });

    return NextResponse.json({ success: true, asset }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Media upload failed');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role) || !hasAdminPermission(ctx.user, 'canManageMedia')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    const { id, patch } = await req.json();
    if (!id || !patch) {
      return NextResponse.json({ success: false, error: 'id and patch are required' }, { status: 400 });
    }
    const assets = await db.listMediaAssets();
    const target = assets.find((a) => a.id === id);
    if (!target) {
      return NextResponse.json({ success: false, error: 'Media asset not found' }, { status: 404 });
    }
    if (!isSuperAdmin(ctx.user) && (!target.districtId || !ctx.user.districtIds?.includes(target.districtId))) {
      return NextResponse.json({ success: false, error: 'Forbidden for this district asset' }, { status: 403 });
    }
    const updated = await dbCms.updateMediaAsset(id, patch);
    return NextResponse.json({ success: true, asset: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update media asset');
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role) || !hasAdminPermission(ctx.user, 'canManageMedia')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Media asset id is required' }, { status: 400 });
    }
    const assets = await db.listMediaAssets();
    const target = assets.find((a) => a.id === id);
    if (!target) {
      return NextResponse.json({ success: false, error: 'Asset not found' }, { status: 404 });
    }
    const usage = await dbCms.findMediaUsage(target.publicUrl);
    if (usage.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete: asset is actively used in ${usage.map((u) => `${u.field} (${u.label})`).slice(0, 3).join(', ')}.`,
          usage,
        },
        { status: 409 }
      );
    }

    const res = await db.deleteMediaAsset(id);
    if (!res.deleted) {
      return NextResponse.json({ success: false, error: res.reason }, { status: 409 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete media asset');
  }
}
