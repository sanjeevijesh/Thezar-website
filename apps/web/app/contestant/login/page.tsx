import { redirect } from 'next/navigation';

export default function LegacyContestantLoginRedirect() {
  redirect('/login');
}
