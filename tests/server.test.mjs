import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { createDevServer } from '../scripts/serve.mjs';

function get(port, path) {
  return new Promise((resolve, reject) => {
    const req = request({ hostname: '127.0.0.1', port, path, headers:{Authorization:'Basic '+Buffer.from('test-reader:test-secret').toString('base64')} }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'], body }));
    });
    req.setTimeout(3000, () => req.destroy(new Error('Local server request timed out')));
    req.on('error', reject);
    req.end();
  });
}

test('local dev server serves the app and protects paths outside public', async t => {
  const server = createDevServer({DEMO_USERNAME:'test-reader',DEMO_PASSWORD:'test-secret'});
  t.after(() => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  for (const [path, mime, fragment] of [
    ['/', 'text/html', '<div id="app">'],
    ['/index.html', 'text/html', '<div id="app">'],
    ['/app.js', 'text/javascript', "import { icon }"],
    ['/styles.css', 'text/css', '@import'],
    ['/roadmap.js', 'text/javascript', 'roadmapView'],
    ['/diagram.js', 'text/javascript', 'architectureView'],
    ['/benefits.js', 'text/javascript', 'benefitWallet'],
    ['/shipper.js', 'text/javascript', 'shipperResults'],
    ['/system.js', 'text/javascript', 'systemLayers'],
    ['/planning.js', 'text/javascript', 'lovableWeek'],
    ['/expansion.css', 'text/css', '.system-node'],
    ['/favicon.svg', 'image/svg+xml', '<svg'],
    ['/app.js?v=1', 'text/javascript', "import { icon }"],
  ]) {
    await t.test(`GET ${path} returns the expected asset`, async () => {
      const result = await get(port, path);
      assert.equal(result.status, 200);
      assert.equal(result.type, mime);
      assert.ok(result.body.includes(fragment));
    });
  }
  await t.test('missing asset returns 404', async () => {
    assert.equal((await get(port, '/missing.js')).status, 404);
  });
  await t.test('encoded traversal cannot read repository files', async () => {
    const result = await get(port, '/..%2Fpackage.json');
    assert.equal(result.status, 403);
    assert.ok(!result.body.includes('scripts'));
  });
});
