import { icon } from './icons.js';
const usd=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export const benefitActions=['reserve-fuel','settle-fuel','cancel-fuel','refund-fuel','redeem-food','redeem-parking','redeem-maintenance'];
export const freshBenefits=()=>({events:[]});
const base=()=>({limit:150000,openingUsed:42000,used:42000,held:0,food:3000,transactions:[],savings:0,revenue:0});
function apply(wallet,action) {
  const current=wallet.transactions.find(t=>t.kind==='fuel'&&t.status==='Held');
  const available=wallet.limit-wallet.used-wallet.held;
  if(action==='reserve-fuel') {
    if(current)throw Error('A fuel authorization is already held. Settle or cancel it first.');
    if(available<35000)throw Error('Not enough available fuel credit. No new authorization created.');
    wallet.held+=35000;wallet.transactions.unshift({id:wallet.transactions.length+1,kind:'fuel',name:'Fuel · 100-gallon authorization',status:'Held',amount:35000,savings:0,revenue:0});
  } else if(action==='settle-fuel') {
    if(!current)throw Error('No held fuel authorization to settle.');
    wallet.held-=current.amount;wallet.used+=28000;Object.assign(current,{name:'Fuel · 80-gallon partial fill',status:'Settled',amount:28000,savings:2400,revenue:320});
    wallet.savings+=2400;wallet.revenue+=320;
  } else if(action==='cancel-fuel') {
    if(!current)throw Error('No held fuel authorization to cancel.');
    wallet.held-=current.amount;current.status='Cancelled';
  } else if(action==='refund-fuel') {
    const settled=wallet.transactions.find(t=>t.kind==='fuel'&&t.status==='Settled');
    if(!settled)throw Error('No settled fuel purchase to refund.');
    wallet.used-=settled.amount;wallet.savings-=settled.savings;wallet.revenue-=settled.revenue;settled.status='Refunded';
  } else if(action.startsWith('redeem-')) {
    const kind=action.slice(7),offer={food:{amount:1500,savings:1500,revenue:150,name:'Meal reward · merchant-funded'},parking:{amount:2000,savings:500,revenue:100,name:'Parking offer · $5 saving'},maintenance:{amount:8000,savings:2000,revenue:800,name:'Maintenance offer · $20 saving'}}[kind];
    if(!offer)throw Error('Unknown benefit.');
    if(wallet.transactions.some(t=>t.kind===kind))throw Error('This sample offer has already been redeemed.');
    if(kind==='food'){if(wallet.food<offer.amount)throw Error('Meal reward balance is insufficient.');wallet.food-=offer.amount;}
    wallet.transactions.unshift({id:wallet.transactions.length+1,kind,status:'Redeemed',...offer});wallet.savings+=offer.savings;wallet.revenue+=offer.revenue;
  } else throw Error('Unknown benefit action.');
  return wallet;
}
export function benefitWallet(value=freshBenefits()) {return value.events.reduce((wallet,e)=>apply(wallet,e),base());}
export function restoreBenefits(value) {
  try {if(!value||!Array.isArray(value.events)||value.events.length>100||!value.events.every(e=>benefitActions.includes(e)))return freshBenefits();benefitWallet(value);return {events:[...value.events]};}catch{return freshBenefits();}
}
export function benefitTransition(value,action) {
  if(!benefitActions.includes(action))throw Error('Unknown benefit action.');
  if(value.events.length>=100)throw Error('Demo scenario limit reached. Reset the demo to try again.');
  const next={events:[...value.events,action]};benefitWallet(next);return next;
}
export const carrierTabs=active=>`<nav class="roadmap-tabs" aria-label="Carrier experience"><a href="#/carrier" class="${active==='loads'?'active':''}" ${active==='loads'?'aria-current="page"':''}>Freight & driver journey</a><a href="#/carrier/benefits" class="${active==='benefits'?'active':''}" ${active==='benefits'?'aria-current="page"':''}>Fuel, food & benefits</a></nav>`;
const actionButton=(label,action,disabled=false)=>`<button class="btn ${disabled?'':'primary'}" data-action="benefit-review" data-id="${action}" ${disabled?'disabled':''}>${label}</button>`;
export function benefitsView(value) {
  const w=benefitWallet(value),held=w.transactions.some(t=>t.status==='Held'),settled=w.transactions.some(t=>t.kind==='fuel'&&t.status==='Settled');
  return `<div class="page-heading"><div><h1>Keep more of what you earn.</h1><p>Fuel savings, a meal on the road, and useful extras—without changing how you qualify for freight.</p></div><span class="badge outline">Partner benefits</span></div>${carrierTabs('benefits')}
  <div class="benefit-metrics metric-grid"><div class="metric highlight"><div class="metric-top">Available fuel credit ${icon('wallet')}</div><div class="value">${usd(w.limit-w.used-w.held)}</div><div class="caption">${usd(w.limit)} limit · ${usd(w.held)} held</div></div><div class="metric"><div class="metric-top">Meal reward balance</div><div class="value">${usd(w.food)}</div><div class="caption">Merchant-funded rewards</div></div><div class="metric"><div class="metric-top">Carrier benefit savings</div><div class="value">${usd(w.savings)}</div><div class="caption">Net of refunds</div></div><div class="metric"><div class="metric-top">Platform revenue</div><div class="value">${usd(w.revenue)}</div><div class="caption">Modeled gross partner commission</div></div></div>
  <div class="benefit-grid"><section class="panel fuel-card"><div class="panel-body"><div class="eyebrow">Fuel / discount + optional credit</div><h2>A better stop. A smaller bill.</h2><p>Partner stop on your route · Sacramento, CA</p><div class="fuel-prices"><div><span>Pump price</span><strong>$3.80<small>/ gal</small></strong></div><div><span>Network price</span><strong>$3.50<small>/ gal</small></strong></div><span class="badge green">Save 30¢ / gal</span></div><p>Try authorizing 100 gallons, then settle an 80-gallon fill. The unused $70 hold is released; only $280 counts against the fuel line.</p><div class="buttons">${actionButton('Reserve $350 for fuel', 'reserve-fuel',held||w.limit-w.used-w.held<35000)}${held?actionButton('Settle 80-gallon fill','settle-fuel'):''}${held?actionButton('Cancel authorization','cancel-fuel'):''}${settled?actionButton('Refund latest fuel purchase','refund-fuel'):''}</div><div class="benefit-balance"><span>Outstanding use: <strong>${usd(w.used)}</strong></span><span>Open authorizations: <strong>${usd(w.held)}</strong></span></div></div></section><section class="panel"><div class="panel-body"><div class="eyebrow">Food / A little goes a long way</div><h2>Your next meal, covered.</h2><p>Redeem $15 of meal credit at a route-side restaurant. </p><div class="meal-amount">$15<span>meal reward</span></div>${actionButton(w.transactions.some(t=>t.kind==='food')?'Reward redeemed':'Redeem meal reward','redeem-food',w.transactions.some(t=>t.kind==='food'))}</div></section></div>
  <div class="benefit-grid section-gap">${[['parking','Parking, without the hunt.','A modeled $25 space becomes $20. The platform earns $1 from the partner.','Save $5 on parking'],['maintenance','Stay ahead of downtime.','A modeled $100 service becomes $80. The platform earns an $8 referral commission.','Save $20 on maintenance']].map(([id,title,copy,label])=>`<section class="panel"><div class="panel-body"><div class="eyebrow">Optional partner offer</div><h2>${title}</h2><p>${copy}</p>${actionButton(w.transactions.some(t=>t.kind===id)?'Offer redeemed':label,'redeem-'+id,w.transactions.some(t=>t.kind===id))}</div></section>`).join('')}</div>
  <section class="panel section-gap"><div class="panel-head"><div><h2>Every benefit has a receipt.</h2><p>Authorizations, settlement and refunds stay separate. </p></div><button class="text-button" data-action="component" data-id="benefits">Inside the benefits domain ${icon('arrow')}</button></div>${w.transactions.length?`<div class="table-wrap"><table><thead><tr><th>Activity</th><th>Status</th><th>Amount / reward</th><th>Carrier savings</th><th>Platform commission</th></tr></thead><tbody>${w.transactions.map(t=>`<tr><td>DEMO-${String(t.id).padStart(3,'0')}<small>${t.name}</small></td><td><span class="badge ${t.status==='Held'?'amber':'outline'}">${t.status}</span></td><td>${usd(t.amount)}</td><td>${usd(['Settled','Redeemed'].includes(t.status)?t.savings:0)}</td><td>${usd(['Settled','Redeemed'].includes(t.status)?t.revenue:0)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><h3>Your receipts will appear here.</h3><p>Try a fuel authorization or meal reward above.</p></div>'}</section>
  <section class="panel section-gap"><div class="panel-body"><div class="eyebrow">Revenue with aligned incentives</div><h2>Useful to the carrier. Sustainable for the product.</h2><div class="enterprise-checklist"><div><h3>Fuel network economics</h3><p>Illustrative 4¢ per settled gallon from a contracted fuel partner; 80 gallons = $3.20 gross platform commission. Refunds reverse it.</p></div><div><h3>Merchant-funded offers</h3><p>Meals, parking and maintenance referrals generate disclosed commissions. Offers are optional; recommendations must retain relevance and clear sponsorship labels.</p></div><div><h3>Credit, responsibly gated</h3><p>No assumed interest income. Issuer approval, underwriting, fraud controls, settlement costs and loss-sharing must be agreed before a Phase 5 pilot.</p></div></div></div></section>`;
}
export function benefitReview(action) {
  const copy={
    'reserve-fuel':['Reserve fuel credit?','Hold $350 for 100 gallons at $3.50/gallon. This reduces available demo credit but is not a settled charge. '],
    'settle-fuel':['Settle an 80-gallon partial fill?','Convert the $350 hold into $280 of fuel use and release $70. Record $24 modeled carrier savings and $3.20 modeled partner commission.'],
    'cancel-fuel':['Release the fuel authorization?','Release the entire $350 hold. No settled fuel use, carrier saving or platform revenue is recorded.'],
    'refund-fuel':['Refund the latest settled fuel purchase?','Reverse $280 of fuel use, $24 of carrier savings and $3.20 platform commission. '],
    'redeem-food':['Redeem a meal reward?','Use $15 from the available $30 merchant-funded reward balance. Record $1.50 modeled platform commission. '],
    'redeem-parking':['Redeem the parking offer?','Simulate a $20 merchant payment after a $5 discount, plus $1 partner commission to the platform. Fuel credit is unaffected.'],
    'redeem-maintenance':['Redeem the maintenance offer?','Simulate an $80 merchant payment after a $20 discount, plus $8 referral commission to the platform. Fuel credit is unaffected.'],
  }[action];
  return copy?{title:copy[0],body:`<div class="notice"><div>${copy[1]}</div></div>`}:null;
}
