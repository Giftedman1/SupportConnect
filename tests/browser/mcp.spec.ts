import { expect, test } from '@playwright/test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { McpToolSource } from '@tensorpass/aiconnect';

test('MCP initializes and serves all six bounded read-only tools through the public endpoint', async ({ baseURL, request }) => {
  const url = new URL('/api/mcp', baseURL);
  const client = new Client({ name: 'supportconnect-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(url));
  try {
    const advertised = (await client.listTools()).tools;
    expect(advertised).toHaveLength(6);
    for (const tool of advertised) expect(tool.annotations?.readOnlyHint).toBe(true);
    const cases = [
      ['search_help_articles', { query: 'missing composer', limit: 2 }, 'missing-chat-composer'],
      ['get_help_article', { slug: 'missing-chat-composer' }, '2030'],
      ['lookup_error_code', { code: 'wallet_locked' }, 'wallet_locked'],
      ['get_troubleshooting_steps', { id: 'mcp-endpoint' }, 'tools/list'],
      ['get_integration_requirements', { framework: 'nextjs' }, 'Next.js'],
      ['get_escalation_checklist', {}, '/report'],
    ] as const;
    for (const [name, args, expected] of cases) {
      const result = await client.callTool({ name, arguments: args });
      expect(result.isError).not.toBe(true);
      expect(JSON.stringify(result.structuredContent)).toContain(expected);
      expect(Buffer.byteLength(JSON.stringify(result.structuredContent))).toBeLessThanOrEqual(12_000);
    }
    for (const [name, args] of [
      ['get_help_article', { slug: 'unknown-slug' }],
      ['lookup_error_code', { code: 'unknown_code' }],
      ['search_help_articles', { query: 'wallet', limit: 100 }],
      ['get_integration_requirements', { framework: 'unknown' }],
    ] as const) {
      try { expect((await client.callTool({ name, arguments: args })).isError).toBe(true); }
      catch (error) { expect(String(error)).toMatch(/invalid|argument|schema/i); }
    }
  } finally { await client.close(); }
  const fromAiConnect = new McpToolSource(url);
  expect((await fromAiConnect.listTools()).map(({ name }) => name)).toContain('get_help_article');
  expect(await fromAiConnect.callTool('get_help_article', { slug: 'site-keys' })).toContain('site-keys');
  expect((await request.get('/api/mcp')).status()).toBe(405);
  expect((await request.post('/api/mcp', {
    headers: { Origin: url.origin, 'Sec-Fetch-Site': 'same-origin', Accept: 'application/json, text/event-stream' },
    data: { jsonrpc: '2.0', id: 12, method: 'tools/list' },
  })).status()).toBe(200);
  expect((await request.post('/api/mcp', { headers: { Origin: 'https://another.example' }, data: {} })).status()).toBe(403);
  expect((await request.post('/api/mcp', {
    headers: { Accept: 'application/json, text/event-stream' },
    data: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { arguments: { query: 'x'.repeat(17_000) } } },
  })).status()).toBe(413);
});
