import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
for(const directory of ['public','server','scripts','tests']) {
  for(const file of readdirSync(new URL('../'+directory+'/',import.meta.url)).filter(name=>/\.(m?js)$/.test(name))) {
    const result=spawnSync(process.execPath,['--check',new URL('../'+directory+'/'+file,import.meta.url).pathname],{stdio:'inherit'});
    if(result.status!==0)process.exit(result.status||1);
  }
}
const middleware=spawnSync(process.execPath,['--check',new URL('../middleware.js',import.meta.url).pathname],{stdio:'inherit'});
if(middleware.status!==0)process.exit(middleware.status||1);
console.log('Syntax checked: application, server, middleware, scripts and tests.');
