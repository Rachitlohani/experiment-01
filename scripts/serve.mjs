import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from 'node:process';
import { accessResponse, privateHeaders } from '../server/auth.mjs';
// Normalize away the URL's trailing separator before comparing resolved paths.
const root = resolve(fileURLToPath(new URL('../public/', import.meta.url)));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
export function createDevServer(env=process.env) {
  return createServer(async (req, res) => {
  try {
    const denial=await accessResponse(req.headers.authorization,env);
    if(denial){res.writeHead(denial.status,Object.fromEntries(denial.headers));res.end(await denial.text());return;}
    for(const [name,value] of Object.entries(privateHeaders))res.setHeader(name,value);
    const path = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    const target = path === root ? resolve(root, 'index.html') : path;
    const bytes = await readFile(target);
    res.writeHead(200, { 'Content-Type': mime[extname(target)] || 'application/octet-stream' });
    res.end(bytes);
  } catch { res.writeHead(404).end('Not found'); }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { loadEnvFile(resolve(root,'../.env.local')); } catch(error) { if(error.code!=='ENOENT')throw error; }
  if(!process.env.DEMO_USERNAME||!process.env.DEMO_PASSWORD)console.error('Access setup needed: set DEMO_USERNAME and DEMO_PASSWORD in .env.local or your environment. The server stays locked until configured.');
  const port = Number(process.env.PORT || 3000);
  const server = createDevServer();
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE'
      ? `Port ${port} is already in use. Stop the other server or run PORT=3001 npm run dev.`
      : `Could not start the demo: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => console.log(`Workspace: http://localhost:${server.address().port}\nOpen that URL and sign in. Keep this terminal running; press Ctrl+C to stop.`));
}
