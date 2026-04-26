import { redirect } from 'next/navigation';

// Site root: always hand off to the default Italian locale. Agent 3 may
// later swap this for Accept-Language negotiation via middleware, but
// deterministic `it` keeps the foundation build deterministic.
export default function RootIndexPage() {
  redirect('/it');
}
