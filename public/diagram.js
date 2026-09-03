import { architecture, systemLayers, dataFlows as flowDefinitions } from './system.js';
import { icon } from './icons.js';
const dataFlows=Object.entries(flowDefinitions).map(([id,flow])=>({id,...flow}));

export function architectureView(flowId='tender') {
  const flow=dataFlows.find(f=>f.id===flowId)||dataFlows[0];
  const active=new Set(flow.edges.flatMap(([a,b])=>[a,b]));
  const box=id=>{const n=architecture.find(n=>n.id===id);return `<button class="system-node ${active.has(id)?'in-flow':''}" data-action="component" data-id="${id}" data-component-id="${id}">${icon(n.icon)}<strong>${n.name}</strong><span>${n.tech}</span><small>${n.phase} · Inspect ${icon('arrow')}</small></button>`;};
  return `<div class="architecture-heading section-gap"><div><div class="eyebrow">One monorepo. Independent domain services.</div><h2>The whole system, layer by layer.</h2><p class="subtle">PostgreSQL is the system of record. TMS tenders enter at the top; events, evidence and results travel through explicit boundaries.</p></div></div>
  <section class="panel system-diagram"><div class="panel-head"><div><h3>Follow the data</h3><p>Choose a journey. Select any component for technology, responsibility, inputs, outputs and failure behavior.</p></div></div><div class="system-flow-tabs" aria-label="Architecture data flows">${dataFlows.map(f=>`<button class="btn ${flow.id===f.id?'primary':''}" data-action="architecture-flow" data-id="${f.id}" aria-pressed="${flow.id===f.id}">${f.name}</button>`).join('')}</div><div class="system-flow-summary"><strong>${flow.name}</strong><p>${flow.summary}</p><div class="system-legend"><span><i></i>Command / request</span><span><i class="event"></i>Durable event</span><span><i class="projection"></i>Write / read projection</span></div></div>
  <div class="system-scroll" tabindex="0" role="region" aria-label="Layered architecture; scroll horizontally on small screens"><div class="system-canvas" id="architecture-canvas" data-flow="${flow.id}"><svg id="architecture-edges" class="system-edges" aria-hidden="true"></svg><div class="system-layer-stack">${systemLayers.map((layer,i)=>`<section class="system-layer layer-${layer.tone}"><header><span class="phase-number">0${i+1}</span><div><h3>${layer.label.split(' / ')[1]}</h3><p>${layer.caption}</p></div></header><div class="system-node-grid">${layer.ids.map(box).join('')}</div></section>`).join('')}</div><aside class="system-rails"><button class="system-rail" data-action="component" data-id="identity">${icon('lock')}<strong>Security & governance</strong><span>Tenant boundaries<br>Identity & access<br>Policy versions<br>Audit & retention</span></button><button class="system-rail" data-action="component" data-id="observability">${icon('chart')}<strong>Observability & operations</strong><span>Traces · logs · metrics<br>Data freshness<br>Financial invariants<br>SLOs & runbooks</span></button></aside></div></div>
  <details class="system-flow-detail"><summary>Read the exact data handoffs</summary><ol>${flow.edges.map(([from,to,type])=>`<li><button class="text-button" data-action="component" data-id="${from}">${architecture.find(n=>n.id===from).name}</button><span> → ${type} → </span><button class="text-button" data-action="component" data-id="${to}">${architecture.find(n=>n.id===to).name}</button></li>`).join('')}</ol></details></section>
  <div class="architecture-notes section-gap"><section class="action-card"><div class="eyebrow">The most important boundary</div><h2>The browser never commits the load.</h2><p>The booking service owns one winner in its PostgreSQL transaction. Temporal coordinates the external handoffs. It cannot make another company’s TMS part of our transaction.</p><button class="btn gold" data-action="component" data-id="booking">Inside the booking domain ${icon('arrow')}</button></section><section class="panel"><div class="panel-body"><div class="eyebrow">Monorepo ≠ monolith</div><h2>Own the domain. Share the contracts.</h2><p>Web and mobile apps, independently deployable services, and shared UI/API/telemetry packages live in one pnpm/Turborepo repository.</p><p>Each service owns its PostgreSQL schema, credentials and migrations. No cross-service database writes. A shared cluster is a deliberate early-stage failure boundary, not infinite isolation.</p><button class="text-button" data-action="component" data-id="monorepo">Explore deployment boundaries ${icon('arrow')}</button></div></section><section class="panel"><div class="panel-body"><div class="eyebrow">Three kinds of truth</div><h2>Decisions, views, evidence.</h2><p><strong>Command result:</strong> an authoritative, idempotent domain decision.</p><p><strong>Live projection:</strong> a fast, possibly delayed view, always timestamped.</p><p><strong>Audit evidence:</strong> policy version, source bid, actor and outcome retained independently of sampled logs.</p><button class="text-button" data-action="component" data-id="pipeline">Inspect the data pipeline ${icon('arrow')}</button></div></section></div>`;
}

// Native buttons remain the accessible source of truth; this SVG only adds visual connectors.
export function drawArchitectureEdges() {
  const canvas=document.getElementById('architecture-canvas');
  const svg=document.getElementById('architecture-edges');
  if(!canvas?.querySelector||!canvas.getBoundingClientRect||!svg)return;
  const flow=dataFlows.find(f=>f.id===canvas.dataset.flow)||dataFlows[0];
  const bounds=canvas.getBoundingClientRect();
  svg.setAttribute('viewBox',`0 0 ${canvas.scrollWidth} ${canvas.scrollHeight}`);
  const colors={command:'#8a713b',event:'#548373',write:'#657b9a',projection:'#657b9a'};
  svg.innerHTML=`<defs>${Object.entries(colors).map(([type,color])=>`<marker id="arrow-${type}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="${color}"/></marker>`).join('')}</defs>`+flow.edges.map(([from,to,type],i)=>{
    const a=canvas.querySelector(`[data-component-id="${from}"]`)?.getBoundingClientRect();
    const b=canvas.querySelector(`[data-component-id="${to}"]`)?.getBoundingClientRect();
    if(!a||!b)return '';
    const sameRow=Math.abs(a.top-b.top)<8;
    let d;
    if(sameRow){const x1=a.left-bounds.left+a.width*.5,x2=b.left-bounds.left+b.width*.5,y1=a.bottom-bounds.top,y2=b.bottom-bounds.top,bus=Math.max(y1,y2)+10;d=`M${x1},${y1} V${bus} H${x2} V${y2}`;}
    else {const down=b.top>a.top,x1=a.left-bounds.left+a.width*.5,x2=b.left-bounds.left+b.width*.5,y1=(down?a.bottom:a.top)-bounds.top,y2=(down?b.top:b.bottom)-bounds.top;const offset=12+(i%3)*5;const gutter=canvas.querySelector('.system-layer-stack').getBoundingClientRect().right-bounds.left+8+(i%5)*4;d=`M${x1},${y1} V${y1+(down?offset:-offset)} H${gutter} V${y2+(down?-offset:offset)} H${x2} V${y2}`;}
    return `<path d="${d}" fill="none" stroke="${colors[type]}" stroke-width="1.5" ${type==='event'?'stroke-dasharray="5 4"':''} marker-end="url(#arrow-${type})" opacity=".7"/>`;
  }).join('');
}
