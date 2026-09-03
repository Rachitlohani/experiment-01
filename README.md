# <no name for privacy>

A connected, clickable product prototype based on the supplied freight roadmap and shipper brief. The visual system follows the deck: warm ivory, deep forest green, muted gold, Source Serif 4 headlines, Inter interface text, and IBM Plex Mono metadata.

**This is not production freight software.** Every company, carrier, load, financial value, verification result, and execution event is fictional. No money moves; no real tender is sent; no biometric or location data is collected. The confidential source PDFs and unrelated Qubere API attachments are not included.

## Deploy to Vercel

1. Import `Rachitlohani/experiment-01` into a new Vercel project.
2. Select the `main` branch and leave the root directory at the repository root.
3. The included `vercel.json` sets **Framework: Other**, **Build: `npm run check && npm test && npm run build`**, **Output: `dist`**, and skips dependency installation.
4. Deploy. There are **no environment variables, backend services, or API keys** to configure.

Configuration reference: [Vercel static project configuration](https://vercel.com/docs/project-configuration/vercel-json).

The app uses hash routes, so refresh and deep links work without rewrite rules. Start at `/`, or share `/#/milestones/architecture`. Google Fonts are optional external font requests; local system-font fallbacks are configured. The app remains functional when fonts are blocked.

This repository is public. The app has a `noindex` tag, but that is not access control. If the deployed experience should be restricted to specific investors, configure access protection in your hosting account. This demo intentionally contains only fictional scenario data.

## Run locally

Requires Node.js 22 or newer. No packages need installing.

```sh
npm run dev
# Open http://localhost:3000

npm run check
npm test
npm run build
```

`npm run build` copies only the public application files into `dist`. The local development server is a convenience for this static prototype, not a production server.

## What investors can explore

| Surface | Clickable experience |
| --- | --- |
| Command center | Derived load/savings counts, exception-first actions, modeled ramp chart, guided walkthrough |
| Loads | Search/filter, linked load records, progress stepper, tracking, sample documents, decision evidence, JSON exports |
| Routing guide | Three parallel channels, protected incumbent backstop, adjustable lane shares, booking pause, explicit demo automation preference |
| Carrier network | Qualified/blocked filters, evidence panels, no-override insurance block |
| Compliance & trust | Readable sample policy, qualification evidence, policy export, enterprise-gate link |
| Payments | Delivered-load approvals, sample receipts, evidence checks, duplicate-payment guard |
| Carrier experience | Load-board booking and an interactive driver-phone concept using the same load state |
| Milestones → releases | Six outcome-complete MVP phases; Phase 4 lovable product; Phase 5 gated enterprise readiness; technologies per phase |
| Milestones → architecture | Eleven clickable components with technology, responsibilities, operation, inputs/outputs, failure handling, metrics, phase and connected components |
| Milestones → client implementation | Proposed React/Next.js and native-app implementation; rendering/data boundaries, security, offline behavior and testing |
| Milestones → proactive monitoring | Ten signals with targets, triggers, owner and recovery action; category filters; simulated tracking-gap incident drill |

## Two-minute investor journey

1. Open **Command center** and select **Walk through a load**.
2. On **Routing guide**, adjust a lane’s direct share; observe that the incumbent backstop remains protected.
3. Open **FC-1042** and select **Book qualified carrier**. Confirm one carrier.
4. Simulate verified pickup, then verified delivery, then approve the simulated payout. The same record changes across load detail, carrier experience, and payments. Documents accumulate along the journey.
5. Review **FC-1041** to recover a tracking gap. Review **Summit Roadways** to see why a failed policy cannot be overridden.
6. Explore **Milestones → Architecture**, click the load orchestrator, then follow its connected components. Run the monitoring incident drill.
7. End on **Milestone releases**: first lovable product in Phase 4, enterprise readiness in Phase 5 only after the listed gates pass.

Use **Reset demo** to restore the original scenario. Changes persist only in the current browser via localStorage; with storage disabled they last only for the page session. This storage is not an authorization or concurrency boundary. Two browsers do not share data.

## What is implemented vs. proposed

**Implemented here:** dependency-free HTML/CSS/ES modules, responsive layouts, hash routing, semantic controls/native dialogs, fictional state transitions, local persistence, exports, and automated model/rendering-content checks.

**Proposed production stack on the architecture page:** Next.js/React/TypeScript on Vercel; a TypeScript/Fastify modular API on Cloud Run; Postgres/Cloud SQL and transactional outbox; Temporal Cloud with workers on GKE; React Native/Expo driver app; Cloud Storage; managed identity and contracted trust/funding vendors; OpenTelemetry/Grafana Cloud/Sentry. No such services are provisioned or running in this demo. These are planning recommendations, not committed vendor selections.

Builds do not reuse the supplied Qubere customs routes: those are unrelated domain examples, not evidence of a working freight orchestrator, carrier-verification service, or payment engine.

## Timeline assumptions

The roadmap assumes a September 14, 2026 kickoff, six engineers including technical lead, one designer, one QA/SDET, a product owner, dedicated operations, and specialist support. It proposes ~24 elapsed weeks to a first lovable design-partner product, conditional on real safety, vendor, funding, security, and assurance gates. Broad enterprise launch remains aligned to H2 2027 from the pitch. Weeks are estimates; replan after discovery and account for holidays and partner lead times. A working UI is not evidence that these gates have passed.

## Validation and limitations

The automated suite covers model invariants, connected state transitions, policy blocks, duplicate commitments/payouts, evidence requirements, restoration, asset references, all route renderings, component panels, and monitoring-drill state. The rendering suite uses a small non-browser DOM fixture. **It does not replace real-browser E2E, accessibility-tree, mobile-device, load, security, or visual testing.**

Manual release checklist: [docs/DEMO-QA.md](docs/DEMO-QA.md).

## Structure

```text
public/
  app.js             Workspace rendering and interaction handlers
  model.js           Pure fictional load-state transitions and guards
  data.js            Seed scenarios and milestone release plan
  architecture.js    Proposed components, client strategy, monitoring definitions
  roadmap.js         Milestone/architecture/client/monitoring views
  tokens.css         Deck-derived visual tokens
  styles.css         Product layouts and responsive states
  roadmap.css        Delivery-blueprint layouts
scripts/             Static build and optional local server
tests/               Model, static-integrity, and rendering smoke tests
```
