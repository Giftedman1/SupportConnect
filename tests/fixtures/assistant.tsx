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

const session: ProviderSession = {
  providerId: 'fixture',
  model,
  async chat({ signal, onText }) {
    counts.started += 1;
    await new Promise<void>((resolve, reject) => {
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
