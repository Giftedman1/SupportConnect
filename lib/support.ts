import { z } from 'zod';
import { sources } from './knowledge.ts';

export const errorGroups = ['Wallet', 'Account', 'Provider', 'Site and tools', 'Free answers'] as const;
type ErrorEntry = {
  code: string; group: (typeof errorGroups)[number]; summary: string; cause: string;
  first: string; escalate: string; source: keyof typeof sources; http?: string;
};
export const errors: ErrorEntry[] = [
  { code: 'wallet_locked', group: 'Wallet', summary: 'The wallet needs to be unlocked.',
    cause: 'The unlock prompt was closed, or the wallet locked while the request was active.',
    first: 'Open the wallet, unlock it and return to the same tab before retrying once.',
    escalate: 'A fresh tab still reports a locked wallet after successful unlock.', http: '403', source: 'wallet' },
  { code: 'wallet_updated', group: 'Wallet', summary: 'The wallet changed after this page opened.',
    cause: 'A browser update or reload detached the extension from a tab that was already open.',
    first: 'Save non-sensitive draft text and reload the affected tab.',
    escalate: 'A fresh page in the same profile still reports the update or cannot find the wallet.', http: '410', source: 'wallet' },
  { code: 'site_not_connected', group: 'Wallet', summary: 'The wallet has no approval for this origin.',
    cause: 'The website was never approved, permission was revoked, or the address changed.',
    first: 'Open the connection flow on the exact origin and review the wallet’s approval prompt.',
    escalate: 'The wallet shows approval for this origin but a fresh attempt still returns the code.', http: '401', source: 'wallet' },
  { code: 'account_signed_out', group: 'Account', summary: 'The current account sign-in was rejected.',
    cause: 'The provider session or plan token expired or is no longer accepted.',
    first: 'Reconnect the selected account through the official wallet or web sign-in flow.',
    escalate: 'A completed fresh sign-in still fails. Include the provider name and time, without tokens.', http: '401 or 403, depending on path', source: 'wallet' },
  { code: 'account_limit', group: 'Account', summary: 'The selected account has reached a provider limit.',
    cause: 'The provider may enforce account, workspace, budget or concurrency limits.',
    first: 'Inspect that account’s provider usage or workspace controls and wait for the applicable reset.',
    escalate: 'The provider’s own usage view indicates capacity, but a small request still fails.', http: '429; OpenRouter may use 402 or 403', source: 'wallet' },
  { code: 'account_key_invalid', group: 'Account', summary: 'The provider rejected the account’s API key.',
    cause: 'The key may have been revoked, replaced, or configured for the wrong provider.',
    first: 'Check the credential in the provider console and update it through the official account flow.',
    escalate: 'The provider confirms the replacement is active, but a fresh connection still fails.', source: 'wallet' },
  { code: 'provider_down', group: 'Provider', summary: 'The provider could not serve the request.',
    cause: 'A provider-side incident or an early timeout can prevent an answer.',
    first: 'Check the provider status page, then retry a short question once service has recovered.',
    escalate: 'The provider is healthy and several ordinary requests still fail with the same code.', http: '5xx', source: 'wallet' },
  { code: 'provider_unreachable', group: 'Provider', summary: 'The response path could not reach or receive from the provider.',
    cause: 'Connectivity, an interrupted stream or a failed account renewal can cause this code.',
    first: 'Check connectivity and provider status, then retry once with a small request.',
    escalate: 'The same code persists on a stable network. Include the approximate timestamp and answering path.', http: '502', source: 'wallet' },
  { code: 'site_daily_limit', group: 'Site and tools', summary: 'The wallet’s daily allowance for this website was reached.',
    cause: 'The origin’s remaining token allowance cannot cover the request.',
    first: 'Check the origin’s allowance in the wallet and wait for its reset.',
    escalate: 'The limit recurs despite the wallet showing an adequate allowance for the same origin.', http: '429', source: 'wallet' },
  { code: 'site_tools_failed', group: 'Site and tools', summary: 'The SDK could not obtain the site’s tool definitions.',
    cause: 'MCP discovery may have failed before the model could use site information.',
    first: 'Verify initialization and tools/list over POST with a protocol client on the same origin.',
    escalate: 'Include the endpoint path, request method, status and a redacted discovery result.', http: '502 in the SDK tool loop', source: 'toolFailure' },
  { code: 'free_used', group: 'Free answers', summary: 'The site’s anonymous answering allowance has ended.',
    cause: 'The eligible anonymous answers for the current site have been used.',
    first: 'Use the connection option offered by the site, or continue with its knowledge articles.',
    escalate: 'Record the SDK state if the UI continues offering a new free question after exhaustion.', source: 'readme' },
];

export function lookupError(code: string) {
  return errors.find((item) => item.code === code.trim().toLowerCase());
}

export function searchErrors(query: string, group: string) {
  const terms = query.trim().toLowerCase().slice(0, 120).split(/\s+/).filter(Boolean);
  return errors.filter((entry) => (!group || entry.group === group) && terms.every((term) =>
    `${entry.code} ${entry.group} ${entry.summary} ${entry.cause} ${entry.http ?? ''}`.toLowerCase().includes(term)));
}

