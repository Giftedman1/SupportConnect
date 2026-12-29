'use client';

import { finishSignIn } from '@tensorpass/aiconnect/callback';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export function SignInReturn() {
  const started = useRef(false);
  const [result, setResult] = useState<ReturnType<typeof finishSignIn>>();
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const value = finishSignIn();
    queueMicrotask(() => setResult(value));
  }, []);
  return <div className="gap-top">
    <p role="status">{result === undefined ? 'Checking the sign-in return…' : result === 'none'
      ? 'No sign-in return was found.' : 'The sign-in return has been handed back to the assistant.'}</p>
    <Link className="text-link gap-top" href="/assistant">Return to the assistant</Link>
  </div>;
}
