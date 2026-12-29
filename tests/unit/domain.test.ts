import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answeringState } from '@tensorpass/aiconnect';
import type { ProviderSession } from '@tensorpass/aiconnect';
import { articles, getArticle, searchArticles, validateArticles } from '../../lib/knowledge.ts';
import { chatControls, siteKeyConfiguration } from '../../lib/chat.ts';
import { boundedToolResult, searchInput } from '../../lib/mcp.ts';
import { emptyReport, followGuide, guides, lookupError, reportMarkdown, reportSchema, searchErrors } from '../../lib/support.ts';

test('knowledge entries have unique slugs and valid references', () => {
  assert.equal(validateArticles(articles).length, 19);
  assert.throws(() => validateArticles([...articles, articles[0]]), /Duplicate/);
  assert.throws(() => validateArticles([{ ...articles[0], related: ['unknown-slug'] }]), /Invalid related/);
  assert.equal(getArticle('unsupported-slug'), undefined);
});

test('knowledge search ranks titles and includes named errors and category filters', () => {
  assert.equal(searchArticles('missing composer')[0].slug, 'missing-chat-composer');
  assert.ok(searchArticles('site_tools_failed').some(({ slug }) => slug === 'configure-mcp'));
  assert.ok(searchArticles('wallet', 'wallet').every(({ category }) => category === 'wallet'));
  assert.equal(searchArticles('zzzqxy123').length, 0);
  assert.equal(searchArticles('', undefined, 2).length, 2);
});

test('error lookup uses the named code and filters by category', () => {
  assert.equal(lookupError(' WALLET_LOCKED ')?.http, '403');
  assert.equal(lookupError('unknown_code'), undefined);
  assert.deepEqual(searchErrors('429', 'Site and tools').map(({ code }) => code), ['site_daily_limit']);
});

test('each diagnostic branch ends in a real related article', () => {
  for (const guide of guides) {
    const visit = (answers: string[]) => {
      assert.ok(answers.length <= 3, 'Diagnostic branches must be finite');
      const result = followGuide(guide.id, answers);
      assert.ok(result);
      if (result.recommendation) {
        assert.ok(getArticle(result.recommendation.article));
      } else {
        assert.ok(result.step);
        result.step.options.forEach((option) => visit([...answers, option.label]));
      }
    };
    visit([]);
  }
  assert.equal(followGuide('missing-composer', ['unknown answer']), null);
  assert.equal(followGuide('missing-composer', ['true, but the composer is absent'])?.recommendation?.article, 'missing-chat-composer');
});

test('reports enforce required fields and format local Markdown with numbered steps', () => {
  assert.equal(reportSchema.safeParse(emptyReport).success, false);
  const ready = reportSchema.parse({ ...emptyReport, title: 'Missing <composer>', component: 'React', environment: 'Edge on Windows',
    steps: '1. Open the demo\n\n2) Inspect the composer', expected: 'Composer shown', actual: 'Composer hidden',
    frequency: 'Every time', severity: 'Blocked' });
  const markdown = reportMarkdown(ready);
  assert.match(markdown, /^# Missing \\<composer\\>/);
  assert.match(markdown, /1\. Open the demo\n2\. Inspect the composer/);
  assert.match(markdown, /## Actual behaviour\n\nComposer hidden/);
});

test('rejects invalid MCP inputs and caps result byte length', () => {
  assert.equal(searchInput.safeParse({ query: '', limit: 6 }).success, false);
  assert.equal(searchInput.safeParse({ query: 'wallet', unexpected: true }).success, false);
  assert.deepEqual(boundedToolResult({ value: 'safe' }).structuredContent, { value: 'safe' });
  assert.throws(() => boundedToolResult({ value: 'é'.repeat(7000) }), /response limit/i);
});

test('site key preflight rejects missing or obvious invalid values without pretending verification', () => {
  assert.deepEqual(siteKeyConfiguration(''), { state: 'missing' });
  assert.deepEqual(siteKeyConfiguration('not-a-site-key'), { state: 'invalid' });
  assert.equal(siteKeyConfiguration('tpk_fixtureOnly_123').state, 'configured');
});

test('assistant respects actual answeringState and retains Stop throughout an active answer', () => {
  const session: ProviderSession = { providerId: 'test', model: 'test', async chat() { throw new Error('No model call'); } };
  for (const left of [1, null]) {
    const answering = Boolean(answeringState({ status: 'noWallet', free: { session, left } }));
    assert.deepEqual(chatControls({ answering, busy: false, checking: false }),
      { showComposer: true, canSend: true, showStop: false, showConnect: false });
  }
  const exhausted = Boolean(answeringState({ status: 'noWallet', free: { left: 0, ended: 'free_used' } }));
  assert.deepEqual(chatControls({ answering: exhausted, busy: true, checking: false }),
    { showComposer: true, canSend: false, showStop: true, showConnect: false });
  assert.equal(chatControls({ answering: exhausted, busy: false, checking: false }).showConnect, true);
  assert.equal(chatControls({ answering: false, busy: false, checking: true }).showConnect, false);
});
