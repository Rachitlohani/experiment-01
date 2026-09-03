export const carriers = [
  { id: 'c1', name: 'Evergreen Transport', initials: 'ET', location: 'Portland, OR', trucks: 8, onTime: 98.6, loads: 184, status: 'Qualified', driver: 'Jordan Ellis', mc: 'DEMO-1042', insurance: 'Current', device: 'Verified', payout: 'Approved' },
  { id: 'c2', name: 'Pacific Lane Logistics', initials: 'PL', location: 'Sacramento, CA', trucks: 14, onTime: 97.8, loads: 126, status: 'Qualified', driver: 'Alex Morgan', mc: 'DEMO-2086', insurance: 'Current', device: 'Verified', payout: 'Approved' },
  { id: 'c3', name: 'Sierra Freight Co.', initials: 'SF', location: 'Reno, NV', trucks: 5, onTime: 99.1, loads: 92, status: 'Qualified', driver: 'Taylor Brooks', mc: 'DEMO-3018', insurance: 'Current', device: 'Verified', payout: 'Approved' },
  { id: 'c4', name: 'Summit Roadways', initials: 'SR', location: 'Fresno, CA', trucks: 7, onTime: 96.4, loads: 41, status: 'Blocked', driver: 'Casey Reed', mc: 'DEMO-4051', insurance: 'Expired', device: 'Verified', payout: 'On hold' },
];
export const lanes = [
  { id: 'l1', from: 'Sacramento, CA', to: 'Portland, OR', miles: 580, weekly: 24, baseline: 1900, share: 25, coverage: 94, carriers: 12 },
  { id: 'l2', from: 'Los Angeles, CA', to: 'Phoenix, AZ', miles: 372, weekly: 36, baseline: 1450, share: 20, coverage: 97, carriers: 18 },
  { id: 'l3', from: 'Reno, NV', to: 'Salt Lake City, UT', miles: 518, weekly: 18, baseline: 1780, share: 15, coverage: 89, carriers: 8 },
  { id: 'l4', from: 'Fresno, CA', to: 'Las Vegas, NV', miles: 397, weekly: 12, baseline: 1520, share: 10, coverage: 91, carriers: 7 },
];
export const initialLoads = [
  { id: 'FC-1042', lane: 'l1', status: 'Sourcing', carrierId: null, rate: 1710, baseline: 1900, weight: '38,400 lb', pickup: 'Today, 2:00 PM', delivery: 'Tomorrow, 8:00 AM', reference: 'NS-42801', issue: null, documents: [], events: ['Tender received through partner pipe', 'Policy v3 evaluated • 3 qualified alternatives', 'Parallel channels opened • routing guide protected'] },
  { id: 'FC-1041', lane: 'l2', status: 'In transit', carrierId: 'c2', rate: 1320, baseline: 1450, weight: '34,000 lb', pickup: 'Today, 8:00 AM', delivery: 'Today, 5:00 PM', reference: 'NS-42798', issue: 'Tracking gap', documents: ['Rate confirmation', 'Bill of lading'], events: ['Pacific Lane Logistics committed', 'Pickup identity verified', 'Bill of lading captured at dock', 'Last device update 18 minutes ago • gap flagged'] },
  { id: 'FC-1040', lane: 'l3', status: 'Booked', carrierId: 'c3', rate: 1640, baseline: 1780, weight: '41,200 lb', pickup: 'Tomorrow, 7:00 AM', delivery: 'Tomorrow, 4:00 PM', reference: 'NS-42795', issue: null, documents: ['Rate confirmation'], events: ['Sierra Freight Co. committed', 'Other channels withdrawn', 'Rate confirmation signed • pickup verification next'] },
  { id: 'FC-1039', lane: 'l1', status: 'Delivered', carrierId: 'c1', rate: 1720, baseline: 1900, weight: '36,800 lb', pickup: 'Yesterday, 1:00 PM', delivery: 'Today, 7:35 AM', reference: 'NS-42782', issue: null, documents: ['Rate confirmation', 'Bill of lading', 'Proof of delivery', 'Carrier invoice'], events: ['Carrier and driver verified', 'Delivered • identity re-verified', 'Proof of delivery matched to invoice', 'Payment ready for shipper approval'] },
  { id: 'FC-1038', lane: 'l4', status: 'Backstop', carrierId: null, rate: null, baseline: 1520, weight: '32,600 lb', pickup: 'Today, 3:00 PM', delivery: 'Tomorrow, 6:00 AM', reference: 'NS-42776', issue: null, documents: [], events: ['No qualified acceptance inside tender window', 'Marketplace offers expired', 'Returned to incumbent guide • acknowledgment received'] },
  { id: 'FC-1037', lane: 'l2', status: 'Paid', carrierId: 'c2', rate: 1310, baseline: 1450, weight: '35,900 lb', pickup: 'Sep 01, 7:00 AM', delivery: 'Sep 01, 3:42 PM', reference: 'NS-42761', issue: null, documents: ['Rate confirmation', 'Bill of lading', 'Proof of delivery', 'Carrier invoice'], events: ['Delivered on time', 'Invoice reconciled', 'Funding partner settlement confirmed • simulated'] },
  { id: 'FC-1036', lane: 'l4', status: 'Sourcing', carrierId: null, rate: 1380, baseline: 1520, weight: '39,200 lb', pickup: 'Tomorrow, 10:00 AM', delivery: 'Tomorrow, 6:00 PM', reference: 'NS-42759', issue: 'Carrier blocked', documents: [], events: ['Tender received', 'Summit Roadways excluded • insurance expired', 'Remaining qualified capacity being sourced'] },
];
export { phases } from './planning.js';
export const policyRules = [
  { name: 'Operating authority', detail: 'Active authority and identity aligned to the contracting carrier.', source: 'Authority feed', result: 'Pass' },
  { name: 'Insurance coverage', detail: 'Current cargo and liability coverage meet this shipper’s approved thresholds.', source: 'Insurance feed', result: 'Pass' },
  { name: 'Driver + device binding', detail: 'Verified driver, verified device; no mid-booking device switching.', source: 'Identity vendor', result: 'Pass' },
  { name: 'Direct shipper agreement', detail: 'Current shipper agreement signed by the qualified carrier.', source: 'Contract record', result: 'Pass' },
  { name: 'Payout beneficiary', detail: 'Payee matches the contracted carrier or verified funding arrangement.', source: 'Payments partner', result: 'Pass' },
];
