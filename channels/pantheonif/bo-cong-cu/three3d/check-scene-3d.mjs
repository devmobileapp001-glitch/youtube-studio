#!/usr/bin/env node
// check-scene-3d.mjs — Kiểm tra tĩnh scene Three.js 3D PantheonIF (0 dependencies)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function collectExports(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const names = new Set();
  for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const cleaned = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (cleaned) names.add(cleaned);
    }
  }
  return names;
}

const threeExports = collectExports(path.join(__dirname, 'three3d.js'));
const files = process.argv.slice(2);

if (files.length === 0) {
  console.log('Cách dùng: node check-scene-3d.mjs <file-scene.tsx|js> [...]');
  console.log(`Đã nạp ${threeExports.size} exports từ three3d.js.`);
  process.exit(0);
}

let errors = 0;
for (const f of files) {
  const abs = path.resolve(f);
  if (!fs.existsSync(abs)) {
    console.error(`[ERROR] Không tìm thấy file: ${f}`);
    errors++;
    continue;
  }
  const src = fs.readFileSync(abs, 'utf8');
  for (const m of src.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*three3d(?:\.js)?['"]/g)) {
    for (const item of m[1].split(',')) {
      const raw = item.trim().split(/\s+as\s+/)[0]?.trim();
      if (raw && !threeExports.has(raw)) {
        console.error(`[ERROR] ${f}: import '${raw}' không tồn tại trong three3d.js`);
        errors++;
      }
    }
  }
  if (/preserveDrawingBuffer\s*:\s*false/.test(src)) {
    console.error(`[ERROR] ${f}: preserveDrawingBuffer không được đặt false khi render Remotion/headless!`);
    errors++;
  }
  if (/requestAnimationFrame\s*\(/.test(src)) {
    console.warn(`[WARN] ${f}: Phát hiện requestAnimationFrame — với Remotion hãy render deterministically theo frame/fps!`);
  }
  if (/new\s+THREE\.BoxGeometry\s*\(/.test(src)) {
    console.warn(`[WARN] ${f}: Phát hiện THREE.BoxGeometry góc vuông thô — hãy dùng roundedBoxGeo() từ three3d.js để bo cạnh chi tiết!`);
  }
}

if (errors > 0) {
  console.error(`\nThất bại: phát hiện ${errors} lỗi.`);
  process.exit(1);
}
console.log(`PASS: Đã kiểm tra ${files.length} scene 3D (${threeExports.size} exports sẵn sàng).`);
