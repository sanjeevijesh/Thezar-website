import { redirect } from 'next/navigation';

export default function LegacyContestantDashboardRedirect() {
  redirect('/dashboard');
}
