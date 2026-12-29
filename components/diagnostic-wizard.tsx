'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle, Compass, RotateCcw } from 'lucide-react';
import { followGuide, guides } from '@/lib/support';

export function DiagnosticWizard() {
  const [id, setId] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<'resolved' | 'unresolved' | null>(null);
  const current = followGuide(id, answers);
  function reset() {
    setId('');
    setAnswers([]);
    setOutcome(null);
  }
  if (!current) return <section aria-labelledby="choose-symptom">
    <h2 id="choose-symptom" className="results-heading">Choose a symptom</h2>
    <div className="results-grid">{guides.map((guide) => <button className="article-card choice" key={guide.id}
      type="button" onClick={() => setId(guide.id)}>
      <span className="card-icon"><Compass size={19} aria-hidden /></span>
      <span className="article-card-text"><strong>{guide.title}</strong><span>{guide.summary}</span></span>
      <ArrowRight size={17} className="card-arrow" aria-hidden />
    </button>)}</div>
  </section>;

  const { guide, step, recommendation } = current;
  const report = new URLSearchParams({ guide: guide.id, topic: recommendation?.article ?? '', context: answers.join(' → ') });
  return <section className="panel pad diagnostic-form" aria-label={guide.title}>
    <p className="small-label">{guide.title}</p>
    <div aria-live="polite">
      {step && <><p className="muted">Diagnostic step {answers.length + 1}</p><h2>{step.question}</h2></>}
      {recommendation && <><p className="muted">Recommended action</p><h2>{recommendation.action}</h2>
        <p><strong>Why this helps</strong> · {recommendation.why}</p></>}
    </div>
    {step && <div className="stack">{step.options.map((option) => <button type="button" className="button button-outline choice"
      key={option.label} onClick={() => setAnswers([...answers, option.label])}>{option.label}<ArrowRight size={16} aria-hidden /></button>)}</div>}
    {recommendation && <>
      <Link className="text-link gap-top" href={`/help/${recommendation.article}`}>Read the related article <ArrowRight size={16} aria-hidden /></Link>
      {!outcome && <div className="gap-top"><p><strong>Did this resolve the issue?</strong></p><div className="actions">
        <button className="button button-outline" type="button" onClick={() => setOutcome('resolved')}>Yes, resolved</button>
        <button className="button button-outline" type="button" onClick={() => setOutcome('unresolved')}>No, still unresolved</button>
      </div></div>}
      {outcome === 'resolved' && <p className="note gap-top" role="status"><CheckCircle size={18} aria-hidden /> Marked resolved for this session.</p>}
      {outcome === 'unresolved' && <div className="note gap-top"><p>Capture what you tried so the next person can pick up where you left off.</p>
        <Link className="text-link" href={`/report?${report}`}>Prepare a report <ArrowRight size={15} aria-hidden /></Link></div>}
    </>}
    <div className="actions">
      {answers.length > 0 && <button type="button" className="button button-outline" onClick={() => { setAnswers(answers.slice(0, -1)); setOutcome(null); }}><ArrowLeft size={15} aria-hidden /> Back</button>}
      <button type="button" className="button button-outline" onClick={reset}><RotateCcw size={15} aria-hidden /> Choose another symptom</button>
    </div>
  </section>;
}
