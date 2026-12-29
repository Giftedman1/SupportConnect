import type { Metadata } from 'next';
import { PageIntro } from '@/components/ui';
import { ReportBuilder } from '@/components/report-builder';
import { emptyReport, followGuide, getGuide, lookupError } from '@/lib/support';
import { getArticle } from '@/lib/knowledge';

export const metadata: Metadata = { title: 'Prepare a support report', description: 'Create and export a structured, local Markdown support report.' };

export default async function Report({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const guide = typeof query.guide === 'string' ? getGuide(query.guide) : undefined;
  const article = typeof query.topic === 'string' ? getArticle(query.topic) : undefined;
  const code = typeof query.error === 'string' ? lookupError(query.error) : undefined;
  const selected = guide && typeof query.context === 'string' ? query.context.slice(0, 240).split(' → ') : [];
  const verified = guide && selected.length && followGuide(guide.id, selected)?.recommendation ? selected : [];
  const initial = { ...emptyReport, component: guide?.component ?? (article || code ? 'AI Connect' : ''),
    title: guide?.title ?? (code ? code.summary : ''), errorCode: code?.code ?? '',
    attempted: verified.length ? `Guided checks selected: ${verified.join(' → ')}` : '',
    observations: article ? `Related article: ${article.title}` : '' };
  return <div className="layout page">
    <PageIntro title="Prepare a support report" description="Collect reproducible details and export a Markdown report to share after your own review." crumb="Support home" />
    <ReportBuilder initial={initial} />
  </div>;
}
