import { redirect } from 'next/navigation';

export default function DistrictAdminRedirectPage() {
  redirect('/admin/dashboard');
}
