# SupportConnect

**Resolve problems faster. Escalate with confidence.**

[Open the live SupportConnect app](https://supportconnect.vercel.app/)

SupportConnect is an independent technical support portal for AI Connect users and integrators. Visitors can find sourced documentation, follow a diagnostic path, look up a failure code or prepare a Markdown escalation. When a supported answering session is available, an assistant can consult the same public knowledge through read-only MCP tools.

SupportConnect is a standalone portfolio demonstration. TensorPass did not sponsor or endorse it. [Published technical investigation on issue #2030](https://github.com/tensorpass/aiconnect/issues/2030#issuecomment-8186300229)

## What it does

- Searches 19 original help articles and 11 verified error entries.
- Provides six branching diagnostic guides and transfers safe, structured context into the local report builder.
- Previews, copies and downloads Markdown reports from the browser.
- Uses official AI Connect core and React packages, a dedicated sign-in return route and a same-origin MCP endpoint.
- Handles account connection, answering capability and busy state independently. Guides and search remain available without AI access.

## Quick start

Use Node.js 22 LTS with npm. The app was developed on Node.js 22.23.3. Its runtime target is independent of the upstream SDK repository's Node.js 26 development requirement.

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The app runs without a site key. Read [deployment and owner setup](docs/DEPLOYMENT.md) before configuring live AI. A public site identifier belongs in `NEXT_PUBLIC_TENSORPASS_SITE_KEY`. Use [.env.example](.env.example) as a template.

## Architecture

```mermaid
flowchart LR
    Browser["Visitor browser"] --> Pages["Next.js support routes"]
    Pages --> Corpus["Typed public knowledge repository"]
    Browser --> Report["Report preview and Markdown export"]
    Browser --> SDK["AI Connect provider and React hook"]
    SDK --> Session["Visitor wallet, web account or eligible free session"]
    SDK --> MCP["Same-origin read-only MCP endpoint"]
    MCP --> Corpus
```

Next.js 16.5.3 App Router, React 19.3.1, TypeScript 6.0.3, Tailwind CSS 4.3.5, Geist, Lucide, Zod 4.6.7, AI Connect 0.1.30, MCP TypeScript SDK 1.32.3 and Playwright 1.66.1. The npm lockfile pins transitive dependencies.

### MCP tools

| Tool | Input | Output |
|---|---|---|
| `search_help_articles` | `query`, optional `limit` from 1 to 5 | Ranked article summaries, paths and sources |
| `get_help_article` | `slug` | Public article, steps and related topics |
| `lookup_error_code` | `code` | Verified definition, action and source |
| `get_troubleshooting_steps` | `id` | One decision tree and sourced recommendations |
| `get_integration_requirements` | `framework` of `react` or `nextjs` | Framework instructions from the knowledge repository |
| `get_escalation_checklist` | Empty object | Escalation article and local report route |

## Verify

```sh
npm audit --audit-level=high
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Set `SUPPORTCONNECT_BROWSER` to an installed Chromium-based browser executable to reuse it without downloading a browser. The browser suite starts a built production server on port 4715. See [testing](docs/TESTING.md) for the differences between full app, protocol and scripted browser checks.

## Screenshots

[Desktop home](docs/screenshots/home-desktop.png) · [Mobile home](docs/screenshots/home-mobile.png) · [Help article](docs/screenshots/article-desktop.png) · [Assistant without a site key](docs/screenshots/assistant-desktop.png)

## Privacy and boundaries

The site server does not receive support report fields or log AI conversation content. A connected provider can process conversation inputs. Eligible anonymous questions can pass through TensorPass and a free provider. MCP tools receive their arguments and return only public content. The SDK can retain chat state in the browser tab. Keep credentials and confidential logs out of both workflows.

The production site has an owner-issued TensorPass site key. A manual anonymous session returned a genuine `wallet_updated` answer, showed a successful error-code lookup and linked to the official Wallet protocol. The composer remained available with two free answers showing. The assistant uses the SDK’s Markdown renderer for streamed answers and its link policy for model-generated hyperlinks. The MCP endpoint has size limits and a per-instance request cap. [Production test status](docs/TESTING.md#production-tensorpass-status)

[Release checklist](docs/RELEASE.md) · [Delivery report](docs/DELIVERY.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md) · [Knowledge sources](docs/KNOWLEDGE-SOURCES.md) · [Deployment](docs/DEPLOYMENT.md) · [Case study and demo](docs/CASE-STUDY.md)

### Acknowledgements

Original SupportConnect code and content are available under the [Apache License 2.0](LICENSE). AI Connect is an Apache-2.0 project by TensorPass. SupportConnect uses the SDK through npm and references its public documentation. See [third-party notices](THIRD-PARTY-NOTICES.md) for dependency acknowledgements. The SupportConnect identity and content are independent of TensorPass.

**AI assistance:** OpenAI GPT-6 (Codex) assisted with official-source research, implementation, test execution and documentation. Test fixture messages are fixed local strings and never appear as the production fallback.
