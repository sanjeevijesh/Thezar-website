import React from 'react';
import { DistrictFormEditor } from '../new/page';

export default async function EditDistrictPage({
  params,
}: {
  params: Promise<{ districtId: string }>;
}) {
  const { districtId } = await params;
  return <DistrictFormEditor districtId={districtId} />;
}
