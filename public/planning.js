export const planning = {
  durations: [2, 2, 3, 4, 4, 4],
  lovableWeek: 11,
  enterpriseWeek: 15,
  completeWeek: 19,
  team: '2 engineers + 1 product manager + 1 QE + 1 operations specialist',
  people: 5,
  pm: 'One strong product manager with TMS or trucking experience, especially underwriting, risk management, verification, and carrier onboarding.',
};
const scopes = [
  {
    name:'First in the routing guide', label:'TMS insight MVP', audience:'One launch shipper + operations',
    outcome:'The shipper sees us as the first routing-guide option, with an authorized view of route bids and a clear baseline.',
    features:['Partner-specific TMS tender adapter and authorized bid/rate feed','Historical replay, facility import, and route-level bid provenance','Simple shipper results: loads served, next bid, savings, quality and security','Monorepo foundation; separately deployable domain services; PostgreSQL ownership','Carrier preregistration and underwriting/onboarding requirements'],
    gate:'Partner validates routing position, tender deadlines, bid-data permission, baseline comparability, and pass-back behavior. Missing or stale bids remain unknown. Insight MVP runs on historical/sandbox data.',
    demo:'overview',demoLabel:'See the shipper view',kind:'foundation',
    tech:'pnpm/Turborepo monorepo; Next.js/TypeScript on Vercel; TypeScript domain-service scaffold; PostgreSQL; one TMS adapter; OpenTelemetry.',
    testing:'QE owns replay fixtures, mapping/contract tests, tenant boundaries, stale bids, missing fields, and a verified incumbent pass-back scenario.',
  },
  {
    name:'Turn bids into safe capacity', label:'Booking MVP', audience:'Shipper + qualified carrier in sandbox',
    outcome:'The network bids against a comparable next-best option. One qualified carrier wins, or the tender passes back on time.',
    features:['TMS bid snapshot → network bid request → cost/quality comparison','Booking, pricing, carrier, and risk domain microservices','Deterministic policy: identity, coverage, contracts, device and cost checks','Durable reservation/commit workflow; acknowledged withdrawal and pass-back','Carrier board, qualification checklist, and direct shipper agreement'],
    gate:'Human-reviewed adversarial tests show no duplicate award, no per-load policy override, no unsupported savings claim, and a recoverable deadline. Required vendor integrations must pass sandbox checks.',
    demo:'loads/FC-1042',demoLabel:'Try a safe booking',kind:'foundation',
    tech:'Fastify/TypeScript services; Temporal Cloud orchestration; PostgreSQL constraints and per-service outboxes; Pub/Sub; managed identity and trust adapters.',
    testing:'Competing accepts, expired reservations, changed TMS bids, unknown vendor responses, forged callbacks, stale authority/insurance, and cancellation races.',
  },
  {
    name:'Deliver and reconcile', label:'Execution MVP', audience:'Driver + shipper finance + operations',
    outcome:'The same record carries verified pickup, delivery evidence, settlement status, and a measurable comparison back to the shipper.',
    features:['Native driver flow for pickup/delivery identity and device verification','Tracking gaps, offline event replay, and named exception ownership','Documents service: rate confirmation, BOL, POD and invoice','Payments domain: beneficiary checks, approval, unique payout intent and reconciliation','TMS status/result return path and queryable, exportable load evidence'],
    gate:'End-to-end vendor sandbox and physical-device tests pass; documents, financial records, and TMS results reconcile. No real freight or funds before contracted-provider, safety, and operational gates clear.',
    demo:'carrier',demoLabel:'Open the carrier journey',kind:'foundation',
    tech:'React Native/Expo development builds; native vendor SDKs; device SQLite queue; Cloud Storage; payments and execution services; typed TMS result events.',
    testing:'Offline/terminated app, lost permission, wrong driver/device, duplicate POD, missing invoice, late callback, returned payment, and replay ordering.',
  },
  {
    name:'Earn the next load',label:'Minimum lovable product',audience:'One design partner, selected routes',
    outcome:'The shipper stays in its TMS and comes here for proof: what we served, what the next bid was, and what was saved without compromising standards.',
    features:['Simplified shipper outcomes and route-by-route evidence','Fast, accessible experience with trustworthy next actions and status','Reliable carrier onboarding and one continuous booking-to-payment journey','Partner-funded fuel discounts, meal rewards and benefits concept; credit remains gated','Controlled traffic ramp, incident runbooks, and feedback-driven improvements'],
    gate:'Four weeks of intensive testing, pilot rehearsals, usability fixes, and go/no-go review. Limited production requires approved safety, funding, security/assurance and on-call coverage. If blocked, remain in sandbox—not “live by date.”',
    demo:'overview',demoLabel:'Experience the lovable product',kind:'lovable',
    tech:'Shared design system and typed SDKs; event-driven read projections; web/mobile error reporting; feature flags; synthetic journeys; merchant-benefit adapters.',
    testing:'QE-led regression, accessibility, load/concurrency tests, rollback and incident drills; PM/operator acceptance on real workflows. Fix defects before widening the pilot.',
  },
  {
    name:'Prove it in production',label:'Enterprise-ready release',audience:'Controlled enterprise rollout',
    outcome:'Enterprise readiness is demonstrated through production reliability, access control, reconciliation, and recoverability—not just feature breadth.',
    features:['SSO/SCIM, granular authorization and independently tested tenant isolation','Versioned TMS/EDI/API adapters; reliable bid/status pipelines','Service-level autoscaling, capacity budgets, recovery and restore exercises','Ledger reconciliation, policy governance, audit retention and support escalation','Optional partner-issued fuel-credit pilot with underwriting, limits, holds and dispute controls'],
    gate:'Four weeks focused on production testing and progressive rollout, after legal/provider/partner gates clear. Independent assurance, isolation, recovery, financial-control and service-objective evidence must pass. External approvals may extend the schedule.',
    demo:'milestones/architecture',demoLabel:'Inspect enterprise architecture',kind:'enterprise',
    tech:'Independent CI/CD per domain; managed PostgreSQL with scoped ownership; enterprise identity; contract testing; SLO alerts; regulated funding/issuer integration if approved.',
    testing:'Canary traffic, synthetic test tenants, controlled failure exercises, restore drills and daily reconciliation. No destructive tests on customer loads or real funds.',
  },
  {
    name:'Cover the long tail',label:'Resilience & growth MVP',audience:'Scaled network and edge-case operations',
    outcome:'The product handles the exceptions that break normal workflows and expands revenue without weakening carrier trust.',
    features:['Four weeks of edge-case coverage across tender, risk, execution, credit and settlement','Carrier benefits: fuel/food/parking/maintenance; transparent partner economics','Credit-limit changes, refunds, fraud checks, disputed purchases and reconciliation','Permissioned matching/exception agents, shadow mode and human approval','Next-wave sourcing/network tools only after quality and density gates'],
    gate:'The edge-case matrix has tested owners, deterministic recovery, audit evidence and rollback. Each new benefit or agent is a separate gated MVP; the broad post-density vision is not all promised within four weeks.',
    demo:'carrier/benefits',demoLabel:'Explore carrier benefits',kind:'future',
    tech:'Benefits and risk services; provider webhooks; deduplicated event replay; scenario/fault testing; bounded agent workers through existing domain commands.',
    testing:'Double redemption, partial fuel fill, expired hold, refund after settlement, denied credit, vendor outage, dispute, lost callback and account/device takeover.',
  },
];
let end = 0;
export const phases = scopes.map((scope,index)=>{
  const start=end+1;end+=planning.durations[index];
  return {...scope,id:index+1,duration:planning.durations[index],startWeek:start,endWeek:end,weeks:`Weeks ${start}–${end} · ${planning.durations[index]} weeks`,date:`Week ${end} target`};
});
export const phaseTech = phases.map(phase=>phase.tech);
