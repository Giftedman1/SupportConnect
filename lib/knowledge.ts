import { z } from 'zod';

const base = 'https://tensorpass.app';
export const sources = {
  overview: { name: 'AI Connect introduction', url: base + '/docs' },
  help: { name: 'TensorPass help centre', url: base + '/help' },
  providers: { name: 'Supported providers', url: base + '/docs/providers' },
  accounts: { name: 'Web accounts', url: base + '/docs/providers/web-accounts' },
  wallet: { name: 'Wallet protocol', url: base + '/docs/protocol/wallet-provider' },
  downloads: { name: 'Official wallet downloads', url: base + '/download' },
  keys: { name: 'Site key setup', url: base + '/docs/quickstart/site-key' },
  react: { name: 'React quickstart', url: base + '/docs/quickstart/react' },
  nextjs: { name: 'Next.js quickstart', url: base + '/docs/quickstart/nextjs' },
  mcp: { name: 'MCP tools guide', url: base + '/docs/guides/mcp-tools' },
  client: { name: 'Client reference', url: base + '/docs/reference/core/client' },
  security: { name: 'AI Connect security model', url: base + '/docs/security' },
  readme: { name: 'AI Connect SDK reference', url: 'https://github.com/tensorpass/aiconnect' },
  issue: { name: 'Quickstart reproduction · issue #2030', url: 'https://github.com/tensorpass/aiconnect/issues/2030' },
  fix: { name: 'README correction · PR #1051', url: 'https://github.com/tensorpass/aiconnect/pull/1051' },
  contributing: { name: 'AI Connect contribution guide', url: 'https://github.com/tensorpass/aiconnect/blob/main/CONTRIBUTING.md' },
  toolFailure: { name: 'SDK tool failure definition', url: 'https://github.com/tensorpass/aiconnect/blob/79b2bab8c31c2f4a7d7b1407c6831016c322077f/packages/core/src/toolLoop.ts#L220' },
} as const;

export const categories = [
  { id: 'start', name: 'Getting started', description: 'Learn how AI Connect fits into a website and try your first session.' },
  { id: 'wallet', name: 'AI accounts & Wallet', description: 'Find, connect and manage the account that answers.' },
  { id: 'developers', name: 'Developer integration', description: 'Set up React, Next.js and same-origin MCP tools.' },
  { id: 'troubleshooting', name: 'Errors & troubleshooting', description: 'Diagnose connection, composer and provider issues.' },
  { id: 'privacy', name: 'Privacy & security', description: 'Understand what your browser, provider and site can see.' },
  { id: 'usage', name: 'Plans & usage', description: 'Understand free answers, account limits and usage.' },
] as const;

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sourceIds = Object.keys(sources) as [keyof typeof sources, ...(keyof typeof sources)[]];
export const articleSchema = z.strictObject({
  slug: z.string().regex(slugPattern),
  title: z.string().min(8).max(90),
  category: z.enum(['start', 'wallet', 'developers', 'troubleshooting', 'privacy', 'usage']),
  summary: z.string().min(24).max(220),
  explanation: z.string().min(100).max(630),
  steps: z.array(z.string().min(20).max(245)).min(3).max(5),
  keywords: z.array(z.string().min(2)).min(2),
  related: z.array(z.string().regex(slugPattern)).min(1),
  refs: z.array(z.enum(sourceIds)).min(1),
  verified: z.iso.date(),
  version: z.string().min(1),
});

