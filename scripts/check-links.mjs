// Checks that every internal link, asset and #anchor in dist/ exists.
// Run after a build, with the same BASE_PATH. External links are not fetched.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = 'dist';
const base = (process.env.BASE_PATH ?? '/').replace(/\/$/, '');
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const ids = (file) => new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const errors = [];
let checked = 0;

for (const page of pages) {
  const file = join(dist, page);
  const html = readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
  const pagePath = `${base}/${relative(dist, file).split(sep).join('/')}`.replace(/index\.html$/, '');
  for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const target = new URL(link.replaceAll('&amp;', '&'), `http://site.invalid${pagePath}`);
    if (target.host !== 'site.invalid') continue; // external, mailto: and so on
    checked++;
    const path = decodeURIComponent(target.pathname);
    if (base && !path.startsWith(`${base}/`)) {
      errors.push(`${page}: ${link} is outside the base path ${base}`);
      continue;
    }
    let found = join(dist, path.slice(base.length));
    if (existsSync(found) && statSync(found).isDirectory()) found = join(found, 'index.html');
    if (!existsSync(found)) errors.push(`${page}: ${link} does not exist`);
    else if (target.hash && found.endsWith('.html') && !ids(found).has(decodeURIComponent(target.hash.slice(1)))) {
      errors.push(`${page}: ${link} has no matching anchor`);
    }
  }
}

if (!checked) errors.push('no internal links found; was the site built?');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`link check passed (${checked} links in ${pages.length} pages)`);
