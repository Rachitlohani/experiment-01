# <no name for privacy>

A connected freight product concept in the deck's warm ivory, forest green, muted gold, and serif-led visual system. The presentation is intentionally clean: product outcomes first, no repeated preview banners, no speculative ramp chart.

This remains an investor prototype. All companies, bids, loads, checks, credits, fees and payments are fictional. It does not send tenders, issue credit, charge cards or move funds. Source decks and unrelated uploaded API examples are excluded.

## Run locally

Use Node.js 22 or newer.

1. Run `npm ci`.
2. Create an untracked `.env.local` file in the repository root:

```dotenv
DEMO_USERNAME=your-chosen-username
DEMO_PASSWORD=your-chosen-password
```

Use the username and password chosen for this demo. Never commit this file. Environment variables exported in the shell take precedence.
3. Run `npm run dev`, open [localhost:3000](http://localhost:3000), and enter the credentials in the browser's sign-in prompt.

The server binds to loopback only. Keep its terminal running. Restart it after changing credentials. Missing credentials produce a locked configuration response, not an unprotected application. If port 3000 is occupied, stop the old server or use `PORT=3001 npm run dev`.

## Deploy to Vercel

1. Import `Rachitlohani/experiment-01`, branch `main`, repository root.
2. Use Framework **Other**. The included configuration runs `npm ci --ignore-scripts`, then `npm run check && npm test && npm run build`, with output `dist`.
3. In project **Settings → Environment Variables**, add `DEMO_USERNAME` and `DEMO_PASSWORD` for **Production and Preview**. Use a secret value for the password. Do not use public-prefixed variables.
4. Deploy or redeploy after saving the variables.
5. In a private browser window, confirm the root page AND direct `/app.js` and `/data.js` requests require sign-in. Confirm valid credentials load the entire app and an incorrect password does not.

The root `middleware.js` checks every route, including static assets, before returning Vercel's `next()` response. Local development uses the same verifier. Failed authentication returns HTTP 401; missing configuration returns 503. Responses prohibit shared caching. Credentials never enter the browser bundle, Git history or generated `dist` assets.

This is a shared HTTP Basic access gate for a prototype, not enterprise identity. Use HTTPS in Vercel, configure host-level rate limiting/access controls as appropriate, and rotate credentials when access changes. Browsers cache Basic credentials until the browser session closes. Old deployment URLs are not retroactively protected by this commit: remove or protect older deployments separately.

**The GitHub repository is public.** Website authentication protects hosted access, not public source code or committed fixtures. Never add confidential data to this repository.

References: [Vercel routing middleware](https://vercel.com/docs/routing-middleware/api), [environment variables and redeployment](https://vercel.com/docs/environment-variables).

## What investors can explore

| Surface | Experience |
| --- | --- |
| Shipper results | First routing-guide position, served loads, next qualified TMS bid, modeled savings, route filters and bid provenance |
| Operations | Exception queue and connected load records; the old unmeasured ramp chart is removed |
| Routing guide | TMS entry point, authorized bid feed, network channels, protected pass-back, lane shares and booking pause |
| Loads / trust / payments | Qualification guards, booking through delivery, tracking recovery, documents, approval and exports |
| Carrier experience | Freight board and driver journey, with a linked benefits area |
| Carrier benefits | Fuel authorization, 80-gallon partial settlement, hold release, refund, meal rewards, parking and maintenance |
| Milestone releases | Six vertically stacked phases, technology, testing focus, delivery target and release gates |
| Architecture | Six layers, 25 clickable components, governance rails, and selectable tender/execution/benefits data flows |
| Client implementation | Web/mobile structure, typed clients, state boundaries, offline behavior and quality strategy |
| Proactive monitoring | 14 signals with thresholds, owners and recovery actions, including bid freshness and credit exposure |

Use **Take the walkthrough** in the sidebar. Try a qualified booking on FC-1042, then pickup, delivery and payout. Inspect FC-1041 for tracking recovery and Summit Roadways for a blocked carrier. On **Carrier → Fuel, food & benefits**, reserve fuel, settle a partial fill, then refund it. The modeled balances and partner commissions reconcile with every action.

Reset restores the fictional loads, lane shares, benefit transactions and preferences. State is browser-local, not shared across devices, and is not an authorization boundary.

## Delivery plan

Five people: **2 engineers + 1 domain-strong PM + 1 QE + 1 operations specialist**. The PM needs TMS/trucking experience, especially underwriting, risk management, verification and carrier onboarding. The listed roles total five, despite the original shorthand of four.

| Phase | Duration | Elapsed weeks | Usable release |
| --- | --- | --- | --- |
| 1 | 2 weeks | 1–2 | TMS insight MVP |
| 2 | 2 weeks | 3–4 | Safe booking MVP |
| 3 | 3 weeks | 5–7 | Execution and settlement MVP |
| 4 | 4 weeks | 8–11 | Minimum lovable product; intensive testing |
| 5 | 4 weeks | 12–15 | Gated enterprise release; controlled production testing |
| 6 | 4 weeks | 16–19 | Resilience/growth MVP; edge cases and recovery |

Lovable is targeted at week 11 (about three months), enterprise at week 15, long-tail hardening at week 19. These are aggressive elapsed targets for two engineers, one design partner and a narrow route/provider scope. Use managed infrastructure. Vendor approval, assurance, partner UAT and safe operational gates can extend the schedule; re-estimate after Phase 1. Production testing uses canaries, test tenants and controlled exercises—not destructive tests on customer freight or money.

## Product and architecture decisions

- Become the first line item in the customer's TMS routing guide. Tender access and permission to see route bids are separate contractual/integration requirements.
- Ask the carrier network for a more cost-effective qualified offer. Compare the next available compliant alternative, with matching cost/service scope and retained source evidence. If bids are absent, stale or unauthorized, do not claim verified savings.
- The prototype uses linehaul-only comparisons; real savings require all-in cost normalization and final reconciliation.
- Production uses one pnpm/Turborepo monorepo: web/mobile apps, shared UI/contracts/telemetry, and independently deployed TypeScript domain microservices.
- Each domain owns its PostgreSQL schema/database, credentials and migrations. No cross-domain writes or shared ORM entities. A shared managed cluster is an early infrastructure tradeoff, not complete failure isolation.
- Next.js/React/TypeScript on Vercel; React Native/Expo native driver app; Fastify services on Cloud Run; Temporal Cloud with long-running workers; Pub/Sub/outboxes; PostgreSQL/Cloud SQL; Cloud Storage; scoped managed identity and partner adapters.
- The booking domain commits one platform winner in its own transaction. External TMS/carrier handoffs use acknowledgment, fencing and reconciliation; no distributed atomicity is implied.
- Event pipelines retain source IDs/times, normalize and deduplicate, reconcile, then build indexed PostgreSQL result projections. OpenTelemetry/Grafana/Sentry provide correlated operational signals.

These services are a proposed production design; this commit does not provision them. The actual implementation remains static ES modules plus a server-side access gate. `@vercel/functions` is the sole direct package dependency.

## Benefits model

Inspired by [Mudflap's fuel-card product](https://www.mudflapinc.com/fuel-card), not affiliated with it. All station prices, limits and merchant offers are invented.

Fuel discounts and credit are separate. Live credit needs issuer/funding approval, underwriting, limits, fraud controls, provider reconciliation and disputes. Optional benefits never control freight eligibility. Phase 4 introduces benefit concepts, Phase 5 gates an approved fuel-credit pilot, and Phase 6 exercises edge cases.

The demo begins with a $1,500 fuel line and $420 opening use. Authorizing 100 gallons at $3.50 holds $350. Settling an 80-gallon fill charges $280 and releases $70, with $24 modeled carrier savings against $3.80/gallon and $3.20 gross platform commission at 4¢ per gallon. Refunds reverse those amounts.

A $30 meal wallet funds one $15 reward; the merchant is assumed to fund the reward AND a separate $1.50 commission. Parking and maintenance use an existing payment method, not the fuel line. Gross commissions are not profit: provider costs, reward funding, losses, servicing and acquisition are excluded.

## Validation

```sh
npm run check
npm test
npm run build
```

Tests cover auth refusal/grant paths, direct asset protection, shared-state journeys, benefit accounting and limits, restoration, timeline math, component links, SVG connector geometry, rendering content, and HTTP asset delivery.

Rendering tests use a lightweight non-browser fixture. They do **not** establish actual browser layout, accessibility-tree, physical-device, production load or security-assurance results. Vercel deployment wiring must be checked after environment setup. Manual checklist: [docs/DEMO-QA.md](docs/DEMO-QA.md).

## Structure

- `public/app.js`: routes, workspace views and interaction handlers.
- `public/model.js`: load transitions and persistence; `shipper.js`: results and bid evidence.
- `public/benefits.js`: integer-cent benefit state and UI.
- `public/planning.js`: single source for phases and team; `system.js`: architecture graph and flows.
- `public/diagram.js`: layered clickable diagram and SVG connectors.
- `public/roadmap.js` / `architecture.js`: planning views, client implementation and metrics.
- `public/expansion.css`: updated layouts using the deck-derived visual tokens.
- `middleware.js` / `server/auth.mjs`: server-only access control.
- `scripts/`: build, syntax checks and local HTTP server; `tests/`: regression coverage.
