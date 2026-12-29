'use client';

import { AiConnect, McpToolSource } from '@tensorpass/aiconnect';
import { AiConnectProvider, useAiChat, useAiConnect, type ChatTurn } from '@tensorpass/aiconnect-react';
import { AnswerText } from '@tensorpass/aiconnect-react/parts';
import { ArrowRight, BookOpen, CircleAlert, RotateCcw, ShieldCheck, Sparkles, Square } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { assistantInstructions, chatControls, siteKeyConfiguration } from '@/lib/chat';
import { getArticle, sources } from '@/lib/knowledge';

const prompts = [
  'Why is the chat composer missing?',
  'How do I verify my MCP endpoint?',
  'What does wallet_updated mean?',
];
const officialUrls = new Map<string, string>(Object.values(sources).map(({ url, name }) => [url, name]));
const toolLabels: Record<string, string> = {
  search_help_articles: 'Search help articles', get_help_article: 'Read help article', lookup_error_code: 'Look up error code',
  get_troubleshooting_steps: 'Read diagnostic guide', get_integration_requirements: 'Read integration requirements', get_escalation_checklist: 'Read escalation checklist',
};

function citations(turn: ChatTurn) {
  const links = new Map<string, string>();
  function collect(value: unknown, depth = 0) {
    if (depth > 6 || !value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      value.slice(0, 12).forEach((item) => collect(item, depth + 1));
      return;
    }
    const record = value as Record<string, unknown>;
    if (typeof record.url === 'string') {
      const title = record.url.startsWith('/help/') ? getArticle(record.url.slice(6))?.title : officialUrls.get(record.url);
      if (title) links.set(record.url, title);
    }
    Object.values(record).forEach((item) => collect(item, depth + 1));
  }
  for (const activity of turn.tools) {
    if (!activity.result || activity.result.length > 14_000) continue;
    try { collect(JSON.parse(activity.result)); } catch { /* Plain tool errors do not contain citations. */ }
  }
  return [...links].slice(0, 8);
}

export function Assistant({ rawSiteKey }: { rawSiteKey?: string }) {
  const configuration = siteKeyConfiguration(rawSiteKey);
  const [client] = useState(() => new AiConnect({
    siteKey: configuration.key,
    signInCallback: '/aiconnect/callback',
  }));
  return <AiConnectProvider client={client} locale="en"><AssistantWorkspace configuration={configuration.state} /></AiConnectProvider>;
}

