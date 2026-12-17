import crypto from 'crypto';
import type {
  CmsPage,
  CmsSection,
  CmsVersion,
  GalleryAlbum,
  GalleryImage,
  HeroBanner,
  HeroSettings,
  MediaAsset,
} from '../types';
import { assertDatabaseReady, getDevStore, isSupabaseConfigured, updateDevStore } from './store';
import { getSupabaseAdminClient, mapCmsSectionRow } from './supabase-db';
import { db } from './db';

function mapHeroBannerRow(r: any): HeroBanner {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle,
    tamilSubtitle: r.tamil_subtitle,
    description: r.description,
    bannerType: r.banner_type || 'FEATURED_EVENT',
    desktopImageUrl: r.desktop_image_url,
    mobileImageUrl: r.mobile_image_url,
    focalPoint: r.focal_point || 'center',
    ctaLabel: r.cta_label || 'Explore Events',
    ctaHref: r.cta_href || '/events',
    secondaryCtaLabel: r.secondary_cta_label,
    secondaryCtaHref: r.secondary_cta_href,
    eventId: r.event_id,
    displayOrder: r.display_order || 0,
    isFeatured: Boolean(r.is_featured),
    isVisible: r.is_visible !== false,
    status: r.status || 'PUBLISHED',
    startAt: r.start_at,
    endAt: r.end_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function mapGalleryAlbumRow(r: any): GalleryAlbum {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    coverImageUrl: r.cover_image_url,
    eventId: r.event_id,
    districtId: r.district_id,
    albumDate: r.album_date,
    displayOrder: r.display_order || 0,
    isFeatured: Boolean(r.is_featured),
    isPublished: r.is_published !== false,
    isArchived: Boolean(r.is_archived),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export interface MediaUsageReference {
  entityType: string;
  entityId: string;
  label: string;
  field: string;
}

export const dbCms = {
  // ---------------------------------------------------------------------------
  // HERO BANNERS & CAROUSEL SETTINGS
  // ---------------------------------------------------------------------------
  async listHeroBanners(activeOnly = false): Promise<HeroBanner[]> {
    assertDatabaseReady();
    const now = new Date();
    if (!isSupabaseConfigured()) {
      let list = [...(getDevStore().heroBanners || [])];
      if (activeOnly) {
        list = list.filter((b) => {
          if (b.status !== 'PUBLISHED' || !b.isVisible) return false;
          if (b.startAt && new Date(b.startAt) > now) return false;
          if (b.endAt && new Date(b.endAt) <= now) return false;
          return true;
        });
      }
      return list.sort((a, b) => a.displayOrder - b.displayOrder);
    }

    const client = getSupabaseAdminClient();
    let q = client.from('hero_banners').select('*');
    if (activeOnly) q = q.eq('status', 'PUBLISHED').eq('is_visible', true);
    const { data } = await q.order('display_order', { ascending: true });
    let list = (data || []).map(mapHeroBannerRow);
    if (activeOnly) {
      list = list.filter((b) => {
        if (b.startAt && new Date(b.startAt) > now) return false;
        if (b.endAt && new Date(b.endAt) <= now) return false;
        return true;
      });
    }
    return list;
  },

  async upsertHeroBanner(
    input: Partial<HeroBanner> & { title: string; desktopImageUrl: string },
    actorId?: string
  ): Promise<HeroBanner> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let saved!: HeroBanner;
      updateDevStore((d) => {
        if (!d.heroBanners) d.heroBanners = [];
        const existing = input.id ? d.heroBanners.find((b) => b.id === input.id) : null;
        if (existing) {
          Object.assign(existing, input, { updatedAt: now });
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            title: input.title,
            subtitle: input.subtitle || null,
            tamilSubtitle: input.tamilSubtitle || null,
            description: input.description || null,
            bannerType: input.bannerType || 'FEATURED_EVENT',
            desktopImageUrl: input.desktopImageUrl,
            mobileImageUrl: input.mobileImageUrl || input.desktopImageUrl,
            focalPoint: input.focalPoint || 'center',
            ctaLabel: input.ctaLabel || 'Explore Events',
            ctaHref: input.ctaHref || '/events',
            secondaryCtaLabel: input.secondaryCtaLabel || null,
            secondaryCtaHref: input.secondaryCtaHref || null,
            eventId: input.eventId || null,
            displayOrder: input.displayOrder ?? d.heroBanners.length + 1,
            isFeatured: Boolean(input.isFeatured),
            isVisible: input.isVisible !== false,
            status: input.status || 'PUBLISHED',
            startAt: input.startAt || null,
            endAt: input.endAt || null,
            createdAt: now,
            updatedAt: now,
          };
          d.heroBanners.push(saved);
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    const row = {
      ...(input.id ? { id: input.id } : {}),
      title: input.title,
      subtitle: input.subtitle || null,
      tamil_subtitle: input.tamilSubtitle || null,
      description: input.description || null,
      banner_type: input.bannerType || 'FEATURED_EVENT',
      desktop_image_url: input.desktopImageUrl,
      mobile_image_url: input.mobileImageUrl || input.desktopImageUrl,
      focal_point: input.focalPoint || 'center',
      cta_label: input.ctaLabel || 'Explore Events',
      cta_href: input.ctaHref || '/events',
      secondary_cta_label: input.secondaryCtaLabel || null,
      secondary_cta_href: input.secondaryCtaHref || null,
      event_id: input.eventId || null,
      display_order: input.displayOrder ?? 0,
      is_featured: Boolean(input.isFeatured),
      is_visible: input.isVisible !== false,
      status: input.status || 'PUBLISHED',
      start_at: input.startAt || null,
      end_at: input.endAt || null,
      updated_by: actorId || null,
      updated_at: now,
    };
    const { data, error } = await client.from('hero_banners').upsert(row).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save hero banner');
    return mapHeroBannerRow(data);
  },

  async deleteHeroBanner(id: string): Promise<void> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.heroBanners = (d.heroBanners || []).filter((b) => b.id !== id);
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client.from('hero_banners').delete().eq('id', id);
  },

  async reorderHeroBanners(orderedIds: string[]): Promise<void> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        orderedIds.forEach((id, idx) => {
          const item = (d.heroBanners || []).find((b) => b.id === id);
          if (item) {
            item.displayOrder = idx + 1;
            item.updatedAt = now;
          }
        });
      });
      return;
    }
    const client = getSupabaseAdminClient();
    for (let i = 0; i < orderedIds.length; i += 1) {
      await client
        .from('hero_banners')
        .update({ display_order: i + 1, updated_at: now })
        .eq('id', orderedIds[i]);
    }
  },

  async getHeroSettings(): Promise<HeroSettings> {
    assertDatabaseReady();
    const fallback: HeroSettings = {
      id: 'default',
      autoplayEnabled: true,
      autoplayIntervalMs: 3000,
      transitionDurationMs: 650,
      infiniteLoop: true,
      showArrows: true,
      showPagination: true,
      pauseOnHover: true,
      coverflowIntensity: 1,
    };
    if (!isSupabaseConfigured()) {
      return getDevStore().heroSettings || fallback;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('hero_settings').select('*').eq('id', 'default').maybeSingle();
    if (!data) return fallback;
    return {
      id: data.id,
      autoplayEnabled: Boolean(data.autoplay_enabled),
      autoplayIntervalMs: data.autoplay_interval_ms ?? 3000,
      transitionDurationMs: data.transition_duration_ms ?? 650,
      infiniteLoop: Boolean(data.infinite_loop),
      showArrows: Boolean(data.show_arrows),
      showPagination: Boolean(data.show_pagination),
      pauseOnHover: Boolean(data.pause_on_hover),
      coverflowIntensity: data.coverflow_intensity ?? 1,
    };
  },

  async saveHeroSettings(input: Partial<HeroSettings>, actorId?: string): Promise<HeroSettings> {
    assertDatabaseReady();
    const clampInterval = Math.min(15000, Math.max(1500, Number(input.autoplayIntervalMs ?? 3000)));
    const clampDuration = Math.min(2000, Math.max(200, Number(input.transitionDurationMs ?? 650)));
    const clampIntensity = Math.min(3, Math.max(0, Number(input.coverflowIntensity ?? 1)));

    const next: HeroSettings = {
      id: 'default',
      autoplayEnabled: input.autoplayEnabled !== false,
      autoplayIntervalMs: clampInterval,
      transitionDurationMs: clampDuration,
      infiniteLoop: input.infiniteLoop !== false,
      showArrows: input.showArrows !== false,
      showPagination: input.showPagination !== false,
      pauseOnHover: input.pauseOnHover !== false,
      coverflowIntensity: clampIntensity,
    };

    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.heroSettings = next;
      });
      return next;
    }

    const client = getSupabaseAdminClient();
    await client.from('hero_settings').upsert({
      id: 'default',
      autoplay_enabled: next.autoplayEnabled,
      autoplay_interval_ms: next.autoplayIntervalMs,
      transition_duration_ms: next.transitionDurationMs,
      infinite_loop: next.infiniteLoop,
      show_arrows: next.showArrows,
      show_pagination: next.showPagination,
      pause_on_hover: next.pauseOnHover,
      coverflow_intensity: next.coverflowIntensity,
      updated_by: actorId || null,
      updated_at: new Date().toISOString(),
    });
    return next;
  },

  // ---------------------------------------------------------------------------
  // CMS PAGE METADATA (SEO / CANONICAL / ARCHIVE) & SECTION PATCH
  // ---------------------------------------------------------------------------
  async updateCmsPageMeta(
    pageId: string,
    patch: Partial<CmsPage>,
    actorId: string
  ): Promise<CmsPage | null> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let updated: CmsPage | null = null;
      updateDevStore((d) => {
        const page = d.cmsPages.find((p) => p.id === pageId);
        if (!page) return;
        Object.assign(page, patch, { updatedBy: actorId, updatedAt: now });
        if (patch.status === 'PUBLISHED' && !page.publishedAt) {
          page.publishedAt = now;
        }
        updated = page;
      });
      return updated;
    }

    const client = getSupabaseAdminClient();
    const updateRow: Record<string, any> = {
      updated_by: actorId,
      updated_at: now,
    };
    if (patch.title !== undefined) updateRow.title = patch.title;
    if (patch.tamilTitle !== undefined) updateRow.tamil_title = patch.tamilTitle;
    if (patch.seoTitle !== undefined) updateRow.seo_title = patch.seoTitle;
    if (patch.seoDescription !== undefined) updateRow.seo_description = patch.seoDescription;
    if (patch.ogTitle !== undefined) updateRow.og_title = patch.ogTitle;
    if (patch.ogDescription !== undefined) updateRow.og_description = patch.ogDescription;
    if (patch.ogImageUrl !== undefined) updateRow.og_image_url = patch.ogImageUrl;
    if (patch.canonicalUrl !== undefined) updateRow.canonical_url = patch.canonicalUrl;
    if (patch.isNoindex !== undefined) updateRow.is_noindex = patch.isNoindex;
    if (patch.status !== undefined) {
      updateRow.status = patch.status;
      if (patch.status === 'PUBLISHED') updateRow.published_at = now;
      if (patch.status === 'ARCHIVED') updateRow.archived_at = now;
    }

    const { data } = await client
      .from('cms_pages')
      .update(updateRow)
      .eq('id', pageId)
      .select('*')
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      tamilTitle: data.tamil_title,
      pageType: data.page_type,
      seoTitle: data.seo_title,
      seoDescription: data.seo_description,
      ogTitle: data.og_title,
      ogDescription: data.og_description,
      ogImageUrl: data.og_image_url,
      canonicalUrl: data.canonical_url,
      isNoindex: Boolean(data.is_noindex),
      status: data.status,
      scheduledPublishAt: data.scheduled_publish_at,
      publishedAt: data.published_at,
      updatedBy: data.updated_by,
      updatedAt: data.updated_at,
    };
  },

  async upsertSingleCmsSection(
    slug: string,
    sectionKey: string,
    payload: Partial<CmsSection> & { blockType: CmsSection['blockType'] },
    actorId: string,
    changeSummary = 'Updated page section'
  ): Promise<CmsSection[]> {
    const data = await db.getCmsPageWithSections(slug, true);
    if (!data.page) {
      throw new Error(`CMS page "${slug}" not found`);
    }
    const existing = data.sections;
    const idx = existing.findIndex(
      (s) => s.internalName === sectionKey || (payload.id && s.id === payload.id)
    );
    const updatedList = [...existing];
    if (idx >= 0) {
      updatedList[idx] = {
        ...updatedList[idx],
        ...payload,
        internalName: sectionKey,
        pageId: data.page.id,
      };
    } else {
      const { blockType: payloadBlockType, ...restPayload } = payload;
      updatedList.push({
        id: payload.id || crypto.randomUUID(),
        pageId: data.page.id,
        internalName: sectionKey,
        blockType: payloadBlockType,
        backgroundTheme: payload.backgroundTheme || 'white',
        alignment: payload.alignment || 'center',
        displayOrder: existing.length + 1,
        isVisible: payload.isVisible !== false,
        status: payload.status || 'PUBLISHED',
        updatedAt: new Date().toISOString(),
        ...restPayload,
      });
    }
    return db.saveCmsPageSections(data.page.id, updatedList, actorId, changeSummary);
  },

  async listAllVersions(): Promise<CmsVersion[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return [...(getDevStore().cmsVersions || [])];
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('cms_versions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    return (data || []).map((v: any) => ({
      id: v.id,
      pageId: v.page_id,
      versionNumber: v.version_number,
      snapshot: v.snapshot || [],
      changeSummary: v.change_summary,
      createdBy: v.created_by,
      createdAt: v.created_at,
    }));
  },

  // ---------------------------------------------------------------------------
  // GALLERY IMAGES & ALBUMS
  // ---------------------------------------------------------------------------
  async addGalleryImage(input: {
    title: string;
    caption?: string | null;
    altText?: string | null;
    focalPoint?: string | null;
    category: string;
    imageUrl: string;
    eventId?: string | null;
    districtId?: string | null;
    albumId?: string | null;
    mediaAssetId?: string | null;
    isPromotional?: boolean;
    isFeatured?: boolean;
    isPublished?: boolean;
  }): Promise<GalleryImage> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let created!: GalleryImage;
      updateDevStore((d) => {
        created = {
          id: crypto.randomUUID(),
          eventId: input.eventId || null,
          districtId: input.districtId || null,
          albumId: input.albumId || null,
          mediaAssetId: input.mediaAssetId || null,
          title: input.title,
          caption: input.caption || null,
          altText: input.altText || null,
          focalPoint: input.focalPoint || 'center',
          category: input.category || 'Event Highlights',
          imageUrl: input.imageUrl,
          isPromotional: Boolean(input.isPromotional),
          isFeatured: Boolean(input.isFeatured),
          isPublished: input.isPublished !== false,
          isArchived: false,
          displayOrder: d.gallery.length + 1,
        };
        d.gallery.push(created);
      });
      return created;
    }

    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('gallery_images')
      .insert({
        event_id: input.eventId || null,
        district_id: input.districtId || null,
        album_id: input.albumId || null,
        media_asset_id: input.mediaAssetId || null,
        title: input.title,
        caption: input.caption || null,
        alt_text: input.altText || null,
        focal_point: input.focalPoint || 'center',
        category: input.category || 'Event Highlights',
        image_url: input.imageUrl,
        is_promotional: Boolean(input.isPromotional),
        is_featured: Boolean(input.isFeatured),
        is_published: input.isPublished !== false,
        is_archived: false,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to add gallery image');
    return {
      id: data.id,
      eventId: data.event_id,
      districtId: data.district_id,
      albumId: data.album_id,
      mediaAssetId: data.media_asset_id,
      title: data.title,
      caption: data.caption,
      altText: data.alt_text,
      focalPoint: data.focal_point,
      category: data.category,
      imageUrl: data.image_url,
      isPromotional: Boolean(data.is_promotional),
      isFeatured: Boolean(data.is_featured),
      isPublished: Boolean(data.is_published),
      isArchived: Boolean(data.is_archived),
      displayOrder: data.display_order,
    };
  },

  async updateGalleryImage(id: string, patch: Partial<GalleryImage>): Promise<GalleryImage | null> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let updated: GalleryImage | null = null;
      updateDevStore((d) => {
        const item = d.gallery.find((g) => g.id === id);
        if (!item) return;
        Object.assign(item, patch);
        updated = item;
      });
      return updated;
    }

    const client = getSupabaseAdminClient();
    const row: Record<string, any> = { updated_at: now };
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.caption !== undefined) row.caption = patch.caption;
    if (patch.altText !== undefined) row.alt_text = patch.altText;
    if (patch.focalPoint !== undefined) row.focal_point = patch.focalPoint;
    if (patch.category !== undefined) row.category = patch.category;
    if (patch.eventId !== undefined) row.event_id = patch.eventId;
    if (patch.districtId !== undefined) row.district_id = patch.districtId;
    if (patch.albumId !== undefined) row.album_id = patch.albumId;
    if (patch.imageUrl !== undefined) row.image_url = patch.imageUrl;
    if (patch.isPromotional !== undefined) row.is_promotional = patch.isPromotional;
    if (patch.isFeatured !== undefined) row.is_featured = patch.isFeatured;
    if (patch.isPublished !== undefined) row.is_published = patch.isPublished;
    if (patch.isArchived !== undefined) row.is_archived = patch.isArchived;
    if (patch.displayOrder !== undefined) row.display_order = patch.displayOrder;

    const { data } = await client.from('gallery_images').update(row).eq('id', id).select('*').maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      eventId: data.event_id,
      districtId: data.district_id,
      albumId: data.album_id,
      mediaAssetId: data.media_asset_id,
      title: data.title,
      caption: data.caption,
      altText: data.alt_text,
      focalPoint: data.focal_point,
      category: data.category,
      imageUrl: data.image_url,
      isPromotional: Boolean(data.is_promotional),
      isFeatured: Boolean(data.is_featured),
      isPublished: Boolean(data.is_published),
      isArchived: Boolean(data.is_archived),
      displayOrder: data.display_order,
    };
  },

  async deleteGalleryImage(id: string): Promise<void> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.gallery = d.gallery.filter((g) => g.id !== id);
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client.from('gallery_images').delete().eq('id', id);
  },

  async listGalleryAlbums(publishedOnly = true): Promise<GalleryAlbum[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = [...(getDevStore().galleryAlbums || [])];
      if (publishedOnly) {
        list = list.filter((a) => a.isPublished && !a.isArchived);
      }
      return list.sort((a, b) => a.displayOrder - b.displayOrder);
    }
    const client = getSupabaseAdminClient();
    let q = client.from('gallery_albums').select('*');
    if (publishedOnly) q = q.eq('is_published', true).eq('is_archived', false);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map(mapGalleryAlbumRow);
  },

  async upsertGalleryAlbum(
    input: Partial<GalleryAlbum> & { name: string },
    actorId?: string
  ): Promise<GalleryAlbum> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    const slug =
      input.slug ||
      input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    if (!isSupabaseConfigured()) {
      let saved!: GalleryAlbum;
      updateDevStore((d) => {
        if (!d.galleryAlbums) d.galleryAlbums = [];
        const existing = input.id ? d.galleryAlbums.find((a) => a.id === input.id) : null;
        if (existing) {
          Object.assign(existing, input, { slug, updatedAt: now });
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            slug,
            name: input.name,
            description: input.description || null,
            coverImageUrl: input.coverImageUrl || null,
            eventId: input.eventId || null,
            districtId: input.districtId || null,
            albumDate: input.albumDate || null,
            displayOrder: input.displayOrder ?? d.galleryAlbums.length + 1,
            isFeatured: Boolean(input.isFeatured),
            isPublished: input.isPublished !== false,
            isArchived: Boolean(input.isArchived),
            createdAt: now,
            updatedAt: now,
          };
          d.galleryAlbums.push(saved);
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    const row = {
      ...(input.id ? { id: input.id } : {}),
      slug,
      name: input.name,
      description: input.description || null,
      cover_image_url: input.coverImageUrl || null,
      event_id: input.eventId || null,
      district_id: input.districtId || null,
      album_date: input.albumDate || null,
      display_order: input.displayOrder ?? 0,
      is_featured: Boolean(input.isFeatured),
      is_published: input.isPublished !== false,
      is_archived: Boolean(input.isArchived),
      created_by: actorId || null,
      updated_at: now,
    };
    const { data, error } = await client.from('gallery_albums').upsert(row).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save gallery album');
    return mapGalleryAlbumRow(data);
  },

  // ---------------------------------------------------------------------------
  // MEDIA USAGE CHECK & METADATA UPDATE
  // ---------------------------------------------------------------------------
  async findMediaUsage(publicUrl: string): Promise<MediaUsageReference[]> {
    const refs: MediaUsageReference[] = [];
    if (!publicUrl) return refs;

    const [events, banners, gallery, albums, ads, cats, dists, settings] = await Promise.all([
      db.listEvents({ includeUnpublished: true }),
      this.listHeroBanners(false),
      db.listGallery(false),
      this.listGalleryAlbums(false),
      db.listAdCampaigns(false),
      db.listPlatformCategories(true),
      db.listDistricts(false),
      db.getSiteSettings(),
    ]);

    events.forEach((e) => {
      if (
        e.coverImageUrl === publicUrl ||
        e.desktopBannerUrl === publicUrl ||
        e.mobileBannerUrl === publicUrl ||
        e.thumbnailUrl === publicUrl
      ) {
        refs.push({ entityType: 'EVENT', entityId: e.id, label: e.name, field: 'Event Media' });
      }
    });
    banners.forEach((b) => {
      if (b.desktopImageUrl === publicUrl || b.mobileImageUrl === publicUrl) {
        refs.push({ entityType: 'HERO_BANNER', entityId: b.id, label: b.title, field: 'Hero Banner' });
      }
    });
    gallery.forEach((g) => {
      if (g.imageUrl === publicUrl) {
        refs.push({ entityType: 'GALLERY', entityId: g.id, label: g.title, field: 'Gallery Photo' });
      }
    });
    albums.forEach((a) => {
      if (a.coverImageUrl === publicUrl) {
        refs.push({ entityType: 'GALLERY_ALBUM', entityId: a.id, label: a.name, field: 'Album Cover' });
      }
    });
    ads.forEach((ad) => {
      if (ad.desktopPosterUrl === publicUrl || ad.mobilePosterUrl === publicUrl) {
        refs.push({ entityType: 'AD_CAMPAIGN', entityId: ad.id, label: ad.name, field: 'Advertisement' });
      }
    });
    cats.forEach((c) => {
      if (c.imageUrl === publicUrl) {
        refs.push({ entityType: 'CATEGORY', entityId: c.id, label: c.name, field: 'Category Cover' });
      }
    });
    dists.forEach((d) => {
      if (d.bannerUrl === publicUrl) {
        refs.push({ entityType: 'DISTRICT', entityId: d.id, label: d.name, field: 'District Banner' });
      }
    });
    if (settings.logo === publicUrl || settings.ogImage === publicUrl) {
      refs.push({
        entityType: 'SITE_SETTINGS',
        entityId: 'global',
        label: 'Brand Logo / OG Image',
        field: 'Site Settings',
      });
    }

    return refs;
  },

  async updateMediaAsset(id: string, patch: Partial<MediaAsset>): Promise<MediaAsset | null> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let updated: MediaAsset | null = null;
      updateDevStore((d) => {
        const asset = d.mediaAssets.find((m) => m.id === id);
        if (!asset) return;
        Object.assign(asset, patch, { updatedAt: now });
        updated = asset;
      });
      return updated;
    }

    const client = getSupabaseAdminClient();
    const row: Record<string, any> = { updated_at: now };
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.caption !== undefined) row.caption = patch.caption;
    if (patch.altText !== undefined) row.alt_text = patch.altText;
    if (patch.focalPoint !== undefined) row.focal_point = patch.focalPoint;
    if (patch.category !== undefined) row.category = patch.category;
    if (patch.folder !== undefined) row.folder = patch.folder;
    if (patch.isArchived !== undefined) row.is_archived = patch.isArchived;

    const { data } = await client.from('media_assets').update(row).eq('id', id).select('*').maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      fileName: data.file_name,
      title: data.title,
      caption: data.caption,
      focalPoint: data.focal_point,
      storageBucket: data.storage_bucket,
      storagePath: data.storage_path,
      publicUrl: data.public_url,
      mimeType: data.mime_type,
      fileSizeBytes: data.file_size_bytes,
      category: data.category,
      folder: data.folder,
      altText: data.alt_text,
      isPrivate: Boolean(data.is_private),
      isArchived: Boolean(data.is_archived),
      districtId: data.district_id,
      eventId: data.event_id,
      uploadedBy: data.uploaded_by,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },
};
