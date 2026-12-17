import React from 'react';
import { EventRegistrationWizard } from '@/components/EventRegistrationWizard';

export const dynamic = 'force-dynamic';

export default async function ContestantRegisterCompatPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; category?: string }>;
}) {
  const { event, category } = await searchParams;
  return <EventRegistrationWizard eventSlug={event} preselectedCategorySlug={category} />;
}
