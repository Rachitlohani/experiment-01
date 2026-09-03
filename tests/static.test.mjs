import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
test('all local module, stylesheet, and HTML asset references exist',async()=>{const dir=resolve(root,'public');for(const f of await readdir(dir)){if(!/\.(js|css|html)$/.test(f))continue;const source=await readFile(resolve(dir,f),'utf8');const refs=[...source.matchAll(/(?:from\s*|@import\s+url\(|(?:src|href)=)["'](\.\/?[^"']+)["']/g)].map(m=>m[1]);for(const ref of refs)assert.ok((await stat(resolve(dirname(resolve(dir,f)),ref))).isFile(),`${f} -> ${ref}`);}});
test('deployment has deterministic locked dependency build and safe public output',async()=>{const v=JSON.parse(await readFile(resolve(root,'vercel.json'),'utf8'));assert.equal(v.framework,null);assert.equal(v.outputDirectory,'dist');assert.ok(v.buildCommand.includes('npm test'));assert.equal(v.installCommand,'npm ci --ignore-scripts');});
test('public assets have no source decks, credentials, server API calls, or camera requests',async()=>{const files=await readdir(resolve(root,'public'));assert.ok(!files.some(f=>/\.pdf$|\.env/.test(f)));const source=await readFile(resolve(root,'public/app.js'),'utf8');assert.ok(!/fetch\(|getUserMedia|getCurrentPosition/.test(source));assert.ok(source.includes('escapeHTML'));});
