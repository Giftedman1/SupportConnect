# Case study

## Problem

Users who encounter a missing composer, a failed wallet connection or an MCP discovery failure need different next steps. A support site should help them narrow the cause and preserve useful evidence even if the assistant cannot answer. Developers following a quickstart also need clear handling of anonymous answering and account-only state.

## Approach

SupportConnect uses one verified public corpus across help articles, error lookup and tools. The deterministic diagnostic takes a symptom through a small decision tree. The escalation builder asks for exact versions, environment, expected and actual behaviour and steps to reproduce. Reports stay in the browser and are handed off only by the visitor.

The assistant uses the official TensorPass client. The crucial design choice comes from the [published issue #2030 investigation](https://github.com/tensorpass/aiconnect/issues/2030#issuecomment-8186300229). A connected account is not the sole path to a new question. The composer follows the SDK’s answering capability, Stop follows busy, and an active answer remains controllable when the next question would require an account.

## Verification and potential impact

Unit tests check the corpus, decision outcomes and reports. Protocol tests check real discovery, tools and input/output limits. Browser workflows cover responsive routes, keyboard access, the app’s report export and controlled assistant states. The production site key is active. TensorPass withheld anonymous answering in the automated browser, so live answer verification needs a manual visitor check. [Production test status](TESTING.md#production-tensorpass-status)

In a real pilot, measure self-service resolution rate, successful search rate, escalation report completeness and time to resolution. Define each measure and collect a privacy-reviewed baseline first. The demo establishes functionality and supplies a testable design. It does not establish savings, conversion lift or improvement in resolution time.

## Three-minute demonstration

| Time | Show |
|---|---|
| 0:00–0:35 | Search the homepage for “missing composer.” Open the result. Point to the exact flags and the official sources. |
| 0:35–1:15 | In an approved real session, ask the assistant to look up `wallet_updated`, explain the first step and cite the official source. Open Tool activity and the retrieved source. If a real session is unavailable, show the current connection state and the real protocol test, and describe the scripted response test as a fixture. |
| 1:15–1:35 | Look up `wallet_updated` in Error explorer. Explain why reloading the affected tab is the first action. |
| 1:35–2:10 | Run the missing-composer diagnostic with `answering=true`. Mark it unresolved, add a synthetic environment and reproduction, then export Markdown. |
| 2:10–3:00 | Explain the difference between connected, answering and busy. Mention separate checks for positive and unknown allowance, Stop and completion at zero, the project’s privacy decisions and the limits of local evidence. |

## Interview preparation

- Be able to describe the role of the visitor’s answering session, the site SDK and the site’s MCP endpoint.
- Explain why HTTP GET returning 405 can be correct for a stateless MCP endpoint and why the tests exercise initialization plus tools/list.
- Describe where the model can see data, why tool inputs are validated at the server, and why a site key is public.
- Use the reproduction to explain how you moved from an observed symptom to a small deterministic test. Explain which paths still need a real account and deployment.
