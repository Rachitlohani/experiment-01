import { cp, mkdir, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
await mkdir(resolve(root, 'dist'), { recursive: true });
for (const file of await readdir(resolve(root, 'public'))) {
  await cp(resolve(root, 'public', file), resolve(root, 'dist', file), { recursive: true });
}
const required = ['index.html', 'styles.css', 'app.js', 'model.js', 'data.js', 'icons.js'];
for (const name of required) if (!(await stat(resolve(root, 'dist', name))).size) throw Error(`Empty build file: ${name}`);
console.log('Built self-contained investor demo in dist/');
