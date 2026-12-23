import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ScrollRevealProvider } from '@/components/ScrollRevealProvider';
import { ScrollToTopButton } from '@/components/ScrollToTopButton';
import { DynamicAdManager } from '@/components/DynamicAdManager';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#292929',
};

export const metadata: Metadata = {
  title: 'THEZAR Events | Where Experiences Become Memories',
  description:
    'Discover extraordinary events, celebrate talent, connect with communities and be part of unforgettable experiences with THEZAR across Tamil Nadu.',
  keywords: [
    'THEZAR',
    'THEZAR Events',
    'Tamil Nadu Events',
    'Cake Thiruvila',
    'Workshops',
    'Food Festivals',
    'Cultural Events',
    'Community Gatherings',
  ],
  authors: [{ name: 'THEZAR Events' }],
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'THEZAR Events | Where Experiences Become Memories',
    description:
      'Discover extraordinary events, celebrate talent, connect with communities and be part of unforgettable experiences with THEZAR.',
    siteName: 'THEZAR Events',
    locale: 'en_IN',
    type: 'website',
    images: ['/hero-stage.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'THEZAR Events | Where Experiences Become Memories',
    description:
      'Discover extraordinary events, celebrate talent, connect with communities and be part of unforgettable experiences with THEZAR.',
    images: ['/hero-stage.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="w-full max-w-full overflow-x-clip">
      <body className="min-h-screen flex flex-col antialiased bg-white text-[#171717] w-full max-w-full overflow-x-clip">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ScrollRevealProvider>{children}</ScrollRevealProvider>
        <DynamicAdManager />
        <ScrollToTopButton />
      </body>
    </html>
  );
}
