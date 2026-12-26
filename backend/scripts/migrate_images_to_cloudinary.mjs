/**
 * migrate_images_to_cloudinary.mjs
 *
 * Scans the repository for hardcoded images (local files in web/public and
 * external Unsplash URLs), uploads them to the configured Cloudinary account,
 * and writes a manifest mapping original refs -> Cloudinary URLs.
 *
 * Usage (from repo root):
 *   node backend/scripts/migrate_images_to_cloudinary.mjs [--limit=N] [--only=local|unsplash]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(BACKEND_DIR, '..');

dotenv.config({ path: path.join(BACKEND_DIR, '.env') });

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error('[Cloudinary] Missing CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET in backend/.env');
  process.exit(1);
}

cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

const args = process.argv.slice(2);
const limitArg = args.find((a) => a.startsWith('--limit='));
const onlyArg = args.find((a) => a.startsWith('--only='));
const LIMIT = limitArg ? parseInt(limitArg.split('=')[1], 10) : Infinity;
const ONLY = onlyArg ? onlyArg.split('=')[1] : null;

const MANIFEST_PATH = path.join(BACKEND_DIR, 'data', 'cloudinary_manifest.json');
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.expo', 'test-results', 'playwright-report', 'private_storage']);
const SCAN_EXTS = /\.(ts|tsx|js|jsx|mjs|cjs|html|css|json|md)$/;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|svg|avif)$/i;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function loadManifest() {
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch {}
  }
  return { uploadedAt: null, cloudName, local: {}, unsplash: {} };
}

function saveManifest(manifest) {
  manifest.uploadedAt = new Date().toISOString();
  manifest.cloudName = cloudName;
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

function publicUrl(folder, publicIdWithExt) {
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/${folder}/${publicIdWithExt}`;
}

function collectLocalImages() {
  const publicDir = path.join(REPO_ROOT, 'web', 'public');
  const files = walk(publicDir).filter((f) => IMAGE_EXT.test(f));
  return files.map((file) => {
    const rel = path.relative(publicDir, file).split(path.sep).join('/');
    const ext = path.extname(rel).toLowerCase();
    const publicIdNoExt = rel.slice(0, -ext.length);
    const folder = 'servicehub/static';
    return {
      file,
      relUrl: '/' + rel,
      folder,
      publicId: publicIdNoExt,
      cloudUrl: publicUrl(folder, rel),
    };
  });
}

function collectUnsplashIds() {
  const files = walk(REPO_ROOT).filter((f) => SCAN_EXTS.test(f) && !f.endsWith('package-lock.json') && !f.includes(`${path.sep}backend${path.sep}data${path.sep}`));
  const ids = new Set();
  const re = /https:\/\/images\.unsplash\.com\/(photo-[a-z0-9-]+)/gi;
  for (const f of files) {
    let t;
    try { t = fs.readFileSync(f, 'utf8'); } catch { continue; }
    let m;
    while ((m = re.exec(t))) ids.add(m[1]);
  }
  return [...ids].sort();
}

async function uploadLocal(item) {
  const result = await cloudinary.uploader.upload(item.file, {
    folder: item.folder,
    public_id: item.publicId,
    overwrite: true,
    invalidate: true,
    resource_type: 'image',
  });
  return { url: result.secure_url, publicId: result.public_id, bytes: result.bytes };
}

async function uploadUnsplash(id) {
  const source = `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;
  const res = await fetch(source, { headers: { 'User-Agent': 'ServiceHub-Migration/1.0' } });
  if (!res.ok) throw new Error(`download failed (${res.status}) for ${source}`);
  const buf = Buffer.from(await res.arrayBuffer());
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'servicehub/catalog', public_id: id, overwrite: true, invalidate: true, resource_type: 'image' },
      (err, result) => {
        if (err || !result) return reject(err || new Error('upload_stream failed'));
        resolve({ url: result.secure_url, publicId: result.public_id, bytes: result.bytes });
      }
    );
    stream.end(buf);
  });
}

async function main() {
  const manifest = loadManifest();
  let uploaded = 0;
  let failed = 0;

  if (!ONLY || ONLY === 'local') {
    const localItems = collectLocalImages();
    console.log(`[Cloudinary] Found ${localItems.length} local images in web/public`);
    for (const item of localItems.slice(0, LIMIT)) {
      try {
        const res = await uploadLocal(item);
        manifest.local[item.relUrl] = { cloudUrl: res.url, publicId: res.publicId };
        uploaded++;
        console.log(`  OK ${item.relUrl} -> ${res.url} (${(res.bytes / 1024).toFixed(0)} KB)`);
      } catch (err) {
        failed++;
        console.error(`  FAIL ${item.relUrl}: ${err.message}`);
      }
      if (uploaded % 5 === 0) saveManifest(manifest);
    }
    saveManifest(manifest);
  }

  if (!ONLY || ONLY === 'unsplash') {
    const ids = collectUnsplashIds();
    console.log(`[Cloudinary] Found ${ids.length} unique Unsplash images`);
    for (const id of ids.slice(0, LIMIT)) {
      try {
        const res = await uploadUnsplash(id);
        manifest.unsplash[id] = { cloudUrl: res.url, publicId: res.publicId };
        uploaded++;
        console.log(`  OK ${id} -> ${res.url} (${(res.bytes / 1024).toFixed(0)} KB)`);
      } catch (err) {
        failed++;
        console.error(`  FAIL ${id}: ${err.message}`);
      }
      if (uploaded % 5 === 0) saveManifest(manifest);
    }
    saveManifest(manifest);
  }

  console.log(`\n[Cloudinary] Done. uploaded=${uploaded} failed=${failed}`);
  console.log(`[Cloudinary] Manifest: ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error('[Cloudinary] Migration failed:', err);
  process.exit(1);
});
