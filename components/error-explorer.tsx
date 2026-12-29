'use client';

import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { useState } from 'react';
import { sources } from '@/lib/knowledge';
import { errorGroups, searchErrors } from '@/lib/support';

export function ErrorExplorer() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const list = searchErrors(query, group);
  return <>
    <div className="panel pad error-filters">
      <label className="form-label" htmlFor="error-query">Search error codes
        <input id="error-query" className="control" type="search" value={query} placeholder="Try wallet_locked or 429"
          onChange={(event) => setQuery(event.target.value)} maxLength={120} />
      </label>
      <label className="form-label" htmlFor="error-group">Failure category
        <select id="error-group" className="control" value={group} onChange={(event) => setGroup(event.target.value)}>
          <option value="">All categories</option>{errorGroups.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
    </div>
    <p className="results-heading gap-top" role="status">{list.length} {list.length === 1 ? 'matching code' : 'matching codes'}</p>
    <div className="error-grid">{list.map((entry) => <article className="panel pad error-item" key={entry.code}>
      <span className="small-label">{entry.group}</span><h2><code className="code-tag">{entry.code}</code></h2>
      <p>{entry.summary}</p>
      <dl>
        <div><dt>Potential cause</dt><dd>{entry.cause}</dd></div>
        <div><dt>Try first</dt><dd>{entry.first}</dd></div>
        <div><dt>When to escalate</dt><dd>{entry.escalate}</dd></div>
        {entry.http && <div><dt>Documented HTTP status</dt><dd>{entry.http}</dd></div>}
      </dl>
      <div className="actions"><a className="text-link" href={sources[entry.source].url}>Official source</a>
        <Link className="text-link" href={`/report?error=${entry.code}`}>Use in report</Link></div>
    </article>)}</div>
    {!list.length && <div className="panel empty"><SearchX size={26} aria-hidden /><h2>No matching error codes</h2>
      <p>Try the full identifier, a category, or a documented status.</p>
      <button className="button button-outline" onClick={() => { setQuery(''); setGroup(''); }}>Clear filters</button></div>}
  </>;
}
