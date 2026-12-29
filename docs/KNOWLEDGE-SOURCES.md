# Knowledge sources

The corpus was independently summarised and checked on 29 December 2026 against the public AI Connect 0.1.30 references. Individual entries have their own source links, verification date and applicable SDK version. Review these when updating the installed SDK or when TensorPass changes a provider or app path.

| Subject | Primary sources |
|---|---|
| Architecture, setup and UI modules | [TensorPass](https://tensorpass.app/) · [Introduction](https://tensorpass.app/docs) · [Interfaces](https://tensorpass.app/docs/modules) · [SDK repository](https://github.com/tensorpass/aiconnect) |
| React, Next.js, public domain identifier | [React](https://tensorpass.app/docs/quickstart/react) · [Next.js](https://tensorpass.app/docs/quickstart/nextjs) · [Site key](https://tensorpass.app/docs/quickstart/site-key) |
| MCP | [MCP tool guide](https://tensorpass.app/docs/guides/mcp-tools) · [Official MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) |
| Connection and provider failures | [Client reference](https://tensorpass.app/docs/reference/core/client) · [Wallet protocol](https://tensorpass.app/docs/protocol/wallet-provider) · [SDK failure path](https://github.com/tensorpass/aiconnect/blob/79b2bab8c31c2f4a7d7b1407c6831016c322077f/packages/core/src/toolLoop.ts#L220) |
| Providers and privacy | [Providers](https://tensorpass.app/docs/providers) · [Web accounts](https://tensorpass.app/docs/providers/web-accounts) · [Security model](https://tensorpass.app/docs/security) · [Help centre](https://tensorpass.app/help) |
| Composer regression and escalation | [Issue #2030](https://github.com/tensorpass/aiconnect/issues/2030) · [PR #1051](https://github.com/tensorpass/aiconnect/pull/1051) · [Contribution guidelines](https://github.com/tensorpass/aiconnect/blob/main/CONTRIBUTING.md) |

When adding an article, maintain a unique slug, a short summary, specific steps, valid related slugs and official references. Add named error codes only when the protocol or a pinned source verifies the meaning. A general HTTP status may represent different failures depending on the provider and answering path.
