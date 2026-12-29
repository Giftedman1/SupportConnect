# Final release review

## Local verification

The homepage now leads with the help centre and real search. Decorative cards resembling controls were removed. The mobile menu focuses its first link when opened and returns focus to the toggle on Escape. Error cards use section-level headings and the browser test checks the exported Markdown contents. The final screenshots show the updated production build.

Content continues to distinguish named failure codes from general HTTP responses, account connection from answering capability, and SDK behaviour from site configuration. The deployment instructions were rechecked against the current official site-key, Next.js and web-account guides. The independent SupportConnect identity and the public issue #2030 contribution are credited without implying endorsement.

The release built in a fresh Windows directory outside OneDrive on Node.js 22.23.3. The lockfile installed 460 packages and npm reported zero known vulnerabilities. The installed Windows SWC binary loaded directly and the project compiled without a compiler environment override. Lint, strict TypeScript, 8 unit tests and 17 browser/protocol checks passed. The production site was tested at 320, 375, 768, 1024 and 1440 CSS pixels. [Test results](TESTING.md) · [Desktop](screenshots/home-desktop.png) · [Mobile](screenshots/home-mobile.png)

## Publication checklist

- The release files are at the root of the standalone public [Giftedman1/SupportConnect repository](https://github.com/Giftedman1/SupportConnect).
- The owner selected [Apache 2.0](../LICENSE) for original SupportConnect code and content. [Third-party notices](../THIRD-PARTY-NOTICES.md)
- Publish source, lockfile, the empty `.env.example`, curated documentation and screenshots. Keep local environment files, dependencies, build output, raw audits, test traces and previous project material out of the repository.
- The Ubuntu and Node 22 workflow builds and tests each push. The initial workflow led to a narrow-screen header fix. [GitHub Actions results](https://github.com/Giftedman1/SupportConnect/actions/workflows/quality.yml)
- The separate Vercel project serves the app at its stable public hostname. [Deployment configuration](DEPLOYMENT.md) · [Production site](https://supportconnect.vercel.app/)

## Live acceptance status

All six read-only MCP tools passed protocol checks against the actual production route. A controlled browser test additionally traversed the real SDK tool loop, executed the article tool over HTTP, and displayed both a help article and official reference. A separate controlled provider error test showed the named code and restored the composer for a later question. Cancellation and quota exhaustion were covered with scripted sessions.

The owner-issued production key is active. A manual anonymous session returned a genuine answer and a completed error-code lookup with an official source. Live sign-in and callback, cancellation, recovery and quota exhaustion remain untested. The process-local rate cap applies per instance, and broader manual accessibility testing remains outstanding. [Production test status](TESTING.md#production-tensorpass-status) · [Three-minute demonstration](CASE-STUDY.md)
