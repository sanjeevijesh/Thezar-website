import React from 'react';
import { AdCampaignEditor } from '../new/page';

export default async function EditAdCampaignPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = await params;
  return <AdCampaignEditor campaignId={campaignId} />;
}
