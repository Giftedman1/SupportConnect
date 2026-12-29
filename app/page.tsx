import Link from 'next/link';
import { ArrowRight, ChevronRight, ClipboardList, Compass, Sparkles, Terminal } from 'lucide-react';
import { ArticleCard, CategoryIcon, SearchForm } from '@/components/ui';
import { categories, getArticle } from '@/lib/knowledge';

const featured = ['missing-chat-composer', 'detect-ai-wallet', 'configure-mcp'];
const shortcuts = [
  { href: '/troubleshoot', icon: Compass, title: 'Guided troubleshooting', detail: 'Follow a decision path to the next useful check.' },
  { href: '/errors', icon: Terminal, title: 'Error explorer', detail: 'Look up a code and see what to try first.' },
  { href: '/report', icon: ClipboardList, title: 'Prepare a support report', detail: 'Turn your observations into a clear Markdown report.' },
];

export default function Home() {
  return <div className="layout home">
    <section className="hero" aria-labelledby="home-heading">
      <div className="hero-copy">
        <h1 id="home-heading">AI Connect help centre</h1>
        <p className="hero-summary">Resolve problems faster. Escalate with confidence.</p>
        <SearchForm dark />
        <div className="hero-quick">
          <span>Popular searches</span>
          <Link href="/help?q=wallet">Wallet setup</Link>
          <Link href="/help?q=site+key">Site keys</Link>
          <Link href="/help?q=missing+composer">Missing composer</Link>
        </div>
      </div>
    </section>

    <section className="section-block" aria-labelledby="topic-heading">
      <div className="section-heading"><div><h2 id="topic-heading">Browse help topics</h2><p>Find the right guidance for your setup.</p></div>
        <Link className="text-link" href="/help">View all articles <ArrowRight size={16} aria-hidden /></Link></div>
      <div className="topic-grid">
        {categories.map((category) => <Link href={`/help?category=${category.id}`} className="topic-card" key={category.id}>
          <div className="topic-top"><CategoryIcon category={category.id} /><ChevronRight size={18} aria-hidden className="card-arrow" /></div>
          <h3>{category.name}</h3><p>{category.description}</p>
        </Link>)}
      </div>
    </section>

    <section className="assistant-strip" aria-labelledby="assistant-entry">
      <span className="card-icon"><Sparkles size={23} aria-hidden /></span>
      <div><h2 id="assistant-entry">Need help narrowing it down?</h2><p>Ask the AI assistant to find relevant articles and explain the next troubleshooting step.</p></div>
      <Link className="button button-primary" href="/assistant">Open AI assistant <ArrowRight size={16} aria-hidden /></Link>
    </section>

    <section className="section-block bottom-grid">
      <div><div className="section-heading"><div><h2>Start with these guides</h2><p>Common issues worth checking first.</p></div></div>
        <div className="stack">{featured.map((slug) => <ArticleCard key={slug} article={getArticle(slug)!} />)}</div></div>
      <div><div className="section-heading"><div><h2>Support tools</h2><p>Work through an issue at your own pace.</p></div></div>
        <div className="stack">{shortcuts.map(({ href, icon: Icon, title, detail }) => <Link className="article-card" key={href} href={href}>
          <span className="card-icon"><Icon size={19} aria-hidden /></span><span className="article-card-text"><strong>{title}</strong><span>{detail}</span></span>
          <ArrowRight className="card-arrow" size={17} aria-hidden /></Link>)}</div></div>
    </section>
  </div>;
}
