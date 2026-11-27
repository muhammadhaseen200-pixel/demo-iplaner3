#!/usr/bin/env node
/**
 * Downloads all verified Sketchfab iPhone .glb models into `public/models/<uid>.glb`.
 * Requires a Sketchfab API Token:
 *   SKETCHFAB_API_TOKEN=your_token node scripts/download-sketchfab.mjs
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const token = process.env.SKETCHFAB_API_TOKEN;
if (!token) {
  console.error(
    'Missing SKETCHFAB_API_TOKEN environment variable.\n' +
      'Get your free personal token at https://sketchfab.com/settings/password and run:\n' +
      '  SKETCHFAB_API_TOKEN=xxx node scripts/download-sketchfab.mjs'
  );
  process.exit(1);
}

const productsSrc = fs.readFileSync(path.resolve('src/data/products.ts'), 'utf8');
const uidMatches = [...productsSrc.matchAll(/sketchfabUid:\s*'([a-f0-9]+)'/g)].map((m) => m[1]);
const uniqueUids = [...new Set(uidMatches)];

const outDir = path.resolve('public/models');
fs.mkdirSync(outDir, { recursive: true });

console.log(`Found ${uniqueUids.length} Sketchfab models. Downloading into ${outDir}...`);

for (const uid of uniqueUids) {
  const destGlb = path.join(outDir, `${uid}.glb`);
  if (fs.existsSync(destGlb) && fs.statSync(destGlb).size > 10000) {
    console.log(`[skip] ${uid}.glb already exists`);
    continue;
  }

  try {
    const metaRes = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, {
      headers: { Authorization: `Token ${token}` },
    });
    if (!metaRes.ok) {
      console.error(`[fail] ${uid}: HTTP ${metaRes.status} ${await metaRes.text()}`);
      continue;
    }
    const meta = await metaRes.json();
    const glbInfo = meta.glb || meta.gltf;
    if (!glbInfo?.url) {
      console.error(`[skip] ${uid}: no GLB/GLTF archive URL returned`);
      continue;
    }

    const binRes = await fetch(glbInfo.url);
    if (!binRes.ok) {
      console.error(`[fail] ${uid}: archive HTTP ${binRes.status}`);
      continue;
    }

    const buf = Buffer.from(await binRes.arrayBuffer());
    if (meta.glb?.url && buf.slice(0, 4).toString() === 'glTF') {
      fs.writeFileSync(destGlb, buf);
      console.log(`[ok]   ${uid}.glb (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
    } else {
      const tmpZip = path.join(outDir, `${uid}.zip`);
      fs.writeFileSync(tmpZip, buf);
      execSync(`unzip -o -q "${tmpZip}" -d "${outDir}/${uid}_tmp"`, { stdio: 'inherit' });
      fs.rmSync(tmpZip, { force: true });
      console.log(`[ok]   extracted ${uid} into public/models/${uid}_tmp`);
    }
  } catch (err) {
    console.error(`[err]  ${uid}:`, err);
  }
}