export type Article = z.infer<typeof articleSchema>;
export type Category = Article['category'];
type Draft = Omit<Article, 'verified' | 'version'>;
const articlesDraft: Draft[] = [
  {
    slug: 'understanding-ai-connect', title: 'Understand AI Connect', category: 'start',
    summary: 'Learn which part of the system connects the account, generates the response and retrieves site information.',
    explanation: 'AI Connect is the SDK a website integrates. AI Wallet can answer on the visitor’s chosen account after approval. A website can also expose tools through an MCP server, which the browser calls when the model requests site data. An account connection, a provider response and a successful tool request are separate events.',
    steps: ['Identify the answering path first. Look for a connected account or an offered anonymous session.', 'For a failed answer, note whether the interface reached a provider or stopped at the connection step.', 'For missing source material, confirm the site tool returned a relevant result before investigating model wording.'],
    keywords: ['architecture', 'sdk', 'inference', 'visitor', 'model'], related: ['connect-an-account', 'configure-mcp'], refs: ['overview', 'security'],
  },
  {
    slug: 'first-answer', title: 'Get your first answer', category: 'start',
    summary: 'Use a small first question to check that your current answering path is ready.',
    explanation: 'The answering options depend on the browser and the website configuration. On eligible sites an anonymous session may be offered. Otherwise use an available connection method and select the account you want to answer. A plain text question is a useful first test before attachments or site-specific tools.',
    steps: ['Open the assistant and wait for the initial connection check to settle.', 'If the composer is available, ask a simple question about public setup documentation.', 'If the site offers Connect, review the origin and account choice. Try the knowledge base if you prefer to stay offline from AI.'],
    keywords: ['onboarding', 'first question', 'start', 'available'], related: ['anonymous-free-answers', 'connect-an-account'], refs: ['help', 'accounts', 'overview'],
  },
  {
    slug: 'connect-an-account', title: 'Connect an AI account', category: 'wallet',
    summary: 'Distinguish connecting the wallet, signing in to a provider and approving this website.',
    explanation: 'Connecting a site is an origin-specific approval. Adding an account to the wallet does not automatically approve every site. A website can offer an OpenRouter web sign-in without an extension, and TensorPass web sign-in depends on site configuration. Account availability varies by provider and platform.',
    steps: ['Choose a connection method offered on the current site. An option marked Extension or App can require separate installation.', 'Finish the sign-in or approval in the provider or wallet window, then return to the originating tab.', 'If the popup closes unfinished, restart from the site’s Connect control and check for a browser popup restriction.'],
    keywords: ['sign in', 'login', 'authorise', 'popup', 'openrouter'], related: ['detect-ai-wallet', 'website-permissions'], refs: ['help', 'accounts', 'providers'],
  },
  {
    slug: 'detect-ai-wallet', title: 'Install and detect AI Wallet', category: 'wallet',
    summary: 'Check platform support, the browser profile and extension access when AI Wallet is missing.',
    explanation: 'Desktop browsers can use the supported AI Wallet extension. On phones, the documented path varies by device and browser, so use the official download selector. Extensions are scoped to a browser profile and may be disabled in private windows or on particular sites.',
    steps: ['Use the official download selector for the browser and operating system you are actually using.', 'Confirm the extension is enabled in that profile and permitted on the current site. Reload the affected tab once.', 'If the wallet appears but requests still wait, check origin approval and the selected account separately.'],
    keywords: ['extension', 'missing wallet', 'not detected', 'chrome', 'edge', 'firefox'], related: ['website-permissions', 'browser-compatibility', 'wallet-update'], refs: ['downloads', 'help', 'wallet'],
  },
  {
    slug: 'website-permissions', title: 'Approve or disconnect a website', category: 'wallet',
    summary: 'Inspect the exact origin a site is asking you to approve and revoke access when needed.',
    explanation: 'AI Wallet tracks permission by website origin. A deployment preview, a different subdomain and a local development origin can require separate approval. Revocation affects the chosen site; it does not remove the provider account from the wallet.',
    steps: ['Check the address in the approval window against the site you intended to use.', 'Select the intended account and approve only if you trust that origin and its published tool behaviour.', 'To stop a site using the wallet, open the site entry in the wallet and revoke its access.'],
    keywords: ['origin', 'approval', 'authorisation', 'site_not_connected', 'revoke'], related: ['connect-an-account', 'conversation-privacy'], refs: ['wallet', 'help', 'security'],
  },
  {
    slug: 'site-keys', title: 'Configure a TensorPass site key', category: 'developers',
    summary: 'Understand the public site identifier, build-time configuration and domain verification.',
    explanation: 'A site key is a public site identifier that enables TensorPass web features when configured and eligible. It is distinct from a private provider credential. In Next.js the documented public environment variable is read at build time. Domain validation and any connector or Explore effects should be reviewed before opening a public pilot.',
    steps: ['Have the site owner obtain the public key through the official site-key workflow.', 'Set NEXT_PUBLIC_TENSORPASS_SITE_KEY when building a Next.js deployment. Rebuild after changing the value.', 'Follow TensorPass’s domain verification instructions where required. Test on the origin that will use the key.'],
    keywords: ['next_public_tensorpass_site_key', 'verification', 'environment', 'tpk', 'configuration'], related: ['nextjs-integration', 'anonymous-free-answers'], refs: ['keys', 'nextjs'],
  },
  {
    slug: 'anonymous-free-answers', title: 'Understand anonymous free answers', category: 'usage',
    summary: 'Find out why a visitor can ask without connecting and what happens when the allowance ends.',
    explanation: 'A correctly configured site can offer anonymous answers when TensorPass makes that path available. The SDK can expose an answering session before the remaining count is known. After the allowance ends, a new question may need a connected account while a response already in progress can still have controls.',
    steps: ['Check the site’s public key configuration and wait for the connection state to settle.', 'Use answering capability to decide whether a new question can be sent. Treat an unknown count separately from zero.', 'When the SDK reports exhaustion, offer the SDK’s connection flow and preserve the current conversation where possible.'],
    keywords: ['anonymous', 'quota', 'free_used', 'noWallet', 'answering'], related: ['missing-chat-composer', 'site-keys', 'account-limits'], refs: ['readme', 'keys', 'security', 'fix'],
  },
  {
    slug: 'account-limits', title: 'Diagnose account and site limits', category: 'usage',
    summary: 'Tell an account quota, a site usage limit and free-answer exhaustion apart.',
    explanation: 'A rate-limit status may have different meanings across providers and answering paths. Account limits apply to the selected account or its policy. A wallet site limit applies to the current origin. Free-answer exhaustion is separate from both. Read the SDK’s named code and the provider’s own status or usage page.',
    steps: ['Identify the answering path and capture the named failure code, if one is shown.', 'For account_limit check the selected provider’s quota or workspace policy. For site_daily_limit check the wallet’s origin settings.', 'For anonymous exhaustion, use an offered connection method or continue with the knowledge base. Avoid rapid retries.'],
    keywords: ['429', 'rate limit', 'account_limit', 'site_daily_limit', 'quota', 'credit'], related: ['anonymous-free-answers', 'provider-errors'], refs: ['wallet', 'help', 'providers'],
  },
  {
    slug: 'browser-compatibility', title: 'Check browser and device support', category: 'troubleshooting',
    summary: 'Record browser and platform before comparing desktop extensions, mobile paths and web sign-in.',
    explanation: 'A working desktop extension setup does not establish that the same path is available on a phone. For a reproduction, use the platform-specific official instructions and identify browser version, window mode and extension status. Retest after switching only one meaningful variable.',
    steps: ['Record the device OS, exact browser/version and whether the window is private or managed.', 'Compare the site’s offered options with the official downloads for that platform.', 'If the issue changes across browsers, describe the exact setup in each run rather than guessing at a browser defect.'],
    keywords: ['mobile', 'ios', 'safari', 'android', 'browser support'], related: ['detect-ai-wallet', 'engineering-escalation'], refs: ['downloads', 'help', 'overview'],
  },
  {
    slug: 'react-integration', title: 'Integrate AI Connect with React', category: 'developers',
    summary: 'Mount a stable SDK client and choose a module or a hook for your chat.',
    explanation: 'Use the core and React packages together. Put the provider above any module or component that reads the hook. A custom composer needs to distinguish account connection, answering capability and an in-progress response. The official interface modules already supply common connection and conversation controls.',
    steps: ['Install compatible versions of core and React, and create a stable client instance rather than recreating it on every render.', 'Import the official module styles if you use a module or picker, then wrap the chat in AiConnectProvider.', 'For custom chat, test free availability, no session, quota exhaustion and Stop separately.'],
    keywords: ['react', 'vite', 'AiConnectProvider', 'useAiChat', 'hook'], related: ['nextjs-integration', 'connection-states', 'missing-chat-composer'], refs: ['react', 'readme', 'fix'],
  },
  {
    slug: 'nextjs-integration', title: 'Set up AI Connect in Next.js', category: 'developers',
    summary: 'Place the SDK UI in a client boundary and host the MCP route on the same origin.',
    explanation: 'Keep route pages and article data on the server where suitable. Create the AI Connect client inside a client component and provide it to the chat. For web sign-in, configure a dedicated return route using the documented callback helper. Only publish the public domain identifier through a NEXT_PUBLIC variable.',
    steps: ['Use a client component for the provider and initialize the SDK once per mounted workspace.', 'Add the documented sign-in return route and use the same path for the SDK configuration.', 'Run a production build and verify the assistant and same-origin MCP endpoint before enabling live account testing.'],
    keywords: ['next.js', 'nextjs', 'app router', 'callback', 'ssr'], related: ['react-integration', 'site-keys', 'configure-mcp'], refs: ['nextjs', 'mcp'],
  },
  {
    slug: 'configure-mcp', title: 'Configure and verify an MCP endpoint', category: 'developers',
    summary: 'Verify tool discovery and a bounded read-only call over Streamable HTTP.',
    explanation: 'The assistant can call your MCP endpoint from the browser. A stateless endpoint can accept protocol POSTs while declining the optional GET stream with 405. A successful browser GET is therefore a poor health check. Verify initialization and tools/list with an MCP client, then run a predictable read-only call.',
    steps: ['Use a same-origin route and confirm that the expected POST endpoint is reachable.', 'Use an MCP client to initialize, list the tools and call a known valid tool. Record the method and status for failures.', 'Validate tool arguments on the server and return only bounded, public results with source links.'],
    keywords: ['mcp', 'mcp endpoint', '405', 'tools/list', 'site_tools_failed', 'streamable http'], related: ['nextjs-integration', 'engineering-escalation'], refs: ['mcp', 'toolFailure'],
  },
  {
    slug: 'connection-states', title: 'Read connection and answering states', category: 'troubleshooting',
    summary: 'Use connected, answering and busy for different parts of the interface.',
    explanation: 'A connected state represents a signed-in path that can answer on an account. The React hook can expose answering capability for a free session even while connected is false. Busy tracks an active request and can remain true after eligibility for the next request ends.',
    steps: ['Log only the state name, boolean flags and a non-sensitive quota count while investigating.', 'Render a new-question action according to answering and avoid sending a second request while busy.', 'Keep the current turn and Stop visible while busy, even if the next request would need an account.'],
    keywords: ['connected', 'answering', 'busy', 'useAiChat', 'state', 'stop'], related: ['missing-chat-composer', 'anonymous-free-answers'], refs: ['client', 'readme', 'fix'],
  },
  {
    slug: 'missing-chat-composer', title: 'Troubleshoot a missing chat composer', category: 'troubleshooting',
    summary: 'Check for an account-only render condition before blaming the site key, provider or MCP service.',
    explanation: 'Issue #2030 documented a React quickstart example that hid the form when connected was false, even though the SDK could answer on an anonymous session. A visible connect prompt alone does not prove the SDK has no answering path. The corrected README uses the hook’s answering and busy values.',
    steps: ['Capture connected, answering and busy from the same render in an isolated test.', 'If answering is true and the form is hidden, inspect the component’s early return and the condition around the form.', 'Verify connected controls, anonymous sessions, cancellation and the switch to Connect after exhaustion.'],
    keywords: ['missing composer', 'hidden input', '2030', '1051', 'answering', 'quickstart'], related: ['connection-states', 'react-integration', 'anonymous-free-answers'], refs: ['issue', 'fix', 'react'],
  },
  {
    slug: 'provider-errors', title: 'Investigate provider errors', category: 'troubleshooting',
    summary: 'Distinguish a provider outage, an unreachable provider and account-specific restrictions.',
    explanation: 'A named SDK failure is more useful than an HTTP status by itself. A provider outage can affect many requests, while connection loss can affect a single browser or network. Invalid credentials, billing restrictions and provider refusals need different actions. Avoid exposing credentials when capturing the failure.',
    steps: ['Check the exact error code and the provider’s own service status for the affected account.', 'Try one harmless, short request after connectivity is restored. Compare with the provider’s own app when authorised.', 'If the problem persists, capture the time, model, selected answering path and redacted error details.'],
    keywords: ['provider_down', 'provider_unreachable', 'account_key_invalid', '502', '5xx'], related: ['account-limits', 'engineering-escalation'], refs: ['wallet', 'providers', 'help'],
  },
  {
    slug: 'wallet-update', title: 'Reconnect after a wallet update', category: 'wallet',
    summary: 'Resolve a stale extension connection while preserving any useful reproduction details.',
    explanation: 'A browser extension update can leave content scripts in already-open tabs detached from their background process. AI Connect can report wallet_updated for that condition. Reloading the affected page can let the browser attach the current extension script.',
    steps: ['Save any non-sensitive draft text before reloading the affected page once.', 'Return to the same origin and check the wallet is enabled and the site’s approval is still present.', 'If fresh tabs also fail, capture the browser and wallet versions and the exact code.'],
    keywords: ['wallet_updated', '410', 'reload', 'extension update'], related: ['detect-ai-wallet', 'website-permissions'], refs: ['wallet', 'help'],
  },
  {
    slug: 'conversation-privacy', title: 'Know where conversation data goes', category: 'privacy',
    summary: 'Understand what providers, the host page, the SDK and MCP tools may receive.',
    explanation: 'The page displays questions, responses and tool results. A connected provider can process conversation content. Anonymous answers are sent through TensorPass and a provider whose data practices may differ. SDK conversation continuity can use storage in the browser tab. The MCP server receives the arguments of its calls.',
    steps: ['Use public or synthetic examples and avoid customer identifiers, private logs and confidential text.', 'Review the selected answering path and the vendor’s privacy terms before submitting any sensitive material.', 'Clear or reset the session when leaving a shared device, and remove confidential fields from any export.'],
    keywords: ['privacy', 'sessionStorage', 'training', 'transcripts', 'logs'], related: ['credential-safety', 'website-permissions'], refs: ['security', 'accounts'],
  },
  {
    slug: 'credential-safety', title: 'Handle credentials safely', category: 'privacy',
    summary: 'Keep provider keys, recovery words and sign-in tokens out of prompts and support reports.',
    explanation: 'Provider credentials belong in the provider or approved connection flow. The wallet protocol returns status and answer data to the site without an API-key retrieval method. A public site key identifies a website. It does not replace account credentials, and private provider secrets must never enter its public environment configuration.',
    steps: ['Remove tokens, recovery words, private URLs and authorisation headers before taking a screenshot or sharing logs.', 'If a private provider key was exposed, revoke it through that provider and verify the replacement locally.', 'Keep support evidence limited to the error code, redacted reproduction steps, versions and safe output.'],
    keywords: ['secrets', 'api key', 'tokens', 'vault', 'redact'], related: ['conversation-privacy', 'engineering-escalation'], refs: ['security', 'wallet', 'keys'],
  },
  {
    slug: 'engineering-escalation', title: 'Prepare an engineering escalation', category: 'troubleshooting',
    summary: 'Turn a symptom into a reproducible report with expected behaviour, actual output and environment details.',
    explanation: 'A useful escalation narrows the failing layer and lets someone repeat the observation. Include the smallest reliable reproduction, the version tested, the expected behaviour with its source and the actual result. Separate observed behaviour from suspected causes and note what remains untested.',
    steps: ['Record the browser, OS, SDK version or commit, and whether the session was real or scripted.', 'Write numbered reproduction steps, expected and actual behaviour, frequency and the first failure seen.', 'Redact sensitive values, check existing issue threads, and review the exported report before sharing it yourself.'],
    keywords: ['support report', 'escalation', 'bug', 'repro', 'qa', 'github'], related: ['credential-safety', 'provider-errors', 'configure-mcp'], refs: ['contributing', 'issue'],
  },
];

