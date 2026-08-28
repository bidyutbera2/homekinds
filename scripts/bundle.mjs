/* Copies the shippable files into dist/ for Cloudflare.
   Everything else (src, config, node_modules) stays out of the deploy.
   Uses a manual walk rather than cpSync, which tries to clone file modes and
   fails on some mounted/network filesystems. */
import { readdirSync, mkdirSync, copyFileSync, rmSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const SHIP = [
  'index.html',
  'listing.html',
  'details.html',
  'business.html',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'assets',
  'css',
  'js',
];

const OUT = 'dist';
let files = 0;

const copy = (src, dest) => {
  if (statSync(src).isDirectory()) {
    mkdirSync(dest, { recursive: true });
    for (const entry of readdirSync(src)) copy(join(src, entry), join(dest, entry));
  } else {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(src, dest);
    files++;
  }
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const item of SHIP) {
  if (!existsSync(item)) {
    console.warn(`skipped (missing): ${item}`);
    continue;
  }
  copy(item, join(OUT, item));
}

console.log(`bundled ${files} files into ${OUT}/`);
