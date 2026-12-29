# Final release review

## Local verification

The homepage now leads with the help centre and real search. Decorative cards resembling controls were removed. The mobile menu focuses its first link when opened and returns focus to the toggle on Escape. Error cards use section-level headings and the browser test checks the exported Markdown contents. The final screenshots show the updated production build.

Content continues to distinguish named failure codes from general HTTP responses, account connection from answering capability, and SDK behaviour from site configuration. The deployment instructions were rechecked against the current official site-key, Next.js and web-account guides. The independent SupportConnect identity and the public issue #2030 contribution are credited without implying endorsement.

The release built in a fresh Windows directory outside OneDrive on Node.js 22.23.3. The lockfile installed 460 packages and npm reported zero known vulnerabilities. The installed Windows SWC binary loaded directly and the project compiled without a compiler environment override. Lint, strict TypeScript, 8 unit tests and 17 browser/protocol checks passed. The production site was tested at 320, 375, 768, 1024 and 1440 CSS pixels. [Test results](TESTING.md) · [Desktop](screenshots/home-desktop.png) · [Mobile](screenshots/home-mobile.png)

## Publication checklist

- Publish the app files at the root of the standalone public [Giftedman1/SupportConnect repository](https://github.com/Giftedman1/SupportConnect).
- The owner selected [Apache 2.0](../LICENSE) for original SupportConnect code and content. [Third-party notices](../THIRD-PARTY-NOTICES.md)
- Publish source, lockfile, the empty `.env.example`, curated documentation and screenshots. Keep local environment files, dependencies, build output, raw audits, test traces and previous project material out of the repository.
- Review the included Ubuntu/Node 22 workflow results on the first authorised GitHub push. GitHub CI is configured to build and test only.
- Use a separate Vercel Next.js project and follow the documented approval and environment steps. Linux and Vercel deployment execution were outside this review. [Deployment configuration](DEPLOYMENT.md)

## Live acceptance status

All six read-only MCP tools passed protocol checks against the actual production route. A controlled browser test additionally traversed the real SDK tool loop, executed the article tool over HTTP, and displayed both a help article and official reference. A separate controlled provider error test showed the named code and restored the composer for a later question. Cancellation and quota exhaustion were covered with scripted sessions.

A genuine provider reply, real sign-in, anonymous eligibility and hosted callback remain pending. The owner must approve the domain, deployment and answering path. A public site key from the owner is needed for TensorPass web sign-in and eligible anonymous testing. On a hosted pilot, the process-local rate cap is not a shared quota, and broader manual accessibility testing remains outstanding. [Owner setup and live acceptance checks](DEPLOYMENT.md) · [Three-minute demonstration](CASE-STUDY.md)
