import { build } from 'esbuild';
import { expect, test, type Page } from '@playwright/test';

type Fixture = { change(name: string): void; finish(): void; counts: { started: number; stopped: number } };
declare global { interface Window { supportFixture: Fixture } }
let script: string;

test.beforeAll(async () => {
  const bundled = await build({
    entryPoints: ['tests/fixtures/assistant.tsx'], platform: 'browser', format: 'esm',
    bundle: true, write: false, jsx: 'automatic',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    plugins: [{
      name: 'fixture-navigation',
      setup(plugin) {
        plugin.onResolve({ filter: /^next\/link$/ }, () => ({ path: 'link', namespace: 'fixture' }));
        plugin.onLoad({ filter: /./, namespace: 'fixture' }, () => ({
          contents: 'export default function Link(props) { return <a {...props} />; }', loader: 'jsx',
          resolveDir: process.cwd(),
        }));
      },
    }],
  });
  script = bundled.outputFiles[0].text;
});

async function fixture(page: Page, key?: string) {
  const pageHtml = await (await page.request.get('/assistant')).text();
  const stylesheets = pageHtml.match(/<link rel="stylesheet" href="\/_next\/[^>]+>/g)?.join('') ?? '';
  await page.route('**/__assistant-fixture.js', (route) => route.fulfill({ contentType: 'text/javascript', body: script }));
  await page.route('**/__assistant-fixture?*', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Controlled assistant fixture</title>${stylesheets}</head><body><main class="layout page"><header class="page-intro"><h1>SupportConnect assistant</h1><p>Controlled browser fixture with a real local MCP lookup.</p></header><div id="root"></div></main><script type="module" src="/__assistant-fixture.js"></script></body></html>`,
  }));
  await page.goto(`/__assistant-fixture?key=${encodeURIComponent(key ?? 'tpk_testonly_123')}`);
  await expect(page.getByText('Checking available connection options…')).toBeVisible();
}

function change(page: Page, scenario: string) {
  return page.evaluate((name) => window.supportFixture.change(name), scenario);
}

async function startAnswer(page: Page) {
  await page.getByRole('textbox', { name: 'Your question' }).fill('How does the React quickstart work?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('Working on your question…')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.supportFixture.counts.started)).toBe(1);
}

test('production view accepts anonymous sessions with positive and unknown remaining counts', async ({ page }) => {
  await fixture(page);
  await change(page, 'anonymous');
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeEnabled();
  await expect(page.getByText('Free answers remaining: 1')).toBeVisible();
  await change(page, 'unknown');
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeEnabled();
  await expect(page.getByText('Free answers remaining: 1')).toHaveCount(0);
  await startAnswer(page);
  await change(page, 'exhausted');
  await expect(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeDisabled();
  await page.evaluate(() => window.supportFixture.finish());
  await expect(page.getByText('Scripted response for a local test.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect your AI' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your question' })).toHaveCount(0);
});

test('Stop aborts a busy response even when the remaining allowance ends', async ({ page }) => {
  await fixture(page);
  await change(page, 'anonymous');
  await startAnswer(page);
  await change(page, 'exhausted');
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.supportFixture.counts.stopped)).toBe(1);
  await expect(page.getByText('Response stopped.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect your AI' })).toBeVisible();
});

test('invalid site key preflight is honest and a connected session still offers a composer', async ({ page }) => {
  await fixture(page, 'not-a-site-key');
  await change(page, 'unavailable');
  await expect(page.getByText('This site’s public TensorPass site-key setting is invalid.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect your AI' })).toBeVisible();
  await change(page, 'connected');
  await expect(page.getByText('Answering with Test account')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeEnabled();
});

test('the assistant runs a real MCP tool call and exposes the retrieved article and official source', async ({ page }) => {
  await fixture(page);
  await change(page, 'retrieval');
  await page.getByRole('textbox', { name: 'Your question' }).fill('Why is the chat composer missing?');
  const toolCall = page.waitForResponse((response) => response.url().endsWith('/api/mcp')
    && response.request().postDataJSON()?.method === 'tools/call');
  await page.getByRole('button', { name: 'Send' }).click();
  expect((await toolCall).status()).toBe(200);
  await expect(page.getByText('Scripted response grounded in the article returned by the local MCP tool.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Troubleshoot a missing chat composer' }))
    .toHaveAttribute('href', '/help/missing-chat-composer');
  await expect(page.getByRole('link', { name: /README correction/ }))
    .toHaveAttribute('href', 'https://github.com/tensorpass/aiconnect/pull/1051');
});

test('the observed wallet answer renders Markdown during streaming and keeps tool evidence', async ({ page }, testInfo) => {
  await fixture(page);
  await change(page, 'markdown');
  await page.getByRole('textbox', { name: 'Your question' }).fill('Look up wallet_updated and cite the official source.');
  const toolCall = page.waitForResponse((response) => response.url().endsWith('/api/mcp')
    && response.request().postDataJSON()?.method === 'tools/call');
  await page.getByRole('button', { name: 'Send' }).click();
  const toolResponse = await toolCall;
  expect(toolResponse.status()).toBe(200);
  expect(toolResponse.request().postDataJSON()?.params.name).toBe('lookup_error_code');

  const answer = page.locator('.chat-answer .aic-answer');
  await expect(answer.locator('.aic-answer-heading')).toHaveText('What the code means');
  await expect(answer.locator('code')).toHaveText('wallet_updated');
  await expect(answer).toHaveAttribute('translate', 'no');
  await expect(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible();
  await page.evaluate(() => window.supportFixture.finish());

  await expect(answer.locator('strong')).toHaveText('First troubleshooting step:');
  await expect(answer.locator('ol > li')).toHaveCount(3);
  await expect(answer.locator('ul > li')).toHaveCount(2);
  await expect(answer.locator('ol')).toHaveCSS('list-style-type', 'decimal');
  await expect(answer.locator('ul')).toHaveCSS('list-style-type', 'disc');
  await expect(answer).not.toHaveAttribute('translate', 'no');
  const sourceUrl = 'https://tensorpass.app/docs/protocol/wallet-provider';
  await expect(answer.getByRole('link', { name: 'Wallet protocol' })).toHaveAttribute('href', sourceUrl);
  await expect(page.locator('.chat-source')).toHaveAttribute('href', sourceUrl);
  await page.getByText('Tool activity', { exact: true }).click();
  await expect(page.getByText('Look up error code · Returned a result')).toBeVisible();
  await expect(page.getByText('Free answers remaining: 2')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeEnabled();

  if (process.env.SUPPORTCONNECT_MARKDOWN_CAPTURE === '1') {
    await page.screenshot({ path: testInfo.outputPath('assistant-markdown-desktop.png'), fullPage: true });
  }
  await page.setViewportSize({ width: 320, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  if (process.env.SUPPORTCONNECT_MARKDOWN_CAPTURE === '1') {
    await page.screenshot({ path: testInfo.outputPath('assistant-markdown-mobile.png'), fullPage: true });
  }
});

test('assistant Markdown cannot enable unapproved links, script URLs or raw HTML', async ({ page }) => {
  await fixture(page);
  await change(page, 'unsafeMarkdown');
  await page.getByRole('textbox', { name: 'Your question' }).fill('Check which source links are available.');
  const dialogs: string[] = [];
  page.on('dialog', async (dialog) => { dialogs.push(dialog.message()); await dialog.dismiss(); });
  await page.getByRole('button', { name: 'Send' }).click();
  const answer = page.locator('.chat-answer');
  await expect(answer).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeEnabled();
  await expect(answer.getByRole('link', { name: 'approved', exact: true })).toHaveAttribute('href', 'https://tensorpass.app/docs');
  await expect(answer.locator('img, script, [onerror], a[href*="example.invalid"], a[href^="javascript:"]')).toHaveCount(0);
  expect(dialogs).toEqual([]);
});

test('a named provider error is visible and the composer can accept a later question', async ({ page }) => {
  await fixture(page);
  await change(page, 'failure');
  await page.getByRole('textbox', { name: 'Your question' }).fill('How do I check a provider error?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('alert')).toContainText('provider_unreachable');
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeEnabled();
});
