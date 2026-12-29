# Testing

## Environment

Windows 11 Pro x64, Node.js 22.23.3, npm 10.9.9 and Microsoft Edge 159.0.4402.72 in a temporary headless context. The Next.js production build served the browser tests. The npm lockfile and SDK versions match the application described in the README.

## Verification layers

| Layer | What it exercises |
|---|---|
| Unit | Article validation and related slugs, ranked search, error lookup, every diagnostic branch, report validation and formatting, MCP schema and byte bounds, site-key preflight and answer/Stop state selection |
| Protocol integration | Actual production route with the MCP TypeScript client and AI Connect `McpToolSource`. Initialization, six read-only tools, valid calls, unknown identifiers, invalid schemas, rejected foreign Origin, oversized request and expected GET 405 |
| Production browser | Home, search and 404, diagnostic handoff, form validation and Markdown preview, clipboard and real local file download, error lookup and actual SDK picker with missing site key |
| Controlled browser | Production view and actual SDK hook with a scripted client. Initial checking, anonymous positive and unknown counts, connected and unavailable states, cancellation, completion at zero, a named provider error with subsequent composer availability, and invalid site-key preflight. A scripted model requested a real MCP article; the test asserted a successful tool response and the links rendered in the assistant. |
| Responsive and accessibility | Eight routes checked for horizontal overflow at 320, 375, 768, 1024 and 1440 CSS pixels. Primary navigation, keyboard skip link, light active views and a dark home axe scan |

The controlled assistant fixture is bundled only by the test suite, with a simple link stand-in for Next navigation. It never registers a product route. It uses real MCP discovery but supplies a deterministic answer and supports abort. There is no live provider response, service eligibility check, or account authentication in that result.

## Final results

- npm audit reported **0 known vulnerabilities** for the final lockfile at the time of the run.
- ESLint and TypeScript passed. Next.js completed the production build with 31 generated pages, including 19 help articles.
- The final lockfile pins ESLint 9.39.5 because the Next.js lint plugins still declare ESLint 9 peer support. npm marks that version deprecated. The lint and audit passed again after the pin, and the pin affects development tooling only.
- Node test runner passed **8 of 8** domain tests.
- Playwright passed **17 of 17** checks, including four portfolio screenshot captures in one check. The suite verified browser-facing loopback origins with both protocol clients and the production assistant code.
- Axe found zero violations in the selected WCAG-tagged rules for six light-mode pages and one dark-mode home check. Keyboard testing verified the skip link, route navigation, and mobile menu focus entry and return.

Lighthouse 13.9.1 reported performance **96**, accessibility **100**, best practices **100** and SEO **100** on the updated local homepage with mobile simulation. It measured 0.8 s LCP, 240 ms total blocking time and 0 CLS. The release includes this summary. The raw generated report is ignored. These local scores do not establish hosted performance or WCAG conformance.

The source-only copy was tested outside OneDrive on Windows. After `npm ci`, Next loaded the native SWC package directly from that checkout's `node_modules`. Type generation, the build and Playwright ran without compiler-path overrides or copied binaries. The initial GitHub Actions build also completed on Ubuntu. Its browser suite found a one-pixel header overflow at 375 px, addressed by moving the assistant shortcut into the menu through 420 px. [GitHub Actions results](https://github.com/Giftedman1/SupportConnect/actions/workflows/quality.yml)

The separate Vercel project built successfully and the public site passed checks for eight application routes, static assets, fonts, search, diagnostics, error lookup and Markdown export. A real MCP client initialized the public endpoint and called all six read-only tools. The deployed browser also opened the real SDK connection picker and verified the callback's no-session message. [Production site](https://supportconnect.vercel.app/)

## Run

```sh
npm audit --audit-level=high
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Install Chromium with `npx playwright install chromium` or set `SUPPORTCONNECT_BROWSER` to a local Chromium-family executable. To capture screenshots, set `SUPPORTCONNECT_CAPTURE=1` before the browser run. Capture is skipped on regular regression runs. See the [deployment guide](DEPLOYMENT.md) for the local Windows compiler workaround.

## Production TensorPass status

On the public production hostname, the assistant accepted the owner-issued site-key configuration and removed its missing-key notice. The hosted regression checks passed for eight routes, search, error lookup, diagnostics and Markdown export. The real MCP client called all six read-only tools directly on the public endpoint.

In the owner-operated Microsoft Edge session on December 29, 2026, the deployed assistant returned a genuine anonymous answer for `wallet_updated`. It identified HTTP 410 and advised saving non-sensitive draft text before reloading the affected tab and retrying. This matches the first step in the [SupportConnect error entry](https://supportconnect.vercel.app/errors). The answer described the cause more broadly than the entry, which specifically identifies a wallet extension update leaving a stale tab connection.

The completed turn displayed **Look up error code · Returned a result** under **Tool activity**. In production this label maps to `lookup_error_code`, and the SDK uses the same-origin `/api/mcp` transport. **Sources retrieved** showed a clickable [Wallet protocol reference](https://tensorpass.app/docs/protocol/wallet-provider) derived from the tool result. The page showed **Free answers remaining: 2**. This verifies tool execution through the live UI and the shipped code path. The original JSON-RPC request and HTTP status were unavailable for retrospective capture. Separate direct protocol tests verified the public endpoint and all six tools.

The original live answer displayed Markdown syntax as plain text. A focused browser regression adapts that reply to exercise the SDK renderer with a controlled stream and a real local MCP lookup. It checks heading styling, bold text, inline code, numbered and bulleted lists, the approved inline link and separate retrieved citation, the 320 px layout and the return of the composer after the stream. A separate controlled answer checks that unapproved links, script URLs and raw HTML remain inert. No live provider prompt was sent to verify the renderer change.

A separate fresh automated Edge session showed the connection control and withheld the anonymous composer. The earlier scripted tests cover UI behaviour in controlled sessions. [Production assistant](https://supportconnect.vercel.app/assistant)

## Scope of the results

The production result establishes one eligible human-operated anonymous session. Live TensorPass, Wallet and OpenRouter authentication, authenticated callback, cancellation during a live response, live provider-error recovery and quota exhaustion were outside that session. The controlled suite covers cancellation, provider-error recovery and exhaustion with scripted sessions. Automated accessibility results cover the tested pages and rules.
