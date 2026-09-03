# Investor demo acceptance checklist

Automated checks are part of the Vercel build. The browser and device checks below are a manual follow-up checklist, not a claim of tests already performed.

## Connected journeys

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

## Before any production use

Do not connect real tenders, identities, financial data, or payment rails to this browser-state prototype. Production requires the architecture and safety work described on Milestones, independent implementation review, physical-device testing, security validation, partner UAT, observability, operational runbooks, and the promised assurance gates.
