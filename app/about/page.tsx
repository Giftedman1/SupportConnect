import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { PageIntro } from '@/components/ui';

export const metadata: Metadata = { title: 'About SupportConnect', description: 'Project purpose, architecture, data handling and acknowledgements.' };

export default function About() {
  return <div className="layout page narrow-page">
    <PageIntro title="About SupportConnect" description="A portfolio demonstration of AI-assisted technical support and practical self-service tools." crumb="Support home" />
    <div className="about-content">
      <section className="panel pad"><h2>How it works</h2><p>SupportConnect combines public help articles, guided troubleshooting and local report preparation. The assistant uses official AI Connect packages and reads from the same knowledge base through a read-only MCP endpoint.</p>
        <div className="route-flow"><span>Visitor’s browser</span><ArrowRight size={16} aria-hidden /><span>AI Connect session</span><ArrowRight size={16} aria-hidden /><span>Provider + same-origin MCP</span></div>
        <p>Help articles, the error explorer and report preparation remain available regardless of AI access.</p></section>
      <section className="panel pad"><h2>Privacy and limitations</h2>
        <p>The selected provider can process chat content. Anonymous answers, when offered, can pass through TensorPass and a free provider. The SDK can keep conversations in the browser tab for continuity. Use New chat to clear the active conversation and avoid entering confidential information.</p>
        <p>SupportConnect does not collect reports or store provider credentials on its server. Public MCP tools read curated content. The application prepares reports locally for you to review and share.</p></section>
      <section className="panel pad"><h2>Credits</h2>
        <p>SupportConnect is an independent project. It is unaffiliated with TensorPass and uses its public AI Connect SDK and documentation as technical references.</p>
        <p className="actions"><a className="text-link" href="https://github.com/tensorpass/aiconnect/issues/2030#issuecomment-8186300229">Published investigation on issue #2030 <ArrowUpRight size={15} aria-hidden /></a>
          <Link className="text-link" href="/help">Explore the knowledge base <ArrowRight size={16} aria-hidden /></Link></p></section>
    </div>
  </div>;
}
