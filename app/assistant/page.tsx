import type { Metadata } from 'next';
import { PageIntro } from '@/components/ui';
import { Assistant } from '@/components/assistant';

export const metadata: Metadata = { title: 'AI support assistant', description: 'Ask an AI Connect setup question with answers grounded in public knowledge.' };

export default function AssistantPage() {
  return <div className="layout page">
    <PageIntro title="AI support assistant" description="Ask a setup question or work through a problem with sourced guidance." crumb="Support home" />
    <Assistant rawSiteKey={process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY} />
  </div>;
}
