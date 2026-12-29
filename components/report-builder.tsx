'use client';

import { Clipboard, Download, Eye, ShieldCheck, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { emptyReport, reportMarkdown, reportSchema, type Report } from '@/lib/support';

type Field = { key: keyof Report; label: string; required?: boolean; multiline?: boolean; options?: string[]; placeholder?: string };
const fields: Field[] = [
  { key: 'title', label: 'Issue title', required: true, placeholder: 'Chat composer missing on first visit' },
  { key: 'component', label: 'Affected component', required: true, placeholder: 'AI Connect React quickstart' },
  { key: 'environment', label: 'Browser and operating system', required: true, placeholder: 'Edge 159 · Windows 11' },
  { key: 'version', label: 'Application or SDK version', placeholder: '0.1.30 or a commit hash' },
  { key: 'connection', label: 'Connection type', options: ['AI Wallet', 'OpenRouter web sign-in', 'TensorPass web sign-in', 'Anonymous session', 'Scripted session', 'Unknown'] },
  { key: 'errorCode', label: 'Error code', placeholder: 'For example, wallet_updated' },
  { key: 'frequency', label: 'Frequency', required: true, options: ['Every time', 'Intermittent', 'Once', 'Unknown'] },
  { key: 'severity', label: 'Severity', required: true, options: ['Blocked', 'Degraded', 'Minor', 'Uncertain'] },
  { key: 'steps', label: 'Steps to reproduce', required: true, multiline: true, placeholder: 'Enter one step per line' },
  { key: 'expected', label: 'Expected behaviour', required: true, multiline: true },
  { key: 'actual', label: 'Actual behaviour', required: true, multiline: true },
  { key: 'attempted', label: 'Troubleshooting already attempted', multiline: true },
  { key: 'observations', label: 'Additional observations', multiline: true },
];

export function ReportBuilder({ initial }: { initial: Report }) {
  const [values, setValues] = useState(initial);
  const [issues, setIssues] = useState<Partial<Record<keyof Report, string>>>({});
  const [markdown, setMarkdown] = useState('');
  const [status, setStatus] = useState('');

  function update(key: keyof Report, value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setIssues((previous) => ({ ...previous, [key]: undefined }));
    setMarkdown('');
    setStatus('');
  }

  function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = reportSchema.safeParse(values);
    if (!result.success) {
      const errors: Partial<Record<keyof Report, string>> = {};
      for (const { path, message } of result.error.issues) {
        const key = path[0] as keyof Report;
        errors[key] = !values[key].trim() ? 'This field is required.' : message;
      }
      setIssues(errors);
      setStatus('Review the highlighted fields to generate your report.');
      if (Object.keys(errors)[0]) document.getElementById(`report-${Object.keys(errors)[0]}`)?.focus();
      return;
    }
    setIssues({});
    setMarkdown(reportMarkdown(result.data));
    setStatus('Markdown preview ready.');
  }

  async function copy() {
    try { await navigator.clipboard.writeText(markdown); setStatus('Markdown copied.'); }
    catch { setStatus('Clipboard access is unavailable. Select the preview text or download the file.'); }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'supportconnect-report.md';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Markdown download started.');
  }

  return <div className="screen-grid">
    <form className="panel pad" noValidate onSubmit={preview}>
      <div className="form-grid">
        {fields.map(({ key, label, required, multiline, options, placeholder }) => {
          const id = `report-${key}`;
          const common = { id, className: 'control', value: values[key], required, 'aria-invalid': Boolean(issues[key]),
            'aria-describedby': issues[key] ? `${id}-error` : undefined };
          return <div className={multiline ? 'span-2' : undefined} key={key}>
            <label className="form-label" htmlFor={id}><span>{label}{required && <span className="required" aria-hidden> *</span>}</span>
              {options ? <select {...common} onChange={(event) => update(key, event.target.value)}>
                <option value="">Select an option</option>{options.map((option) => <option key={option}>{option}</option>)}
              </select> : multiline ? <textarea {...common} maxLength={2400} placeholder={placeholder} onChange={(event) => update(key, event.target.value)} />
                : <input {...common} maxLength={key === 'title' ? 120 : 180} placeholder={placeholder} onChange={(event) => update(key, event.target.value)} />}
            </label>
            {issues[key] && <p id={`${id}-error`} className="field-error">{issues[key]}</p>}
          </div>;
        })}
      </div>
      <div className="actions"><button type="submit" className="button button-primary"><Eye size={17} aria-hidden /> Generate preview</button>
        <button type="button" className="button button-outline" onClick={() => {
          setValues(emptyReport); setMarkdown(''); setIssues({}); setStatus('Report cleared.');
        }}><Trash2 size={16} aria-hidden /> Clear</button></div>
    </form>
    <aside className="stack">
      <div className="note"><ShieldCheck size={20} aria-hidden /><p><strong>Keep credentials out of your report.</strong> Remove passwords, recovery words, API keys, tokens and confidential details. Your report is prepared in this browser and shared only by you.</p></div>
      <section className="panel pad" aria-label="Markdown preview"><h2>Markdown preview</h2>
        {markdown ? <><pre className="report-preview" tabIndex={0}>{markdown}</pre>
          <div className="actions"><button className="button button-outline" onClick={copy}><Clipboard size={16} aria-hidden /> Copy Markdown</button>
            <button className="button button-primary" onClick={download}><Download size={16} aria-hidden /> Download Markdown</button></div></>
          : <p className="muted gap-top">Complete the required fields to preview and export your report.</p>}
        <p className="muted gap-top" role="status">{status}</p>
      </section>
    </aside>
  </div>;
}
