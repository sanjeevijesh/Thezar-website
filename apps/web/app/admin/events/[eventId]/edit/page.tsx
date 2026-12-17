import React from 'react';
import { EventWizardEditor } from '@/components/EventWizardEditor';

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  return <EventWizardEditor eventId={eventId} />;
}
