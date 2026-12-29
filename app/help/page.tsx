import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { ArticleCard, PageIntro, SearchForm } from '@/components/ui';
import { categories, searchArticles, type Category } from '@/lib/knowledge';

export const metadata: Metadata = { title: 'Knowledge base', description: 'Search public, sourced AI Connect help articles by topic or error code.' };

export default async function Help({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.slice(0, 160).trim() : '';
  const category = categories.find((entry) => entry.id === params.category)?.id;
  const list = searchArticles(query, category);
  const href = (id?: Category) => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (id) next.set('category', id);
    return next.size ? `/help?${next}` : '/help';
  };
  return <div className="layout page">
    <PageIntro title="Knowledge base" description="Find practical guidance for setting up and troubleshooting AI Connect." crumb="Support home" />
    <SearchForm value={query} />
    <nav className="filter-row" aria-label="Filter help articles">
      <Link className="filter" href={href()} aria-current={!category ? 'page' : undefined}>All topics</Link>
      {categories.map(({ id, name }) => <Link className="filter" key={id} href={href(id)} aria-current={category === id ? 'page' : undefined}>{name}</Link>)}
    </nav>
    <h2 className="results-heading">{list.length} {list.length === 1 ? 'article' : 'articles'}{query ? <> for “{query}”</> : null}</h2>
    {list.length ? <div className="results-grid">{list.map((article) => <ArticleCard article={article} key={article.slug} />)}</div>
      : <div className="empty panel"><SearchX size={28} aria-hidden /><h2>No matching articles</h2>
        <p>Try an exact error code, a shorter phrase or another topic.</p><Link className="button button-outline" href="/help">Clear search and filters</Link></div>}
  </div>;
}
