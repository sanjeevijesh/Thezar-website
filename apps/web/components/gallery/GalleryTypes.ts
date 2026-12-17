import type {
  District,
  GalleryImage,
  PlatformCategory,
  ThezarEvent,
} from '@/lib/types';

export interface EnrichedGalleryItem extends GalleryImage {
  eventName: string;
  eventSlug?: string;
  eventCategory: string;
  locationName?: string;
  districtName?: string;
  eventDateLabel?: string;
  eventYear?: string;
  mediaKind: 'photo' | 'video';
}

export interface EventAlbumSummary {
  eventId: string;
  eventName: string;
  eventSlug?: string;
  coverImageUrl: string;
  stackImages: string[];
  photoCount: number;
  locationLabel?: string;
  dateLabel?: string;
}

export function isVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url);
}

/**
 * Enriches raw GalleryImage database records with event, district, category,
 * location, and date metadata without introducing fabricated records.
 */
export function buildEnrichedGallery(
  gallery: GalleryImage[],
  events: ThezarEvent[],
  districts: District[],
  platformCategories: PlatformCategory[]
): EnrichedGalleryItem[] {
  const eventMap = new Map(events.map((e) => [e.id, e]));
  const districtMap = new Map(districts.map((d) => [d.id, d]));
  const categoryMap = new Map(platformCategories.map((c) => [c.id, c]));

  return gallery
    .filter((item) => item.isPublished)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((item) => {
      const evt = item.eventId ? eventMap.get(item.eventId) : undefined;
      const dist =
        (item.districtId ? districtMap.get(item.districtId) : undefined) ||
        (evt?.districtId ? districtMap.get(evt.districtId) : undefined);
      const platformCat = evt?.platformCategoryId
        ? categoryMap.get(evt.platformCategoryId)
        : undefined;

      let dateLabel: string | undefined;
      let year: string | undefined;
      if (evt?.eventDate && !evt.dateTba) {
        const parsed = new Date(evt.eventDate);
        if (!Number.isNaN(parsed.getTime())) {
          dateLabel = parsed.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: evt.timezone || 'Asia/Kolkata',
          });
          year = String(parsed.getFullYear());
        }
      } else if (evt?.dateTba) {
        dateLabel = 'Date to be announced';
      }

      const locationParts = [evt?.venueName, dist?.name].filter(Boolean);

      return {
        ...item,
        eventName: evt?.name || item.category || 'THEZAR Event',
        eventSlug: evt?.slug,
        eventCategory: platformCat?.name || item.category || 'Highlights',
        locationName:
          locationParts.length > 0 ? Array.from(new Set(locationParts)).join(', ') : undefined,
        districtName: dist?.name,
        eventDateLabel: dateLabel,
        eventYear: year,
        mediaKind: isVideoUrl(item.imageUrl) ? 'video' : 'photo',
      };
    });
}

/**
 * Groups enriched gallery memories by real event associations for the Featured Albums section.
 */
export function buildEventAlbums(items: EnrichedGalleryItem[]): EventAlbumSummary[] {
  const groups = new Map<string, EnrichedGalleryItem[]>();

  for (const item of items) {
    if (!item.eventId) continue;
    const list = groups.get(item.eventId) || [];
    list.push(item);
    groups.set(item.eventId, list);
  }

  const albums: EventAlbumSummary[] = [];
  for (const [eventId, photos] of groups.entries()) {
    const first = photos[0];
    const imageList = photos.map((p) => p.imageUrl);
    albums.push({
      eventId,
      eventName: first.eventName,
      eventSlug: first.eventSlug,
      coverImageUrl: first.imageUrl,
      stackImages: imageList.slice(0, 3),
      photoCount: photos.length,
      locationLabel: first.locationName || first.districtName,
      dateLabel: first.eventDateLabel,
    });
  }

  return albums;
}
