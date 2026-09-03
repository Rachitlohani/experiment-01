import { initialLoads, lanes, carriers } from './data.js';
import { freshBenefits, restoreBenefits } from './benefits.js';
export const VERSION = 1;
export function freshState() {
  return { version: VERSION, loads: structuredClone(initialLoads), shares: Object.fromEntries(lanes.map(l => [l.id, l.share])), paused: false, autoBooking: false, activity: [], benefits: freshBenefits(), view: 'shipper' };
}
export const laneFor = load => lanes.find(l => l.id === load.lane);
export const carrierFor = load => carriers.find(c => c.id === load.carrierId);
export function metrics(state) {
  const booked = state.loads.filter(l => ['Booked', 'In transit', 'Delivered', 'Paid'].includes(l.status));
  const completed = state.loads.filter(l => ['Delivered', 'Paid'].includes(l.status));
  return { active: state.loads.filter(l => !['Delivered', 'Paid', 'Backstop'].includes(l.status)).length, booked: booked.length, potential: booked.reduce((sum,l) => sum + l.baseline - l.rate, 0), realized: completed.reduce((sum,l) => sum + l.baseline - l.rate, 0), spend: booked.reduce((sum,l) => sum + l.rate, 0), baseline: booked.reduce((sum,l) => sum + l.baseline, 0), exceptions: state.loads.filter(l => l.issue).length };
}
export function eligible(state, load, carrierId, rate = load.rate) {
  const carrier = carriers.find(c => c.id === carrierId);
  if (state.paused) return 'New bookings are paused. The incumbent guide remains available.';
  if (load.status !== 'Sourcing') return 'This load is no longer available.';
  if (!carrier || carrier.status !== 'Qualified') return 'Carrier does not meet the shipper policy. No override is available.';
  if (!Number.isFinite(rate) || rate <= 0 || rate > load.baseline * 0.98) return 'Rate must be at least 2% below the qualified routing-guide alternative.';
  return null;
}
export function transition(state, id, action, options = {}) {
  const next = structuredClone(state);
  const load = next.loads.find(l => l.id === id);
  if (!load) throw Error('Load not found');
  if (action === 'book') {
    const error = eligible(next, load, options.carrierId, options.rate ?? load.rate);
    if (error) throw Error(error);
    load.status = 'Booked'; load.carrierId = options.carrierId; load.rate = options.rate ?? load.rate; load.issue = null;
    load.documents = ['Rate confirmation'];
    load.events.push('Simulated reservation committed • qualified carrier selected', 'Other marketplace channels withdrawn • incumbent guide protected');
  } else if (action === 'backstop') {
    if (load.status !== 'Sourcing') throw Error('Only an uncommitted load can return to the backstop.');
    load.status = 'Backstop'; load.rate = null; load.carrierId = null; load.issue = null;
    load.events.push('Decision window expired • all marketplace offers withdrawn', 'Incumbent guide handoff acknowledged • simulated');
  } else if (action === 'pickup') {
    if (load.status !== 'Booked') throw Error('Pickup verification requires a booked load.');
    load.status = 'In transit'; load.documents.push('Bill of lading');
    load.events.push('Pickup identity and device re-verified • simulated', 'Bill of lading captured • tracking started');
  } else if (action === 'recover') {
    if (load.issue !== 'Tracking gap') throw Error('No tracking gap to recover.');
    load.issue = null; load.events.push('Device reconnected • buffered events replayed • tracking restored');
  } else if (action === 'deliver') {
    if (load.status !== 'In transit') throw Error('Delivery verification requires a load in transit.');
    if (load.issue) throw Error('Resolve the open exception before completing delivery.');
    load.status = 'Delivered'; load.documents.push('Proof of delivery', 'Carrier invoice');
    load.events.push('Delivery identity re-verified • simulated', 'POD captured and invoice matched • payment ready for approval');
  } else if (action === 'pay') {
    if (load.status !== 'Delivered') throw Error('Payment requires a delivered, unpaid load.');
    if (!load.documents.includes('Proof of delivery') || !load.documents.includes('Carrier invoice') || load.issue) throw Error('Payment evidence is incomplete or an exception is open.');
    if (carrierFor(load)?.status !== 'Qualified') throw Error('Payout re-check failed.');
    load.status = 'Paid'; load.events.push('Shipper approved payout • beneficiary re-checked', 'Funding partner settlement confirmed • simulated, no money moved');
  } else throw Error('Unknown action');
  next.activity.unshift({ id, action, text: load.events.at(-1) });
  return next;
}
export function safeRestore(value) {
  try {
    const parsed = JSON.parse(value);
    if (parsed?.version !== VERSION || !Array.isArray(parsed.loads) || parsed.loads.length !== initialLoads.length || typeof parsed.shares !== 'object' || typeof parsed.paused !== 'boolean') return freshState();
    for (const seed of initialLoads) {
      const l = parsed.loads.find(l => l.id === seed.id);
      if (!l || l.lane !== seed.lane || l.baseline !== seed.baseline || !['Sourcing','Booked','In transit','Delivered','Paid','Backstop'].includes(l.status) || !Array.isArray(l.events) || !Array.isArray(l.documents) || !l.events.every(e => typeof e === 'string') || !l.documents.every(d => typeof d === 'string') || (l.rate !== null && (!Number.isFinite(l.rate) || l.rate <= 0))) return freshState();
      if (l.carrierId && !carriers.some(c => c.id === l.carrierId)) return freshState();
    }
    for (const lane of lanes) if (!Number.isInteger(parsed.shares[lane.id]) || parsed.shares[lane.id] < 0 || parsed.shares[lane.id] > 100) return freshState();
    const base=freshState();
    const allowedDocs=['Rate confirmation','Bill of lading','Proof of delivery','Carrier invoice'];
    return { ...base, benefits:restoreBenefits(parsed.benefits), paused:parsed.paused, autoBooking:parsed.autoBooking===true, shares:{...parsed.shares}, loads:base.loads.map(seed=>{
      const saved=parsed.loads.find(l=>l.id===seed.id);
      return {...seed,status:saved.status,carrierId:saved.carrierId||null,rate:saved.rate,
        issue:['Tracking gap','Carrier blocked'].includes(saved.issue)?saved.issue:null,
        documents:saved.documents.filter(d=>allowedDocs.includes(d)),events:saved.events.slice(-100)};
    }),activity:Array.isArray(parsed.activity)?parsed.activity.filter(a=>a&&typeof a.id==='string'&&typeof a.action==='string'&&typeof a.text==='string').slice(0,100):[] };
  } catch { return freshState(); }
}
export function savingsRecord(load) {
  return { prototype: true, load: load.id, comparableQualifiedAlternative: load.baseline, bookedRate: load.rate, grossSavings: load.rate ? load.baseline - load.rate : 0, note: 'Illustrative same-scope linehaul comparison. Not measured customer savings; excludes unmodeled accessorials and financing.', status: load.status, carrier: carrierFor(load)?.name || 'Not assigned', policy: 'Northstar policy v3 — simulated', documents: load.documents, events: load.events };
}
