import { mkdir } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home search, article, navigation and not-found', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('AI Connect help centre');
  await page.getByRole('searchbox', { name: 'Search the knowledge base' }).fill('missing composer');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page).toHaveURL(/\/help\?q=/);
  await page.getByRole('link', { name: /Troubleshoot a missing chat composer/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Troubleshoot a missing chat composer');
  await expect(page.getByRole('link', { name: /Quickstart reproduction/ })).toBeVisible();
  await page.goto('/help?q=zzzxxy');
  await expect(page.getByRole('heading', { name: 'No matching articles' })).toBeVisible();
  await page.goto('/help/no-such-article');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('diagnostic handoff, form validation, preview, clipboard and Markdown download', async ({ page, context }) => {
  await page.goto('/troubleshoot');
  await page.getByRole('button', { name: /The chat composer is missing/ }).click();
  await page.getByRole('button', { name: /true, but the composer is absent/ }).click();
  await expect(page.getByRole('heading', { name: /Inspect the early return/ })).toBeVisible();
  await page.getByRole('button', { name: 'No, still unresolved' }).click();
  await page.getByRole('region', { name: 'The chat composer is missing' }).getByRole('link', { name: 'Prepare a report' }).click();
  await expect(page.getByLabel('Affected component')).toHaveValue('React chat composer');
  await page.getByRole('button', { name: 'Generate preview' }).click();
  await expect(page.getByLabel('Browser and operating system')).toBeFocused();
  await page.getByLabel('Browser and operating system').fill('Edge 159 on Windows 11');
  await page.getByLabel('Frequency').selectOption('Every time');
  await page.getByLabel('Severity').selectOption('Blocked');
  await page.getByLabel('Steps to reproduce').fill('Open a demo\nCheck the composer');
  await page.getByLabel('Expected behaviour').fill('Composer visible');
  await page.getByLabel('Actual behaviour').fill('Composer unavailable');
  await page.getByRole('button', { name: 'Generate preview' }).click();
  await expect(page.getByRole('region', { name: 'Markdown preview' })).toContainText('## Steps to reproduce');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect(page.getByText('Markdown copied.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Composer unavailable');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download Markdown' }).click();
  const exported = await downloaded;
  expect(exported.suggestedFilename()).toBe('supportconnect-report.md');
  expect(await readFile(await exported.path(), 'utf8')).toContain('Composer unavailable');
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByLabel('Issue title')).toHaveValue('');
});

test('error explorer filters results and supplies the selected code to the report', async ({ page }) => {
  await page.goto('/errors');
  await page.getByLabel('Search error codes').fill('wallet_locked');
  await expect(page.getByRole('status')).toHaveText('1 matching code');
  await page.getByLabel('Failure category').selectOption('Provider');
  await expect(page.getByRole('heading', { name: 'No matching error codes' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByLabel('Search error codes').fill('wallet_locked');
  await page.getByRole('link', { name: 'Use in report' }).click();
  await expect(page.getByLabel('Error code')).toHaveValue('wallet_locked');
});

test('production assistant honestly handles missing configuration and mounts the SDK connection picker', async ({ page }) => {
  await page.goto('/assistant');
  await expect(page.getByText('This site has no public TensorPass site key configured.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect your AI' })).toBeVisible();
  await expect(page.getByLabel('Your question')).toHaveCount(0);
  await page.getByRole('button', { name: 'Connect your AI' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('OpenRouter');
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`core routes fit the ${width}px viewport and navigation is available`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/help', '/help/missing-chat-composer', '/assistant', '/troubleshoot', '/errors', '/report', '/about']) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(width);
    }
    await page.goto('/');
    if (width <= 850) await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Troubleshoot' }).click();
    await expect(page).toHaveURL(/troubleshoot/);
  });
}

test('keyboard skip link, dark mode and automated accessibility checks', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await page.setViewportSize({ width: 375, height: 812 });
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.click();
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Knowledge base' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const dark = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(dark.violations).toEqual([]);
  for (const route of ['/', '/help', '/assistant', '/troubleshoot', '/errors', '/report']) {
    await page.goto(route);
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(audit.violations, route).toEqual([]);
  }
});

test('capture portfolio screenshots', async ({ page }) => {
  test.skip(process.env.SUPPORTCONNECT_CAPTURE !== '1', 'Capture is opt-in.');
  await mkdir('docs/screenshots', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.screenshot({ path: 'docs/screenshots/home-desktop.png', fullPage: true, animations: 'disabled' });
  await page.goto('/help/missing-chat-composer');
  await page.screenshot({ path: 'docs/screenshots/article-desktop.png', fullPage: true, animations: 'disabled' });
  await page.goto('/assistant');
  await expect(page.getByRole('button', { name: 'Connect your AI' })).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/assistant-desktop.png', fullPage: true, animations: 'disabled' });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.screenshot({ path: 'docs/screenshots/home-mobile.png', fullPage: true, animations: 'disabled' });
});