export function AssistantWorkspace({ configuration }: { configuration: 'missing' | 'invalid' | 'configured' }) {
  const { state, openPicker } = useAiConnect();
  const [tools] = useState(() => new McpToolSource('/api/mcp', 'SupportConnect', { announce: false }));
  const [question, setQuestion] = useState('');
  const chat = useAiChat({
    system: assistantInstructions,
    tools,
    guards: { allowedLinkHosts: ['tensorpass.app', 'github.com'] },
    foreignAddresses: 'text',
  });
  const checking = state.status === 'checking' || state.status === 'connecting' || state.status === 'signingIn';
  const controls = chatControls({ answering: chat.answering, busy: chat.busy, checking });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!controls.canSend || !text) return;
    void chat.send(text);
    setQuestion('');
  }

  return <div className="screen-grid">
    <section className="panel pad chat-panel" aria-labelledby="chat-title">
      <div className="section-heading"><div><span className="card-icon"><Sparkles size={20} aria-hidden /></span>
        <h2 className="gap-top" id="chat-title">Support conversation</h2></div>
        {chat.turns.length > 0 && <button className="button button-outline" type="button" onClick={chat.reset} disabled={chat.busy}>
          <RotateCcw size={15} aria-hidden /> New chat</button>}
      </div>

      {configuration !== 'configured' && <div className="note note-warning">
        <CircleAlert size={18} aria-hidden />
        <p>{configuration === 'invalid' ? 'This site’s public TensorPass site-key setting is invalid.' : 'This site has no public TensorPass site key configured.'}
          {' '}Anonymous answers and TensorPass web sign-in are unavailable here. AI Wallet or OpenRouter can still be used when supported.</p>
      </div>}

      <div className="chat-scroll" role="region" aria-label="Conversation">
        {chat.turns.map((turn, index) => {
          const links = citations(turn);
          return <article className="chat-turn" key={index}>
            <p className="chat-question">{turn.question}</p>
            {turn.answer && <div className="chat-answer">
              <AnswerText text={turn.answer} streaming={chat.busy && index === chat.turns.length - 1}
                linkAllowed={chat.linkAllowed} blocked={Boolean(turn.blocked)} />
            </div>}
            {turn.stopped && <p className="muted">Response stopped.</p>}
            {turn.tools.length > 0 && <details className="chat-tools"><summary>Tool activity</summary>
              <ul className="source-list">{turn.tools.map(({ call, result }) => <li key={call.id}>
                {toolLabels[call.name] ?? 'Support tool'} · {result === null ? 'Pending' : 'Returned a result'}
              </li>)}</ul></details>}
            {links.length > 0 && <div className="chat-tools"><strong>Sources retrieved</strong>
              {links.map(([href, name]) => <a key={href} className="text-link chat-source" href={href}>{name}</a>)}
            </div>}
          </article>;
        })}
      </div>
      {chat.error && <div className="note note-warning" role="alert"><CircleAlert size={18} aria-hidden /><div>
        <p>{chat.error}</p>{chat.refusal && <p><code>{chat.refusal}</code></p>}
        <Link href="/errors" className="text-link">Explore error codes</Link>
      </div></div>}
      <div role="status" className="muted">
        {chat.busy ? 'Working on your question…' : checking ? 'Checking available connection options…'
          : chat.free?.left && chat.free.left > 0 ? `Free answers remaining: ${chat.free.left}`
          : chat.free?.ended === 'free_used' ? 'The anonymous allowance has ended.'
          : state.status === 'connected' ? `Answering with ${state.providerName}` : ''}
      </div>
      {controls.showComposer && <form className="chat-form" onSubmit={submit}>
        {chat.turns.length === 0 && controls.canSend && <div className="suggestions" aria-label="Suggested questions">
          {prompts.map((prompt) => <button className="filter" key={prompt} type="button" onClick={() => setQuestion(prompt)}>{prompt}</button>)}
        </div>}
        <label className="form-label" htmlFor="assistant-question">Your question
          <textarea id="assistant-question" className="control" value={question} disabled={!controls.canSend}
            onChange={(event) => setQuestion(event.target.value)} maxLength={1500} placeholder="Describe the problem without sensitive details" />
        </label>
        <div className="actions">
          {controls.showStop
            ? <button className="button button-outline" type="button" onClick={chat.stop}><Square size={15} aria-hidden /> Stop</button>
            : <button className="button button-primary" type="submit" disabled={!controls.canSend || !question.trim()}>Send <ArrowRight size={16} aria-hidden /></button>}
        </div>
      </form>}
      {controls.showConnect && <div className="gap-top"><p className="muted">Connect an available AI account to ask a question.</p>
        <button className="button button-primary gap-top" type="button" onClick={openPicker}>Connect your AI <ArrowRight size={16} aria-hidden /></button>
      </div>}
    </section>
    <aside className="stack">
      <section className="panel pad side-panel"><BookOpen size={21} aria-hidden /><h2>Continue without AI</h2>
        <p>Use the same public guidance directly, or follow a structured diagnostic.</p>
        <Link className="text-link" href="/help">Search the knowledge base <ArrowRight size={15} aria-hidden /></Link><br />
        <Link className="text-link" href="/troubleshoot">Run guided troubleshooting <ArrowRight size={15} aria-hidden /></Link><br />
        <Link className="text-link" href="/report">Prepare a report <ArrowRight size={15} aria-hidden /></Link>
      </section>
      <section className="panel pad side-panel"><ShieldCheck size={21} aria-hidden /><h2>Before you ask</h2>
        <p>Your answering provider can process conversation content. The SDK may keep this chat in the browser tab. Use public examples and keep credentials and confidential data out of the conversation.</p>
        <Link className="text-link" href="/help/conversation-privacy">Read the privacy guide <ArrowRight size={15} aria-hidden /></Link>
      </section>
    </aside>
  </div>;
}
