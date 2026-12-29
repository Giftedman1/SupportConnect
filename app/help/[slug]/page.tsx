import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarDays, FileText } from 'lucide-react';
import { ArticleCard, CategoryIcon, ExternalLink } from '@/components/ui';
import { articles, categoryName, getArticle, sources } from '@/lib/knowledge';

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return articles.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  return article ? { title: article.title, description: article.summary } : { title: 'Article not found' };
}

export default async function Article({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return <div className="layout page article-layout">
    <article className="prose-card">
      <Link className="back-link" href="/help"><ArrowLeft size={16} aria-hidden /> Knowledge base</Link>
      <div className="article-heading">
        <CategoryIcon category={article.category} /><span className="small-label">{categoryName(article.category)}</span>
        <h1>{article.title}</h1><p>{article.summary}</p>
      </div>
      <div className="article-meta"><span><CalendarDays size={16} aria-hidden /> Verified <time dateTime={article.verified}>{article.verified}</time></span><span>{article.version}</span></div>
      <h2>What to know</h2><p>{article.explanation}</p>
      <h2>What to try</h2><ol className="steps-list">{article.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <h2>Official sources</h2><ul className="source-list">{article.refs.map((id) => <li key={id}><ExternalLink href={sources[id].url}>{sources[id].name}</ExternalLink></li>)}</ul>
    </article>
    <aside className="article-aside">
      <section className="panel side-panel"><h2>Related articles</h2>
        <div className="stack">{article.related.map((slug) => <ArticleCard key={slug} article={getArticle(slug)!} />)}</div></section>
      <section className="panel side-panel"><FileText size={22} aria-hidden /><h2>Still stuck?</h2><p>Gather the steps, environment and error details for a clear escalation.</p>
        <Link className="text-link" href={`/report?topic=${article.slug}`}>Prepare a report <ArrowRight size={16} aria-hidden /></Link></section>
    </aside>
  </div>;
}
