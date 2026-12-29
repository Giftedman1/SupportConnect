import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return <div className="layout page"><section className="panel empty"><SearchX size={32} aria-hidden />
    <h1>Page not found</h1><p>Try searching the knowledge base or return to the support homepage.</p>
    <Link href="/help" className="button button-primary">Browse the knowledge base</Link><Link href="/" className="text-link">Support home</Link>
  </section></div>;
}