type Recommendation = { action: string; why: string; article: string };
type Option = { label: string; next: string };
type Step = { question: string; options: Option[] };
type Guide = { id: string; title: string; summary: string; component: string; steps: Record<string, Step>; outcomes: Record<string, Recommendation> };
const choice = (label: string, next: string) => ({ label, next });
const recommend = (action: string, why: string, article: string) => ({ action, why, article });

export const guides: Guide[] = [
  { id: 'wallet-detection', title: 'AI Wallet is not detected', summary: 'Check browser, platform and wallet access.', component: 'AI Wallet',
    steps: {
      start: { question: 'Which platform are you on?', options: [choice('Desktop browser', 'desktop'), choice('Phone or tablet', 'mobile')] },
      desktop: { question: 'Is the wallet extension enabled in this browser profile?', options: [choice('Yes, and this site is allowed', 'reload'), choice('No or I’m unsure', 'install')] },
      mobile: { question: 'Did you install using the official path for this browser?', options: [choice('Yes', 'approval'), choice('No or I’m unsure', 'install')] },
    },
    outcomes: {
      install: recommend('Check the official download and browser settings.', 'Installation and profile-level permissions must be in place before the page can detect the wallet.', 'detect-ai-wallet'),
      reload: recommend('Reload the tab once, then compare with a fresh tab.', 'Tabs open during an extension update can retain a stale connection.', 'wallet-update'),
      approval: recommend('Confirm the address and check whether the site asks for approval.', 'Wallet availability and origin approval are separate steps.', 'website-permissions'),
    },
  },
  { id: 'account-connection', title: 'An account cannot connect', summary: 'Identify where a sign-in or approval stops.', component: 'AI Wallet / web sign-in',
    steps: {
      start: { question: 'Which connection path did you choose?', options: [choice('AI Wallet extension or app', 'wallet'), choice('Web sign-in in a popup', 'web')] },
      wallet: { question: 'What happened in the wallet?', options: [choice('The unlock or approval step did not finish', 'approval'), choice('The account itself was rejected', 'signin')] },
      web: { question: 'Did the sign-in window return to this site?', options: [choice('No, or it never opened', 'popup'), choice('Yes, but the site did not connect', 'callback')] },
    },
    outcomes: {
      approval: recommend('Unlock the wallet and review the site’s origin approval.', 'The wallet cannot act on a site merely because an account exists in it.', 'website-permissions'),
      signin: recommend('Check the selected provider account and reconnect it if necessary.', 'A provider session can expire independently of the site’s approval.', 'connect-an-account'),
      popup: recommend('Check popup restrictions and start once from the same tab.', 'The original page must complete the documented sign-in flow.', 'connect-an-account'),
      callback: recommend('Verify the configured callback route and deploy origin.', 'A sign-in return reaching a different or missing route prevents completion.', 'nextjs-integration'),
    },
  },
  { id: 'no-response', title: 'Chat cannot generate a response', summary: 'Determine whether the request started and where it stopped.', component: 'AI Connect chat',
    steps: {
      start: { question: 'Could you submit the question?', options: [choice('Yes, and an answer began or an error appeared', 'response'), choice('No, there was no usable composer', 'connection')] },
      response: { question: 'Was a named error code shown?', options: [choice('Yes', 'provider'), choice('No, it stayed busy', 'stalled')] },
      connection: { question: 'Was a free or connected answering session available?', options: [choice('The SDK says answering is true', 'composer'), choice('No, or it’s unclear', 'first')] },
    },
    outcomes: {
      provider: recommend('Look up the exact code and check the provider’s status.', 'A named error can distinguish provider failure from an account or site limit.', 'provider-errors'),
      stalled: recommend('Stop the pending request, then try one small public question.', 'A one-step question isolates the provider path from slower tool-dependent flows.', 'first-answer'),
      composer: recommend('Inspect the condition that renders the chat input.', 'Connection and answering capability can differ in an anonymous session.', 'missing-chat-composer'),
      first: recommend('Verify the connection or free-answer path before retrying.', 'New questions require an available answering session.', 'first-answer'),
    },
  },
  { id: 'provider-error', title: 'An AI provider reports an error', summary: 'Separate service faults from account restrictions.', component: 'AI provider',
    steps: {
      start: { question: 'Which kind of failure is reported?', options: [choice('Account limit, quota or credit', 'limit'), choice('Account sign-in or credential error', 'account'), choice('Unavailable or unreachable provider', 'network')] },
      network: { question: 'Does the provider report an incident?', options: [choice('Yes', 'outage'), choice('No or unknown', 'connectivity')] },
    },
    outcomes: {
      limit: recommend('Check the account quota and the exact named SDK code.', 'Account and site limits can share an HTTP status but have different remedies.', 'account-limits'),
      account: recommend('Use the provider’s official reconnect flow.', 'An expired sign-in or invalid key must be corrected for the selected account.', 'connect-an-account'),
      outage: recommend('Wait until the provider reports recovery before retrying.', 'A provider incident is outside the local website’s control.', 'provider-errors'),
      connectivity: recommend('Confirm connectivity, retry once and capture the timestamp.', 'A dropped stream or failed renewal can occur without a public service incident.', 'provider-errors'),
    },
  },
  { id: 'missing-composer', title: 'The chat composer is missing', summary: 'Check anonymous eligibility and the component’s render condition.', component: 'React chat composer',
    steps: {
      start: { question: 'What does the SDK report for answering?', options: [choice('true, but the composer is absent', 'render'), choice('false or unknown', 'availability')] },
      availability: { question: 'Is a response still in progress?', options: [choice('Yes, the hook reports busy', 'running'), choice('No, or the site is waiting for a connection', 'eligibility')] },
    },
    outcomes: {
      render: recommend('Inspect the early return or form condition in the chat component.', 'An account-only condition hides the form for eligible anonymous visitors.', 'missing-chat-composer'),
      running: recommend('Keep the active response and Stop visible until it finishes.', 'Answering can become false even while the current request remains busy.', 'connection-states'),
      eligibility: recommend('Verify the site key or connect an available account.', 'A new question needs a session. An exhausted or unavailable free path offers connection instead.', 'anonymous-free-answers'),
    },
  },
  { id: 'mcp-endpoint', title: 'The MCP endpoint is not responding', summary: 'Verify protocol requests and distinguish a normal GET response.', component: 'MCP endpoint',
    steps: {
      start: { question: 'Which request failed?', options: [choice('Opening the URL in a browser returned 405', 'get'), choice('An MCP client’s POST failed', 'post')] },
      post: { question: 'Did tools/list return the expected tools?', options: [choice('No, initialization or listing failed', 'discover'), choice('Yes, but the tool call failed', 'call')] },
    },
    outcomes: {
      get: recommend('Test initialization and tools/list using a protocol client.', 'A stateless endpoint can correctly decline the optional GET stream.', 'configure-mcp'),
      discover: recommend('Check the exact same-origin route, Accept headers and server status.', 'The browser must discover tools before the model can request them.', 'configure-mcp'),
      call: recommend('Repeat one read-only call with known valid arguments.', 'Comparing a valid call with the failing request narrows the problem to schema, routing or the result.', 'configure-mcp'),
    },
  },
];

