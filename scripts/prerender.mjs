import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, '.ssr');
const htmlPath = path.join(distDir, 'index.html');
const ssrEntry = path.join(ssrDir, 'entry-server.js');

if (!fs.existsSync(ssrEntry)) {
  console.error('[prerender] SSR bundle not found at', ssrEntry);
  process.exit(1);
}

const { render } = await import(pathToFileURL(ssrEntry).href);
const html = fs.readFileSync(htmlPath, 'utf8');
const appHtml = render();

if (!html.includes('<div id="root"></div>')) {
  console.error('[prerender] Could not find <div id="root"></div> placeholder in dist/index.html');
  process.exit(1);
}

const output = html.replace(
  '<div id="root"></div>',
  `<div id="root">${appHtml}</div>`
);

fs.writeFileSync(htmlPath, output, 'utf8');
console.log(`[prerender] Injected ${appHtml.length.toLocaleString()} chars of static HTML into dist/index.html`);