export function validateArticles(input: unknown): Article[] {
  const list = z.array(articleSchema).parse(input);
  const slugs = new Set(list.map(({ slug }) => slug));
  if (slugs.size !== list.length) throw new Error('Duplicate article slug');
  for (const article of list) {
    if (article.related.some((slug) => slug === article.slug || !slugs.has(slug))) {
      throw new Error(`Invalid related article for ${article.slug}`);
    }
  }
  return list;
}

export const articles = validateArticles(articlesDraft.map((article) => ({
  ...article, verified: '2026-12-29', version: 'AI Connect SDK 0.1.30',
})));

export const categoryName = (id: Category) => categories.find((item) => item.id === id)?.name ?? id;
export const getArticle = (slug: string) => articles.find((item) => item.slug === slug);

export function searchArticles(query = '', category?: Category, limit = articles.length) {
  const phrase = query.trim().toLowerCase().slice(0, 160);
  const tokens = [...new Set(phrase.split(/[^\p{L}\p{N}_]+/u).filter(Boolean))];
  return articles.filter((item) => !category || item.category === category).map((item) => {
    const title = item.title.toLowerCase();
    const index = `${item.summary} ${item.explanation} ${categoryName(item.category)} ${item.keywords.join(' ')}`.toLowerCase();
    const score = tokens.reduce((total, token) => total + (title.includes(token) ? 6 : index.includes(token) ? 2 : 0), 0);
    return { item, score: score + (phrase && title.includes(phrase) ? 8 : 0) };
  }).filter(({ score }) => !tokens.length || score > 0)
    .sort((a, b) => b.score - a.score).slice(0, Math.max(0, limit)).map(({ item }) => item);
}
