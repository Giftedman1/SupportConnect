# Architecture

## Boundaries

| Folder | Responsibility |
|---|---|
| `app/` | Route metadata and App Router pages, MCP route and isolated sign-in callback |
| `components/` | Shared navigation and accessible interactive features |
| `lib/knowledge.ts` | Typed article corpus, source registry, relationships and ranking |
| `lib/support.ts` | Error records, diagnostic graph, report validation and Markdown formatting |
| `lib/mcp.ts` | Six bounded public tools using canonical article and guide data |
| `lib/chat.ts` | Site-key preflight, assistant instructions and chat action rules |
| `tests/` | Unit assertions, browser workflows, real protocol verification and test-only assistant fixture |

Articles, source references and diagnostic outcomes are canonical data. The knowledge base and MCP server reuse it. Search gives title matches greater weight than body, category and keyword matches. The diagnostic graph advances only along defined options. Report handoff accepts canonical guide choices, article IDs and error codes.

## Assistant data flow

The client initializes `AiConnect` once and uses the real `AiConnectProvider`, picker and `useAiChat`. The composer is visible while `answering || busy`; sending requires `answering && !busy`. Stop follows `busy`. Connection-state changes leave rendering of existing turns outside these controls. SDK conversation continuity and account isolation still apply.

`McpToolSource` calls `/api/mcp` over Streamable HTTP. The Node route creates a stateless official MCP server and transport for each request. It validates inputs with Zod, accepts a maximum 16 KiB request body, caps a tool data payload at 12,000 bytes and limits aggregate requests per instance. GET and DELETE decline the optional stateful operations. Tool schema annotations mark calls as read-only. MCP results cite canonical articles and official links, and the client only creates clickable links from recognised local articles or known official source URLs.

The MCP tool source disables automatic connector announcement. For a keyed site, the SDK may still send the lifecycle events documented by TensorPass. [Site-key and beacon documentation](https://tensorpass.app/docs/quickstart/site-key)

The SDK guards remain active. Model text is displayed as escaped plain text. The code does not insert untrusted HTML or use model output to trigger any write operation. No server-side inference API key is needed.

## Deployment security

The app sets referrer, content type, frame and permission headers. The SDK's popup connection flow can communicate with its opener. Keep strict opener isolation or stricter CSP changes out of a live rollout until all official account paths and local wallet transport are tested against them. The MCP route rejects foreign browser Origins and has no CORS allowance. These controls and the per-instance cap do not replace an edge quota on a multi-instance public deployment.

Report drafting happens in React state and export uses a temporary local Blob. There is no submission endpoint, analytics SDK, report store or conversation store on the host server. The SDK can use browser storage for its own conversation and web-account flows. Review the official security model before a public pilot.
