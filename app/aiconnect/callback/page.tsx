import type { Metadata } from 'next';
import { SignInReturn } from './return';

export const metadata: Metadata = { title: 'AI connection return', robots: { index: false } };

export default function Callback() {
  return <div className="layout page narrow-page"><h1>AI connection return</h1><SignInReturn /></div>;
}
