import { createRoot } from 'react-dom/client';
import { WalletRequestError } from '@tensorpass/aiconnect';
import type { AiConnect, ConnectionState, ProviderSession } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import { AssistantWorkspace } from '../../components/assistant.tsx';
import { siteKeyConfiguration } from '../../lib/chat.ts';

let state: ConnectionState = { status: 'checking' };
let finish: (() => void) | undefined;
const listeners = new Set<(value: ConnectionState) => void>();
const counts = { started: 0, stopped: 0 };
const model = 'local-test-fixture';

function waitForFinish(signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    function cancel() {
      finish = undefined;
      counts.stopped += 1;
      reject(signal?.reason);
    }
    signal?.addEventListener('abort', cancel, { once: true });
    finish = () => {
      finish = undefined;
      signal?.removeEventListener('abort', cancel);
      resolve();
    };
  });
}

const session: ProviderSession = {
  providerId: 'fixture',
  model,
  async chat({ signal, onText }) {
    counts.started += 1;
    await waitForFinish(signal);
    const answer = 'Scripted response for a local test.';
    onText?.(answer);
    return { message: { role: 'assistant', content: answer }, finishReason: 'stop', model };
  },
};

const retrieval: ProviderSession = {
  ...session,
  async chat({ messages, tools, onText }) {
    const output = messages.findLast((message) => message.role === 'tool');
    if (!output) {
      if (!tools?.some(({ name }) => name === 'get_help_article')) throw new Error('Expected discovered article tool');
      return { message: { role: 'assistant', content: '', toolCalls: [
        { id: 'test-article', name: 'get_help_article', arguments: { slug: 'missing-chat-composer' } },
      ] }, finishReason: 'toolCalls', model };
    }
    if (!JSON.stringify(output.content).includes('Troubleshoot a missing chat composer')) {
      throw new Error('Expected the real MCP article in the tool result');
    }
    const answer = 'Scripted response grounded in the article returned by the local MCP tool.';
    onText?.(answer);
    return { message: { role: 'assistant', content: answer }, finishReason: 'stop', model };
  },
};

// Adapted from the observed live reply. The heading and bullets exercise the requested Markdown forms.
const walletAnswer = [
  '### What the code means',
  'The lookup returned `wallet_updated`, a Wallet error (HTTP 410).',
  '**First troubleshooting step:** Save non-sensitive draft text and reload the affected tab.',
  '1. Save any non-sensitive work in progress.\n2. Reload the tab where the error appeared.\n3. Retry the action that failed.',
  '- Keep passwords and recovery phrases out of the report.\n- Escalate if a fresh tab still cannot find the wallet.',
  'Official source: [Wallet protocol](https://tensorpass.app/docs/protocol/wallet-provider).',
];

const markdown: ProviderSession = {
  ...session,
  async chat({ messages, tools, onText, signal }) {
    const output = messages.findLast((message) => message.role === 'tool');
    if (!output) {
      if (!tools?.some(({ name }) => name === 'lookup_error_code')) throw new Error('Expected discovered error lookup tool');
      return { message: { role: 'assistant', content: '', toolCalls: [
        { id: 'test-wallet-error', name: 'lookup_error_code', arguments: { code: 'wallet_updated' } },
      ] }, finishReason: 'toolCalls', model };
    }
    if (!JSON.stringify(output.content).includes('/docs/protocol/wallet-provider')) {
      throw new Error('Expected the official Wallet protocol in the real MCP result');
    }
    const first = `${walletAnswer.slice(0, 2).join('\n\n')}\n\n`;
    const rest = walletAnswer.slice(2).join('\n\n');
    onText?.(first);
    await waitForFinish(signal);
    onText?.(rest);
    return { message: { role: 'assistant', content: first + rest }, finishReason: 'stop', model };
  },
};

const unsafeMarkdown: ProviderSession = {
  ...session,
  async chat({ onText }) {
    const answer = [
      'Link checks: [approved](https://tensorpass.app/docs) and [unapproved](https://example.invalid/guide).',
      '[unsafe scheme](javascript:alert%281%29)',
      '<img src="/not-a-real-image" onerror="alert(1)">',
    ].join('\n\n');
    onText?.(answer);
    return { message: { role: 'assistant', content: answer }, finishReason: 'stop', model };
  },
};

const failure: ProviderSession = {
  ...session,
  async chat() { throw new WalletRequestError('Scripted timeout', 502, undefined, 'provider_unreachable'); },
};

const states: Record<string, ConnectionState> = {
  anonymous: { status: 'noWallet', free: { left: 1, session } },
  unknown: { status: 'noWallet', free: { left: null, session } },
  exhausted: { status: 'noWallet', free: { left: 0, ended: 'free_used' } },
  unavailable: { status: 'noWallet' },
  connected: { status: 'connected', providerName: 'Test account', session },
  retrieval: { status: 'connected', providerName: 'Test account', session: retrieval },
  markdown: { status: 'noWallet', free: { left: 2, session: markdown } },
  unsafeMarkdown: { status: 'noWallet', free: { left: 2, session: unsafeMarkdown } },
  failure: { status: 'connected', providerName: 'Test account', session: failure },
};

const client: Pick<AiConnect, 'state' | 'subscribe' | 'settledState' | 'webAccounts' | 'walletHost'> = {
  get state() { return state; },
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  async settledState() { return state; },
  webAccounts: [],
  walletHost: null,
};

Object.assign(window, {
  supportFixture: {
    counts,
    finish: () => finish?.(),
    change(name: string) {
      state = states[name];
      listeners.forEach((listener) => listener(state));
    },
  },
});

const key = new URL(location.href).searchParams.get('key') ?? 'tpk_testonly_123';
createRoot(document.querySelector('#root')!).render(<AiConnectProvider client={client as AiConnect}>
  <AssistantWorkspace configuration={siteKeyConfiguration(key).state} />
</AiConnectProvider>);
