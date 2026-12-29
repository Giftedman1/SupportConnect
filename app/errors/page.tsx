import type { Metadata } from 'next';
import { PageIntro } from '@/components/ui';
import { ErrorExplorer } from '@/components/error-explorer';

export const metadata: Metadata = { title: 'Error explorer', description: 'Look up AI Connect and AI Wallet error codes and first actions.' };

export default function Errors() {
  return <div className="layout page">
    <PageIntro title="Error explorer" description="Look up a named failure to understand what it means, what to try first and when to escalate." crumb="Support home" />
    <ErrorExplorer />
  </div>;
}
