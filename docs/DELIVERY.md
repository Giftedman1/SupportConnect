# SupportConnect · Local delivery

## Summary and preview

SupportConnect is a standalone, independently branded support portal for AI Connect. It provides sourced self-service content, deterministic troubleshooting, an official SDK assistant, and a local technical report workflow. This document records the local release review. The deployed app is available at [supportconnect.vercel.app](https://supportconnect.vercel.app/).

## Delivered features

| Route | What is available |
|---|---|
| `/` | Working documentation search, category links and support tool entry points |
| `/help` and `/help/[slug]` | Nineteen searchable, sourced articles with verification dates, SDK versions and related links |
| `/assistant` | Real TensorPass AI Connect provider, hook and picker with actionable connection, answering, busy and error states |
| `/troubleshoot` | Six structured branching diagnostics with actions, reasons and a report handoff |
| `/errors` | Eleven verified error entries with lookup, filters and escalation context |
| `/report` | Validated Markdown preview, copy, local download and reset |
| `/about` | Independent project, architecture, data flow and contribution credit |
| `/api/mcp` | Six bounded read-only tools on same-origin stateless Streamable HTTP |
| `/aiconnect/callback` | Dedicated SDK web sign-in return surface |

## Architecture and project files

Next.js App Router, React, strict TypeScript, Tailwind, Geist and Lucide support the site. Typed and validated local data is shared by article routes, diagnostics and MCP. No database or authentication service is needed for the local MVP. The pinned Node.js 22 runtime matches a supported Vercel runtime. [Architecture](ARCHITECTURE.md) · [README](../README.md)

`app/` holds the page and server routes, `components/` the UI, `lib/` the canonical records and model-facing tools, `tests/` the domain, protocol and browser verification and `docs/` the deployment, portfolio and QA evidence. Dependencies are pinned by `package-lock.json`. Work was isolated under `SupportConnect`.

## Knowledge and AI readiness

Article records point to current official guides, protocol details and relevant GitHub evidence. The assistant uses AI Connect v0.1.30 and retrieves public support material through `McpToolSource`. Tests used the real SDK and MCP route. Anonymous and connected provider replies in the targeted regression suite were scripted; the production application has no scripted response fallback. [Knowledge sources](KNOWLEDGE-SOURCES.md)

The browser composer uses the SDK’s `answering` and `busy` signals. Tests covered anonymous sessions with a known positive or unknown remaining count, unavailable states, controlled connection, cancellation at exhaustion and preservation of the completed response. Live accounts, the optional public site key, hosted callback behaviour and provider eligibility remain unverified.

## Verification

The clean install audit reported zero known vulnerabilities. Lint, typecheck, production build, eight unit tests and seventeen Playwright checks passed. All six MCP tools were exercised through the production endpoint. A separate browser test used a scripted model to invoke the real article tool and verified the displayed citation. The tests also covered invalid arguments, unknown identifiers, rejected cross-origin POSTs, input and output bounds, and expected HTTP 405 for the optional GET stream. The keyboard skip link and navigation worked, eight routes fit all five required widths, and the selected axe checks reported zero violations. [Full test results and Lighthouse measurements](TESTING.md)

## Portfolio assets

- [Desktop homepage](screenshots/home-desktop.png)
- [Mobile homepage](screenshots/home-mobile.png)
- [Help article](screenshots/article-desktop.png)
- [Assistant without a site key](screenshots/assistant-desktop.png)

The suggested demonstration is to search for the missing composer, show the retrieval boundary in the assistant, run the diagnostic and export a report. End by explaining why an account may be disconnected while a new answer is still available. If live AI is unavailable, use the actual connection screen and show the real protocol test results. [Three-minute script and interview notes](CASE-STUDY.md)

## Owner decisions and launch limits

The application builds locally and on its standalone Vercel project. A site key is required for TensorPass web sign-in and eligible anonymous answers. Follow the owner-side steps, verify the authenticated callback and review privacy and hosting rate limits before a wider pilot. [Deployment](DEPLOYMENT.md)

The earlier OneDrive compiler workaround was unnecessary in a clean local directory. The release was installed and built there using ordinary npm commands and the installed compiler. The production site key is active, and a manual anonymous visitor received a genuine answer with a completed production error-code lookup. [Production test status](TESTING.md#production-tensorpass-status)
