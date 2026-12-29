import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Code, Compass, ShieldCheck, Wallet, Gauge, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { categoryName, type Article, type Category } from '@/lib/knowledge';

export const categoryIcons = { start: BookOpen, wallet: Wallet, developers: Code, troubleshooting: Compass, privacy: ShieldCheck, usage: Gauge };

export function PageIntro({ title, description, crumb, children }: { title: string; description: string; crumb?: string; children?: ReactNode }) {
  return <header className="page-intro">
    {crumb && <Link className="back-link" href="/"><ArrowLeft size={16} aria-hidden /> {crumb}</Link>}
    <h1>{title}</h1><p>{description}</p>{children}
  </header>;
}

export function SearchForm({ value, dark = false }: { value?: string; dark?: boolean }) {
  return <form action="/help" className={`search-form ${dark ? 'hero-search' : ''}`} role="search">
    <Search size={20} aria-hidden /><label className="sr-only" htmlFor="knowledge-query">Search the knowledge base</label>
    <input id="knowledge-query" name="q" type="search" defaultValue={value} placeholder="Search articles, error codes, or topics" maxLength={160} />
    <button className="button button-primary" type="submit">Search</button>
  </form>;
}

export function ArticleCard({ article }: { article: Article }) {
  const Icon = categoryIcons[article.category];
  return <Link className="article-card" href={`/help/${article.slug}`}>
    <span className="card-icon"><Icon size={18} aria-hidden /></span>
    <span className="article-card-text"><span className="small-label">{categoryName(article.category)}</span><strong>{article.title}</strong>
      <span>{article.summary}</span></span>
    <ArrowRight className="card-arrow" size={17} aria-hidden />
  </Link>;
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="text-link" href={href}>{children}<ArrowUpRight size={15} aria-hidden /></a>;
}

export function CategoryIcon({ category }: { category: Category }) {
  const Icon = categoryIcons[category];
  return <span className="card-icon"><Icon size={22} aria-hidden /></span>;
}
