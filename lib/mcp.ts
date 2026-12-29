import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { categoryName, getArticle, searchArticles, sources, type Article } from './knowledge.ts';
import { getGuide, lookupError } from './support.ts';

export const maxToolBytes = 12_000;
const encoder = new TextEncoder();
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const identifier = z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/i);
export const searchInput = z.strictObject({
  query: z.string().trim().min(1).max(160),
  limit: z.number().int().min(1).max(5).optional(),
});
const articleInput = z.strictObject({ slug: identifier });
const errorInput = z.strictObject({ code: identifier });
const guideInput = z.strictObject({ id: identifier });
const integrationInput = z.strictObject({ framework: z.enum(['react', 'nextjs']) });
const checklistInput = z.strictObject({});

function articleLink(article: Article) {
  return { title: article.title, url: `/help/${article.slug}` };
}

function articleSummary(article: Article) {
  return {
    slug: article.slug, ...articleLink(article), category: categoryName(article.category), summary: article.summary,
    sources: article.refs.map((id) => sources[id]), verified: article.verified, version: article.version,
  };
}

function articleDetails(article: Article) {
  return { ...articleSummary(article), explanation: article.explanation, steps: article.steps, related: article.related };
}

export function boundedToolResult(data: Record<string, unknown>) {
  const json = JSON.stringify(data);
  if (encoder.encode(json).byteLength > maxToolBytes) {
    throw new McpError(ErrorCode.InternalError, 'Tool result exceeds the response limit.');
  }
  return { structuredContent: data, content: [{ type: 'text' as const, text: json }] };
}

function notFound(message: string) {
  return { isError: true, content: [{ type: 'text' as const, text: message }] };
}

export function createSupportServer() {
  const server = new McpServer({ name: 'supportconnect-help', version: '1.0.0' });
  server.registerTool('search_help_articles', {
    title: 'Search help articles', description: 'Find up to five public SupportConnect articles on AI Connect. Search terms should contain only non-sensitive keywords.',
    inputSchema: searchInput, annotations: readOnly,
  }, async ({ query, limit }) => boundedToolResult({ articles: searchArticles(query, undefined, limit ?? 5).map(articleSummary) }));
  server.registerTool('get_help_article', {
    title: 'Read a help article', description: 'Retrieve a public article, its troubleshooting steps and official references by slug.',
    inputSchema: articleInput, annotations: readOnly,
  }, async ({ slug }) => {
    const article = getArticle(slug.toLowerCase());
    return article ? boundedToolResult({ article: articleDetails(article) }) : notFound('Article not found. Use search_help_articles to find a public slug.');
  });
  server.registerTool('lookup_error_code', {
    title: 'Look up an error code', description: 'Explain a documented AI Connect or Wallet failure by exact identifier.',
    inputSchema: errorInput, annotations: readOnly,
  }, async ({ code }) => {
    const item = lookupError(code);
    return item ? boundedToolResult({ error: { ...item, source: sources[item.source] }, url: '/errors' }) : notFound('No verified entry for this error identifier.');
  });
  server.registerTool('get_troubleshooting_steps', {
    title: 'Get troubleshooting steps', description: 'Retrieve a public decision guide by ID: wallet-detection, account-connection, no-response, provider-error, missing-composer or mcp-endpoint.',
    inputSchema: guideInput, annotations: readOnly,
  }, async ({ id }) => {
    const guide = getGuide(id);
    if (!guide) return notFound('Unknown troubleshooting guide.');
    const outcomes = Object.fromEntries(Object.entries(guide.outcomes).map(([key, outcome]) => {
      const article = getArticle(outcome.article)!;
      return [key, { action: outcome.action, why: outcome.why, article: articleLink(article), sources: article.refs.map((ref) => sources[ref]) }];
    }));
    return boundedToolResult({ guide: { id, title: guide.title, steps: guide.steps, outcomes, url: '/troubleshoot' } });
  });
  server.registerTool('get_integration_requirements', {
    title: 'Get integration requirements', description: 'Return setup steps for React or Next.js from the shared knowledge base.',
    inputSchema: integrationInput, annotations: readOnly,
  }, async ({ framework }) => boundedToolResult({ article: articleDetails(getArticle(`${framework}-integration`)!) }));
  server.registerTool('get_escalation_checklist', {
    title: 'Get the escalation checklist', description: 'Retrieve the minimum information needed for a reproducible support report. This does not open a ticket.',
    inputSchema: checklistInput, annotations: readOnly,
  }, async () => boundedToolResult({ article: articleDetails(getArticle('engineering-escalation')!), reportUrl: '/report' }));
  return server;
}
