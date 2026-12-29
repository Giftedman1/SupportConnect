import type { Metadata } from 'next';
import { PageIntro } from '@/components/ui';
import { DiagnosticWizard } from '@/components/diagnostic-wizard';

export const metadata: Metadata = { title: 'Guided troubleshooting', description: 'Follow diagnostic questions to identify the next support action.' };

export default function Troubleshoot() {
  return <div className="layout page narrow-page">
    <PageIntro title="Guided troubleshooting" description="Choose a symptom, answer a few diagnostic questions, and get a specific next step." crumb="Support home" />
    <DiagnosticWizard />
  </div>;
}
