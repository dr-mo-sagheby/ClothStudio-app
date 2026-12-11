// کپی فایل‌های وب در پوشه public برای ساخت اندروید (Capacitor)
import { existsSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = path.join(root, 'public');

if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const entries = ['index.html', 'styles.css', 'icon.svg', 'manifest.webmanifest', 'sw.js'];
for (const name of entries) {
  const src = path.join(root, name);
  if (existsSync(src)) cpSync(src, path.join(out, name));
}

const srcDir = path.join(root, 'src');
if (existsSync(srcDir)) cpSync(srcDir, path.join(out, 'src'), { recursive: true });

console.log(`copied web app to ${out}`);
