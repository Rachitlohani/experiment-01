import test from 'node:test';
import assert from 'node:assert/strict';

// Lightweight non-browser rendering smoke tests. These intentionally do not claim
// visual, accessibility-tree, or real-browser E2E coverage.
const listeners={},windowListeners={},storage=new Map();
const classes=new Set();
const makeElement=()=>({innerHTML:'',textContent:'',style:{},isConnected:true,focus(){},click(){},setAttribute(){},setSelectionRange(){},classList:{add(){},remove(){},toggle(){}}});
const app=makeElement(),main=makeElement(),toast=makeElement();
const modal={...makeElement(),open:false,showModal(){this.open=true;},close(){this.open=false;},addEventListener(){},querySelector(s){return s.includes('book-carrier')?{value:'c1',dataset:{rate:'1710'}}:makeElement();},querySelectorAll(){return [];}};
globalThis.document={querySelector(s){return {'#app':app,'#modal':modal,'#toast':toast,'#main':main}[s]||makeElement();},activeElement:makeElement(),title:'',body:{classList:{contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c),toggle(c,force){const value=force??!classes.has(c);if(value)classes.add(c);else classes.delete(c);return value;}}},addEventListener(name,handler){listeners[name]=handler;},getElementById(){return {scrollIntoView(){}};},createElement:makeElement};
globalThis.window={addEventListener(name,handler){windowListeners[name]=handler;},scrollTo(){}};
globalThis.location={hash:'#/overview'};
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});
globalThis.requestAnimationFrame=fn=>fn();
globalThis.setTimeout=()=>0;
globalThis.clearTimeout=()=>{};
await import('../public/app.js');
function visit(path){location.hash='#/'+path;windowListeners.hashchange();return app.innerHTML;}
function click(action,extra={}){listeners.click({target:{closest:()=>({dataset:{action,...extra},setAttribute(){}})}});}
test('every workspace and milestone subview renders without runtime errors',()=>{for(const path of ['overview','loads','network','carriers','compliance','payments','carrier','milestones/releases','milestones/architecture','milestones/client','milestones/monitoring','milestones/releases/phase-5']){const html=visit(path);assert.ok(html.length>2000,path);assert.ok(!html.includes('undefined'),path);assert.match(html,/Investor prototype/);}});
test('every load detail tab renders for all demo statuses',()=>{for(const id of ['FC-1042','FC-1041','FC-1040','FC-1039','FC-1038','FC-1037','FC-1036']){visit('loads/'+id);for(const tab of ['Overview','Tracking','Documents','Decision record']){click('detail-tab',{tab});assert.ok(!app.innerHTML.includes('undefined'),`${id}/${tab}`);assert.ok(app.innerHTML.includes(id));}}});
test('unknown route and load return a helpful recovery view',()=>{assert.match(visit('unknown'),/This route isn’t/);assert.match(visit('loads/missing'),/That load isn’t/);});
test('architecture node click opens and links detailed technology panels',()=>{visit('milestones/architecture');click('component',{id:'orchestrator'});assert.equal(modal.open,true);assert.match(modal.innerHTML,/Temporal Cloud/);assert.match(modal.innerHTML,/When something fails/);assert.match(modal.innerHTML,/Connected components/);click('component',{id:'database'});assert.match(modal.innerHTML,/PostgreSQL/);click('close');assert.equal(modal.open,false);});
test('booking confirmation advances shared state across loads and payments',()=>{visit('loads/FC-1042');click('confirm-book',{id:'FC-1042'});assert.equal(modal.open,true);assert.match(modal.innerHTML,/Confirm simulated booking/);click('execute-book',{id:'FC-1042'});assert.equal(modal.open,false);assert.match(app.innerHTML,/Ready for pickup/);for(const action of ['pickup','deliver','pay']){click('confirm-'+action,{id:'FC-1042'});click('execute-'+action,{id:'FC-1042'});}assert.match(app.innerHTML,/Delivered. Documented. Paid/);assert.match(visit('payments'),/FC-1042/);});
test('pause modal blocks booking and reset returns to initial scenario',()=>{visit('network');click('toggle-pause');click('apply-pause');visit('loads/FC-1036');click('confirm-book',{id:'FC-1036'});assert.match(modal.innerHTML,/New bookings are paused/);click('close');click('reset');click('apply-reset');assert.match(app.innerHTML,/Good freight. Less friction/);visit('loads/FC-1042');assert.match(app.innerHTML,/Book qualified carrier/);});
test('monitoring drill has warning and recoverable states',()=>{visit('milestones/monitoring');click('drill');assert.match(app.innerHTML,/Owner assigned/);click('drill-recover');assert.match(app.innerHTML,/Recovered. Evidence retained/);});
test('filter controls select scenarios and show useful empty states',()=>{visit('loads');click('load-filter',{filter:'Paid'});assert.match(app.innerHTML,/FC-1037/);assert.ok(!app.innerHTML.includes('href="#/loads/FC-1042"'));click('clear-filters');assert.match(app.innerHTML,/FC-1042/);visit('carriers');click('carrier-filter',{filter:'Blocked'});assert.match(app.innerHTML,/Summit Roadways/);});
