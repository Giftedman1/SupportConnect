'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, CircleHelp, LifeBuoy, Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { useRef, useState } from 'react';

const links = [
  { href: '/help', name: 'Knowledge base' },
  { href: '/troubleshoot', name: 'Troubleshoot' },
  { href: '/errors', name: 'Error explorer' },
  { href: '/report', name: 'Prepare a report' },
];

export function Brand() {
  return <Link href="/" className="brand"><span className="brand-mark"><LifeBuoy size={21} aria-hidden /></span>Support<span>Connect</span></Link>;
}

export function Header() {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  if (pathname.startsWith('/aiconnect/callback')) return null;
  const current = (href: string) => pathname === href || pathname.startsWith(href + '/');
  return <header className="site-header" onKeyDown={(event) => {
    if (event.key === 'Escape' && menu) {
      setMenu(false);
      menuButton.current?.focus();
    }
  }}>
    <div className="layout header-row">
      <Brand />
      <nav ref={navigation} id="primary-navigation" aria-label="Primary" className={`primary-nav ${menu ? 'menu-open' : ''}`}>
        {links.map(({ href, name }) => <Link href={href} key={href} onClick={() => setMenu(false)}
          aria-current={current(href) ? 'page' : undefined}>{name}</Link>)}
        <Link className="mobile-assistant-link" href="/assistant" onClick={() => setMenu(false)}
          aria-current={current('/assistant') ? 'page' : undefined}>AI assistant</Link>
      </nav>
      <div className="header-actions">
        <button className="icon-button theme-button" type="button" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => { document.documentElement.dataset.theme = dark ? 'light' : 'dark'; setDark(!dark); }}>
          {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        </button>
        <Link className="button button-primary header-cta" href="/assistant" onClick={() => setMenu(false)}>
          <Sparkles size={16} aria-hidden /> AI assistant
        </Link>
        <button ref={menuButton} className="icon-button menu-button" type="button" aria-controls="primary-navigation"
          aria-label={menu ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menu} onClick={() => {
            setMenu(!menu);
            if (!menu) requestAnimationFrame(() => navigation.current?.querySelector('a')?.focus());
          }}>{menu ? <X size={21} aria-hidden /> : <Menu size={21} aria-hidden />}</button>
      </div>
    </div>
  </header>;
}

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/aiconnect/callback')) return null;
  return <footer className="site-footer">
    <div className="layout footer-row">
      <div><Brand /><p>Independent technical support demo built with AI Connect.</p></div>
      <nav aria-label="Footer">
        <Link href="/report">Prepare a report</Link>
        <Link href="/about"><CircleHelp size={15} aria-hidden /> About</Link>
        <a href="https://tensorpass.app/docs">Official docs <ArrowUpRight size={15} aria-hidden /></a>
      </nav>
    </div>
  </footer>;
}
