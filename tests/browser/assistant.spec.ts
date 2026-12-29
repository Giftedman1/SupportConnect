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
  await page.route('**/__assistant-fixture.js', (route) => route.fulfill({ contentType: 'text/javascript', body: script }));
  await page.route('**/__assistant-fixture?*', (route) => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><html lang="en"><title>Controlled assistant fixture</title><div id="root"></div><script type="module" src="/__assistant-fixture.js"></script></html>',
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

test('a named provider error is visible and the composer can accept a later question', async ({ page }) => {
  await fixture(page);
  await change(page, 'failure');
  await page.getByRole('textbox', { name: 'Your question' }).fill('How do I check a provider error?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('alert')).toContainText('provider_unreachable');
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeEnabled();
});
