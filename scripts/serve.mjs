import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
// Normalize away the URL's trailing separator before comparing resolved paths.
const root = resolve(fileURLToPath(new URL('../public/', import.meta.url)));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
export function createDevServer() {
  return createServer(async (req, res) => {
  try {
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
  const port = Number(process.env.PORT || 3000);
  const server = createDevServer();
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE'
      ? `Port ${port} is already in use. Stop the other server or run PORT=3001 npm run dev.`
      : `Could not start the demo: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(port, () => console.log(`Demo ready: http://localhost:${server.address().port}\nOpen that URL in your browser. Keep this terminal running; press Ctrl+C to stop.`));
}
