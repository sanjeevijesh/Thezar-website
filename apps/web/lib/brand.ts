export const THEZAR_BRAND = {
  name: 'THEZAR',
  fullName: 'THEZAR Events',
  tagline: 'Where Experiences Become Memories.',
  subTagline: 'Where Talent Meets Opportunity.',
  description:
    'Celebrating creativity, discovering talent and bringing communities together through meaningful experiences across Tamil Nadu.',
  logo: '/logo.png',
  logoAlt: 'THEZAR Official Logo',
  techPartner: 'Powered by Kaira Technologies',
  contact: {
    phoneDisplay: '+91 99447 04699',
    phoneHref: 'tel:+919944704699',
    whatsappHref: 'https://wa.me/919944704699',
    email: 'thezarevents@gmail.com',
    emailHref: 'mailto:thezarevents@gmail.com',
    address: 'Tirunelveli 627001, Tamil Nadu',
    officeLabel: 'THEZAR Secretariat Office',
  },
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    youtube: 'https://youtube.com',
    linkedin: 'https://linkedin.com',
  },
  colors: {
    primary: '#292929',
    primaryHover: '#171717',
    accent: '#E9B44C',
    accentHover: '#D9A339',
    accentText: '#805A12',
    background: '#FFFFFF',
    backgroundSecondary: '#FAFAFA',
    text: '#171717',
    textSecondary: '#64748B',
    border: '#E2E8F0',
  },
  defaultTimezone: 'Asia/Kolkata',
} as const;

/**
 * Legacy / Seed configuration strictly for the migrated Cake Thiruvila event.
 * Never apply this globally to other events.
 */
export const CAKE_THIRUVILA_SEED = {
  slug: 'cake-thiruvila',
  code: 'CT',
  name: 'Cake Thiruvila',
  tamilName: 'கேக் திருவிழா',
  tagline: 'Where Every Slice Tells a Story.',
  feePaise: 10000, // ₹100.00 specific to Cake Thiruvila
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  districtName: 'Thoothukudi',
  districtCode: 'TUT',
  venueName: 'Kovilpatti, Tamil Nadu',
} as const;

// Backwards-compatible alias for any legacy imports during transition
export const CAKE_THIRUVILA_CONFIG = {
  ...CAKE_THIRUVILA_SEED,
  feeDisplay: '₹100',
  feeDisplayExact: '₹100.00',
  location: 'Kovilpatti, Tamil Nadu',
  announcementDefault:
    'Cake Thiruvila – Kovilpatti | Celebrate the Art of Baking with THEZAR | Register for ₹100',
} as const;
