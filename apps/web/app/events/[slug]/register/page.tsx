import React from 'react';
import { EventRegistrationWizard } from '@/components/EventRegistrationWizard';

export const dynamic = 'force-dynamic';

export default async function EventRegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { slug } = await params;
  const { category } = await searchParams;
  return <EventRegistrationWizard eventSlug={slug} preselectedCategorySlug={category} />;
}
