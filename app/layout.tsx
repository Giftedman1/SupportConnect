import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import type { ReactNode } from 'react';
import '@tensorpass/aiconnect-react/styles.css';
import './globals.css';
import { Footer, Header } from '@/components/shell';

export const metadata: Metadata = {
  title: { default: 'SupportConnect · AI Connect help centre', template: '%s · SupportConnect' },
  description: 'Find sourced AI Connect guidance, troubleshoot setup issues and prepare a clear technical support report.',
  applicationName: 'SupportConnect',
  openGraph: { siteName: 'SupportConnect', title: 'SupportConnect', description: 'Resolve problems faster. Escalate with confidence.' },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={GeistSans.variable}>
    <body>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer />
    </body>
  </html>;
}
