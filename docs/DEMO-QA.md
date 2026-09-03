# Investor demo acceptance checklist

Automated checks are part of the Vercel build. The browser and device checks below are a manual follow-up checklist, not a claim of tests already performed.

## Connected journeys

- Shipper results: filter a route, inspect its next qualified TMS bid, and follow the load record. Check the unavailable-baseline explanation; no verified savings should be claimed for missing bids.
- Carrier benefits: reserve $350, settle an 80-gallon/$280 fill, confirm $70 is released, then refund and confirm balances/commission reverse. Reject duplicate holds, duplicate reward redemption and insufficient credit. Refresh and reset should behave consistently.
- Presentation: confirm the preview banners, redundant command-center label, speculative ramp chart and “Built to earn trust” box are absent.

- Reset the demo, open FC-1042, book a qualified carrier, verify pickup, verify delivery, and approve the simulated payout. Confirm each action updates the timeline, documents, totals and appropriate workspace.
- Attempt to book again: the record must no longer show a booking action.
- Inspect Summit Roadways. It must remain blocked by expired insurance, with no override action.
- Pause new bookings on Routing guide. Attempt a sourcing-load booking; it must explain the pause. Existing booked loads remain booked.
- Return a sourcing load to the incumbent guide through simulated timeout. Its marketplace rate and savings must disappear.
- Recover FC-1041’s tracking gap. Confirm the issue clears while the load remains In transit, and recovery stays in the event history.
- Open Payments. Only delivered, unpaid records can be approved. Paid records show a receipt, not another payout action.
- Search an impossible load number; check the empty state and clear-filters recovery.
- Refresh after changes; verify browser-local state is restored. Reset, then verify starting values.

## Milestones and architecture

- Visit all four milestone tabs via navigation and direct hash URLs.
- Each phase shows a usable outcome, included feature scope, technology, timeframe, and release gate.
- Phase 4 is labeled minimum lovable product; Phase 5 is enterprise-ready only after explicit evidence gates.
- Phases stack vertically at every viewport. Durations are 2/2/3/4/4/4 weeks; targets end at weeks 2/4/7/11/15/19. Team is five people.
- Architecture fills the available width, with explanatory cards below it. Select each of the three data flows; arrows should connect the named services without covering labels. Check horizontal diagram scrolling on a phone and geometry after resizing.
- Click every architecture component. Each dialog shows technology, purpose, operation, inputs/outputs, failures, monitoring, phase, and navigable neighboring components.
- Open client implementation: confirm actual static-demo tech is distinct from proposed production React/native tech.
- Filter monitoring by each category. Run the tracking-gap drill and recover it. Confirm no external alert or operational state is implied.

## Responsive and accessibility review

- Desktop, tablet, and narrow phone layouts: no page-level horizontal overflow; wide tables can scroll locally.
- Keyboard: visible focus, usable navigation, native modal focus containment, Escape to close, and focus restoration.
- Screen reader: meaningful page title, control labels, current navigation state, stepper semantics, status announcements, and headings.
- 200% text enlargement and reduced-motion preference: controls remain usable and content readable.
- Check fonts blocked or offline: system fallbacks still render all functionality.
- Verify exported JSON is labeled sample/simulated and contains only fictional data.

## Access protection before sharing

- Configure DEMO_USERNAME and DEMO_PASSWORD in Vercel Production and Preview, then redeploy. Do not commit credentials or add them to public-prefixed variables.
- In a private window, confirm root, /app.js, /data.js and all other assets require authentication. Wrong credentials stay rejected; correct credentials load the app. Verify cache headers prevent shared caching.
- With credentials absent, verify a 503 locked response, not the application. Restart the local server after changing .env.local.
- Protect or remove old Vercel deployments separately. A new middleware commit does not retrofit old deployment URLs. Public repository fixtures remain public; keep confidential data out of source control.

## Before any production use

Do not connect real tenders, identities, financial data, or payment rails to this browser-state prototype. Production requires the architecture and safety work described on Milestones, independent implementation review, physical-device testing, security validation, partner UAT, observability, operational runbooks, and the promised assurance gates.
