/**
 * rewrite_image_urls_to_cloudinary.mjs
 *
 * Rewrites all hardcoded image references in the repo to their Cloudinary URLs
 * using backend/data/cloudinary_manifest.json produced by migrate_images_to_cloudinary.mjs.
 *
 * - Unsplash URLs -> Cloudinary URLs (keeps `w=` width as a Cloudinary transformation when present)
 * - Local /public paths -> Cloudinary static URLs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(BACKEND_DIR, '..');
const MANIFEST_PATH = path.join(BACKEND_DIR, 'data', 'cloudinary_manifest.json');

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.expo', 'test-results', 'playwright-report', 'private_storage']);
const SKIP_PATHS = [path.join(BACKEND_DIR, 'data'), path.join(BACKEND_DIR, 'scripts')];
const SCAN_EXTS = /\.(ts|tsx|js|jsx|mjs|cjs|html|css|json|md)$/;

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const cloudName = manifest.cloudName;

// Aliases for two source URLs that 404 on Unsplash (already broken links in the repo)
if (manifest.unsplash['photo-1556911220-e15b29be8c8f'] && !manifest.unsplash['photo-1502005229762-ee1b2da9700d']) {
  manifest.unsplash['photo-1502005229762-ee1b2da9700d'] = manifest.unsplash['photo-1556911220-e15b29be8c8f'];
}
if (manifest.unsplash['photo-1585747860715-2ba37e788b70'] && !manifest.unsplash['photo-1585747860715']) {
  manifest.unsplash['photo-1585747860715'] = manifest.unsplash['photo-1585747860715-2ba37e788b70'];
}
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (SKIP_PATHS.some((skip) => p === skip || p.startsWith(skip + path.sep))) continue;
    if (e.isDirectory()) walk(p, out);
    else if (SCAN_EXTS.test(e.name) && e.name !== 'package-lock.json') out.push(p);
  }
  return out;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function withTransformation(cloudUrl, w) {
  // cloudUrl: https://res.cloudinary.com/<cloud>/image/upload/v123/folder/id.jpg
  const base = cloudUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto' + (w ? `,w_${w}` : '') + '/');
  return base;
}

const unsplashRe = /https:\/\/images\.unsplash\.com\/(photo-[a-z0-9-]+)(\?[^'"\s`)]*)?/gi;
const files = walk(REPO_ROOT);
let filesChanged = 0;
let totalRepl = 0;
let unmatchedUnsplash = new Set();

for (const file of files) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
  const original = text;

  // 1) Unsplash URLs
  text = text.replace(unsplashRe, (m, id, query) => {
    const entry = manifest.unsplash[id];
    if (!entry) {
      unmatchedUnsplash.add(id);
      return m;
    }
    const wMatch = query && query.match(/[?&]w=(\d+)/);
    const w = wMatch ? wMatch[1] : null;
    totalRepl++;
    return withTransformation(entry.cloudUrl, w);
  });

  // 2) Local public paths like 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301717/servicehub/static/services/ac-repair.jpg' (only quoted literals)
  for (const [relPath, entry] of Object.entries(manifest.local)) {
    const re = new RegExp(`(['"\`])${escapeRegExp(relPath)}(['"\`])`, 'g');
    text = text.replace(re, (m, q1, q2) => {
      totalRepl++;
      return `${q1}${entry.cloudUrl}${q2}`;
    });
  }

  if (text !== original) {
    fs.writeFileSync(file, text);
    filesChanged++;
    console.log(`  updated ${path.relative(REPO_ROOT, file)}`);
  }
}

console.log(`\n[Rewrite] filesChanged=${filesChanged} replacements=${totalRepl}`);
if (unmatchedUnsplash.size) console.log('[Rewrite] unmatched Unsplash ids:', [...unmatchedUnsplash]);
if (!cloudName) console.log('[Rewrite] warning: no cloudName in manifest');
