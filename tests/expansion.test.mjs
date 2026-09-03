import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planning, phases } from '../public/planning.js';
import { architecture, systemLayers, dataFlows } from '../public/system.js';
import { architectureView, drawArchitectureEdges } from '../public/diagram.js';
import { roadmapView, componentContent } from '../public/roadmap.js';
import { freshState, safeRestore, transition } from '../public/model.js';
import { shipperResults, bidEvidence } from '../public/shipper.js';
import { freshBenefits, benefitWallet, benefitTransition, restoreBenefits, benefitsView, benefitActions, benefitReview } from '../public/benefits.js';

test('six sequential releases use the requested 2/2/3/4/4/4-week schedule and five named roles',()=>{
  assert.deepEqual(phases.map(p=>p.duration),[2,2,3,4,4,4]);
  assert.deepEqual(phases.map(p=>p.startWeek),[1,3,5,8,12,16]);
  assert.deepEqual(phases.map(p=>p.endWeek),[2,4,7,11,15,19]);
  assert.equal(planning.people,5);assert.equal(phases.find(p=>p.kind==='lovable').endWeek,11);assert.equal(phases.find(p=>p.kind==='enterprise').endWeek,15);
  assert.ok(phases.every(p=>p.testing&&p.gate&&p.tech));
  const html=roadmapView('releases');assert.match(html,/~3 months to lovable/);assert.match(html,/underwriting/);assert.ok(!html.includes('6 engineers'));
  const css=readFileSync(new URL('../public/expansion.css',import.meta.url),'utf8');assert.match(css,/\.main \.phase-list\{display:flex;flex-direction:column/);
});
test('every layered component, connection and selected flow resolves to clickable details',()=>{
  const ids=new Set(architecture.map(n=>n.id));assert.equal(ids.size,architecture.length);
  assert.equal(systemLayers.length,6);
  for(const layer of systemLayers)for(const id of layer.ids)assert.ok(ids.has(id),id);
  for(const n of architecture){assert.ok(componentContent(n.id));for(const target of n.links)assert.ok(ids.has(target),`${n.id} -> ${target}`);}
  for(const [id,flow] of Object.entries(dataFlows)){
    const html=architectureView(id);assert.ok(!html.includes('undefined'));assert.match(html,new RegExp(`data-flow="${id}"`));
    for(const n of architecture)assert.ok(html.includes(`data-id="${n.id}"`),n.id);
    for(const [a,b,type] of flow.edges){assert.ok(ids.has(a)&&ids.has(b));assert.ok(['command','event','write','projection'].includes(type));}
    assert.ok(html.indexOf('architecture-notes')>html.indexOf('system-flow-detail'));
  }
  assert.match(componentContent('database').body,/PostgreSQL/);assert.match(componentContent('monorepo').body,/Turborepo/);assert.match(componentContent('booking').body,/single winner|one winner/i);
});
test('SVG connector geometry produces finite directed paths for each declared data handoff',()=>{
  const previous=globalThis.document;
  try {
    const svg={innerHTML:'',setAttribute(){}};
    const rects=new Map(architecture.map((n,i)=>[n.id,{left:20+(i%4)*180,right:170+(i%4)*180,top:20+Math.floor(i/4)*220,bottom:180+Math.floor(i/4)*220,width:150,height:160}]));
    const canvas={dataset:{flow:'tender'},scrollWidth:1000,scrollHeight:1700,getBoundingClientRect:()=>({left:0,top:0}),querySelector(selector){if(selector==='.system-layer-stack')return{getBoundingClientRect:()=>({right:800})};const id=selector.match(/"([^"]+)"/)?.[1];return rects.has(id)?{getBoundingClientRect:()=>rects.get(id)}:null;}};
    globalThis.document={getElementById:id=>id==='architecture-canvas'?canvas:svg};
    for(const [id,flow] of Object.entries(dataFlows)){canvas.dataset.flow=id;drawArchitectureEdges();assert.ok(!/NaN|undefined/.test(svg.innerHTML));assert.equal((svg.innerHTML.match(/marker-end=/g)||[]).length,flow.edges.length);}
  } finally {globalThis.document=previous;}
});
test('shipper outcomes use completed-load totals, show source evidence and support route filters',()=>{
  const state=freshState();assert.match(shipperResults(state),/\$320/);assert.match(shipperResults(state),/Next qualified bid/);
  const lane=shipperResults(state,'l1');assert.match(lane,/FC-1039/);assert.ok(!lane.includes('FC-1037'));assert.match(lane,/\$180/);
  const record=bidEvidence(state,'FC-1042');assert.match(record.body,/\$1,900/);assert.match(record.body,/No committed saving claimed/);
  assert.match(bidEvidence(state,'missing').body,/Comparison unavailable/);
  const booked=transition(state,'FC-1042','book',{carrierId:'c1',rate:1710});assert.match(bidEvidence(booked,'FC-1042').body,/\$190 modeled savings/);
});
test('fuel hold, partial settlement and refund balance exactly in integer cents',()=>{
  let state=freshBenefits();state=benefitTransition(state,'reserve-fuel');let w=benefitWallet(state);assert.equal(w.held,35000);assert.equal(w.limit-w.used-w.held,73000);
  state=benefitTransition(state,'settle-fuel');w=benefitWallet(state);assert.equal(w.held,0);assert.equal(w.used,70000);assert.equal(w.savings,2400);assert.equal(w.revenue,320);
  state=benefitTransition(state,'refund-fuel');w=benefitWallet(state);assert.equal(w.used,42000);assert.equal(w.savings,0);assert.equal(w.revenue,0);assert.equal(w.transactions[0].status,'Refunded');
  assert.throws(()=>benefitTransition(state,'refund-fuel'),/No settled/);
});
test('benefit guards prevent duplicate holds, settlement, redemption and limit overrun',()=>{
  let state=benefitTransition(freshBenefits(),'reserve-fuel');assert.throws(()=>benefitTransition(state,'reserve-fuel'),/already held/);
  state=benefitTransition(state,'cancel-fuel');assert.equal(benefitWallet(state).held,0);assert.throws(()=>benefitTransition(state,'settle-fuel'),/No held/);
  for(let i=0;i<3;i++){state=benefitTransition(state,'reserve-fuel');state=benefitTransition(state,'settle-fuel');}
  assert.throws(()=>benefitTransition(state,'reserve-fuel'),/Not enough/);assert.equal(benefitWallet(state).used,126000);
  state=benefitTransition(state,'redeem-food');assert.equal(benefitWallet(state).food,1500);assert.throws(()=>benefitTransition(state,'redeem-food'),/already been redeemed/);
});
test('optional merchant offers do not consume fuel credit or modify freight eligibility',()=>{
  const state=freshState();for(const action of ['redeem-food','redeem-parking','redeem-maintenance'])state.benefits=benefitTransition(state.benefits,action);
  const w=benefitWallet(state.benefits);assert.equal(w.used,42000);assert.equal(w.held,0);assert.equal(w.revenue,1050);assert.equal(w.savings,4000);assert.deepEqual(state.loads,freshState().loads);
  const booked=transition(state,'FC-1042','book',{carrierId:'c1',rate:1710});assert.equal(booked.loads[0].status,'Booked');
});
test('benefits survive refresh, reject poisoned history and reset without corrupting loads',()=>{
  const state=freshState();state.benefits=benefitTransition(state.benefits,'reserve-fuel');const restored=safeRestore(JSON.stringify(state));assert.deepEqual(restored.benefits,state.benefits);
  assert.deepEqual(restoreBenefits({events:['settle-fuel']}),freshBenefits());assert.deepEqual(restoreBenefits({events:['<script>']}),freshBenefits());assert.deepEqual(restoreBenefits({events:Array(101).fill('reserve-fuel')}),freshBenefits());
  state.benefits={events:['bad']};assert.deepEqual(safeRestore(JSON.stringify(state)).benefits,freshBenefits());
  delete state.benefits;assert.deepEqual(safeRestore(JSON.stringify(state)).benefits,freshBenefits());
});
test('all benefit actions have confirmation copy and a clean benefits view',()=>{
  for(const action of benefitActions)assert.ok(benefitReview(action));assert.equal(benefitReview('invalid'),null);
  const html=benefitsView(freshBenefits());assert.match(html,/gross partner commission/);assert.match(html,/Keep more of what you earn/);assert.match(html,/Revenue with aligned incentives/);assert.ok(!html.includes('undefined'));
});
