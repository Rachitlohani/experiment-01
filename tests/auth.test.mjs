import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, readdir } from 'node:fs/promises';
import { accessResponse } from '../server/auth.mjs';
import { createDevServer } from '../scripts/serve.mjs';
import middleware, { config } from '../middleware.js';
const env={DEMO_USERNAME:'test-reader',DEMO_PASSWORD:'test-only-secret:with-colon'};
const auth=(user=env.DEMO_USERNAME,password=env.DEMO_PASSWORD)=>'Basic '+Buffer.from(`${user}:${password}`).toString('base64');
test('missing credentials fail closed; valid basic auth grants access',async()=>{
  assert.equal((await accessResponse(null,{})).status,503);
  assert.equal((await accessResponse(auth(),{DEMO_USERNAME:env.DEMO_USERNAME})).status,503);
  assert.equal((await accessResponse(auth(),{DEMO_USERNAME:'bad:name',DEMO_PASSWORD:'value'})).status,503);
  assert.equal(await accessResponse(auth(),env),null);
});
test('missing, malformed and incorrect credentials are rejected without echoing secrets',async()=>{
  for(const header of [null,'','Basic !!!','Basic YQ==','Bearer token',auth('wrong'),auth(env.DEMO_USERNAME,'wrong'),'Basic '+('a'.repeat(5000))]){
    const response=await accessResponse(header,env);assert.equal(response.status,401);assert.match(response.headers.get('www-authenticate'),/^Basic/);assert.match(response.headers.get('cache-control'),/no-store/);assert.ok(!(await response.text()).includes(env.DEMO_PASSWORD));
  }
});
test('all routes including direct asset requests are gated at the local HTTP boundary',async t=>{
  const server=createDevServer(env);server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
  const root='http://127.0.0.1:'+server.address().port;
  for(const path of ['/','/index.html','/app.js','/data.js','/styles.css','/benefits.js','/missing.js','/milestones/releases']){
    const denied=await fetch(root+path);assert.equal(denied.status,401,path);assert.ok(!(await denied.text()).includes('<div id="app">'));
  }
  const allowed=await fetch(root+'/app.js',{headers:{Authorization:auth()}});assert.equal(allowed.status,200);assert.match(allowed.headers.get('cache-control'),/private, no-store/);
  assert.equal((await fetch(root+'/server/auth.mjs',{headers:{Authorization:auth()}})).status,404);
});
test('Vercel middleware protects every path and forwards only after valid auth',async()=>{
  const original={username:process.env.DEMO_USERNAME,password:process.env.DEMO_PASSWORD};
  try{
    process.env.DEMO_USERNAME=env.DEMO_USERNAME;process.env.DEMO_PASSWORD=env.DEMO_PASSWORD;
    assert.equal(config.matcher,'/:path*');
    const denied=await middleware(new Request('https://example.test/app.js'));assert.equal(denied.status,401);
    const allowed=await middleware(new Request('https://example.test/app.js',{headers:{Authorization:auth()}}));assert.equal(allowed.headers.get('x-middleware-next'),'1');assert.match(allowed.headers.get('cache-control'),/no-store/);
  }finally{if(original.username===undefined)delete process.env.DEMO_USERNAME;else process.env.DEMO_USERNAME=original.username;if(original.password===undefined)delete process.env.DEMO_PASSWORD;else process.env.DEMO_PASSWORD=original.password;}
});
test('public assets contain no credential configuration or client-side access bypass',async()=>{
  for(const name of await readdir(new URL('../public/',import.meta.url))){const content=await readFile(new URL('../public/'+name,import.meta.url),'utf8');assert.ok(!/DEMO_PASSWORD|DEMO_USERNAME|sessionStorage\.setItem\(['"]auth/.test(content),name);}
  const built=await readFile(new URL('../scripts/build.mjs',import.meta.url),'utf8');assert.ok(!built.includes('server/auth'));
});
