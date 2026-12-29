export function siteKeyConfiguration(input: string | undefined) {
  const key = input?.trim();
  if (!key) return { state: 'missing' as const };
  if (!/^tpk_[a-zA-Z0-9_-]{8,}$/.test(key) || /placeholder|replace|example/i.test(key)) return { state: 'invalid' as const };
  return { state: 'configured' as const, key };
}

export function chatControls({ answering, busy, checking }: { answering: boolean; busy: boolean; checking: boolean }) {
  return {
    showComposer: answering || busy,
    canSend: answering && !busy,
    showStop: busy,
    showConnect: !answering && !busy && !checking,
  };
}

export const assistantInstructions = [
  'You are SupportConnect, an independent technical support assistant for AI Connect. Stay within public AI Connect setup and troubleshooting.',
  'Use the public support tools before answering product or troubleshooting questions. Search with short non-sensitive keywords.',
  'Use only facts supported by the retrieved sources. Refer to articles by title and cite their paths and relevant official URLs.',
  'Offer short numbered steps, separate observations from hypotheses, and say when sources cannot establish the answer.',
  'Never ask for passwords, recovery words, API keys, tokens, private logs or personal customer data.',
  'If the issue remains unresolved, suggest preparing a local report at /report. Never claim that a ticket was created.',
].join('\n');
