# Deployment and live AI setup

## Local

Use Node.js 22.x with the checked-in lockfile. Run `npm ci`, then `npm run build` and `npm run start`. The default listener is loopback on port 3000. Set `NEXT_TELEMETRY_DISABLED=1` if disabling Next.js tooling telemetry. SupportConnect includes no product analytics.

If Windows reports a file-sharing error loading Next's installed SWC binary in a OneDrive-managed folder, check out the project on a local, unsynced filesystem and rerun `npm ci`. The original in-workspace workaround copied only the installed compiler and set a process-local override. Neither the copied binary nor the override belongs in the project, lockfile or Vercel settings.

## Standalone Vercel project after approval

| Setting | Value |
|---|---|
| Git repository | `Giftedman1/supportconnect`, after the owner approves creation and publication |
| Root directory | Repository root |
| Framework and Node.js | Next.js preset, Node.js 22.x |
| Install and build | `npm ci` and `npm run build`, supplied by [vercel.json](../vercel.json) |
| Output | Next.js default. The MCP route uses the Node runtime. |
| Application environment | Optional `NEXT_PUBLIC_TENSORPASS_SITE_KEY` per deployment environment. It is public and is inlined during the build. |
| Tooling environment | Optional `NEXT_TELEMETRY_DISABLED=1` to disable Next.js tooling telemetry. |

Choose a new Vercel project. Review Git-triggered deployment before linking the repo. An initial unkeyed deployment can verify the site, callback page and MCP route without enabling anonymous answers. Test with a stable HTTPS hostname when adding the key. Vercel's changing preview URLs each have their own hostname, so a key issued for the stable hostname should stay out of those preview builds. A deployment login or access interstitial can prevent an anonymous browser or external service from reaching the app. Review that setting for the approved pilot. [Vercel project configuration](https://vercel.com/docs/project-configuration) · [Vercel environment variables](https://vercel.com/docs/environment-variables) · [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

## Obtain and configure a site key

1. Choose the intended public HTTPS hostname. A stable `vercel.app` hostname can use a site key for answering. A custom domain is necessary only if Explore listing is desired. TensorPass documents one key per hostname, so treat apex, `www`, and previews independently.
2. With owner approval, sign in at [Your sites](https://plan.tensorpass.app/sites). Enter the bare hostname, select **Next**, review the name, description and icon, then create and copy the public key. The official CLI alternative, run from SupportConnect with the owner present, is `npx @tensorpass/aiconnect@0.1.30 site-key YOUR_HOSTNAME`.
3. Put the public value in `.env.local` using `NEXT_PUBLIC_TENSORPASS_SITE_KEY`. Restart `npm run dev` and use `http://127.0.0.1:3000/assistant` or `http://localhost:3000/assistant`. TensorPass documents both loopback hosts on any port for a key issued to the intended domain. A different network hostname or tunnel needs its own matching key.
4. In the new Vercel project, configure the variable for the environment that serves the exact keyed hostname. Rebuild after setting or changing it. Verify `/assistant`, `/aiconnect/callback` and `/api/mcp` on that HTTPS origin.
5. Keep Explore and payout proof out of the pilot unless the owner separately opts in. Anonymous answers and TensorPass web sign-in do not require a DNS record or proof file. To opt into Explore on a custom domain, follow TensorPass's instructions for `tensorpass-key=<PUBLIC_SITE_KEY>` in `/.well-known/tensorpass-site.txt` or in the `_tensorpass` TXT record. A shared host such as `vercel.app` is excluded from Explore. This app suppresses the optional MCP connector announcement. The SDK can still send site lifecycle beacons when a key is configured.

The site key identifies the site. Its format check in the app does not verify eligibility. Wallet or OpenRouter can be offered without it where supported. The visitor authorises Wallet for each origin or completes the provider's web sign-in, which returns to `/aiconnect/callback`. The selected provider can process the conversation. Use an approved test account or genuine eligible anonymous session, with public sample questions. [TensorPass site-key guide](https://tensorpass.app/docs/quickstart/site-key) · [Next.js quickstart](https://tensorpass.app/docs/quickstart/nextjs) · [Web accounts and callback](https://tensorpass.app/docs/providers/web-accounts) · [Security model](https://tensorpass.app/docs/security)

## Live acceptance checks

| Check | What to record |
|---|---|
| Connection | Origin, browser, SDK version, chosen Wallet or web path and whether the composer becomes available after approval. Exercise popup cancellation separately. |
| Genuine tool-backed answer | Ask “Look up `wallet_updated` in SupportConnect. Explain what to try first and cite the official source.” Record the read-only tool name, the same-origin JSON-RPC `tools/call` status, visible source link and answer. A plausible answer with no observed tool call does not pass. |
| Cancellation and recovery | Stop a response while it is active. Check the busy state clears and a later harmless question can start. Handle a naturally observed failure or a controlled non-production interruption and label how it was produced. |
| Anonymous answers | Use an ordinary visitor browser without a wallet or signed-in account on the keyed origin. Check the composer when offered, note whether the remaining count is known, and observe the normal transition if the allowance ends during authorised testing. Leave exhaustion unverified if it does not occur. |

Keep a redacted screenshot and status evidence. Do not capture credential headers, provider tokens or confidential messages. Before a wider pilot, configure an appropriate host-level rate limit and check the same-origin request path behind Vercel. The app's in-memory limiter is per instance.