export const getGuide = (id: string) => guides.find((guide) => guide.id === id);

export function followGuide(id: string, answers: string[]) {
  const guide = getGuide(id);
  if (!guide) return null;
  let node = 'start';
  for (const answer of answers) {
    const selected = guide.steps[node]?.options.find((option) => option.label === answer);
    if (!selected) return null;
    node = selected.next;
  }
  return { guide, step: guide.steps[node], recommendation: guide.outcomes[node] };
}

export const emptyReport = {
  title: '', component: '', environment: '', version: '', connection: '', errorCode: '', steps: '',
  expected: '', actual: '', frequency: '', severity: '', attempted: '', observations: '',
};
export type Report = typeof emptyReport;
const required = z.string().trim().min(1, 'This field is required.');
const short = z.string().trim().max(180);
const detail = z.string().trim().max(2400);
export const reportSchema = z.object({
  title: required.max(120), component: required.max(180), environment: required.max(180),
  version: short, connection: short, errorCode: short,
  steps: required.max(2400), expected: required.max(2400), actual: required.max(2400),
  frequency: z.enum(['Every time', 'Intermittent', 'Once', 'Unknown']),
  severity: z.enum(['Blocked', 'Degraded', 'Minor', 'Uncertain']),
  attempted: detail, observations: detail,
});

const markdownText = (value: string) => value.replace(/[\\`*_{}\[\]<>!|#]/g, '\\$&');

export function reportMarkdown(report: z.infer<typeof reportSchema>) {
  const pair = (label: string, value: string) => value ? `- **${label}** · ${markdownText(value.replace(/\s*\r?\n\s*/g, ' '))}` : '';
  const steps = report.steps.split(/\r?\n/).map((line) => line.trim().replace(/^\d+[.)]\s+/, '')).filter(Boolean)
    .map((line, index) => `${index + 1}. ${markdownText(line)}`).join('\n');
  const section = (title: string, value: string) => value ? `## ${title}\n\n${markdownText(value)}` : '';
  return [
    `# ${markdownText(report.title.replace(/\s+/g, ' '))}`,
    ['## Environment', '', pair('Component', report.component), pair('Browser and OS', report.environment),
      pair('Version', report.version), pair('Connection', report.connection), pair('Error code', report.errorCode),
      pair('Frequency', report.frequency), pair('Severity', report.severity)].filter((line, index) => line || index === 1).join('\n'),
    `## Steps to reproduce\n\n${steps}`, section('Expected behaviour', report.expected),
    section('Actual behaviour', report.actual), section('Already attempted', report.attempted),
    section('Additional observations', report.observations),
  ].filter(Boolean).join('\n\n') + '\n';
}
