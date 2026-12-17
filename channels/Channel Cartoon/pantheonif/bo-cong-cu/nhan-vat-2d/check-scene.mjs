#!/usr/bin/env node
// check-scene.mjs — Kiểm tra nhanh file cảnh 2D PantheonIF trước khi render (0 dependency, chạy < 0.2s)
// Dùng: node channels/pantheonif/bo-cong-cu/nhan-vat-2d/check-scene.mjs <file1> [file2 ...]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseExports(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const names = new Set();
  for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const clean = part.trim();
      if (!clean) continue;
      const asMatch = clean.match(/\bas\s+([A-Za-z0-9_$]+)/);
      names.add(asMatch ? asMatch[1] : clean.split(/\s+/)[0]);
    }
  }
  return names;
}

const CHAR2D_EXPORTS = parseExports(path.join(__dirname, 'char2d.js'));
const CAM2D_EXPORTS = parseExports(path.join(__dirname, 'cam2d.js'));

const files = process.argv.slice(2);
if (!files.length) {
  console.log('Cách dùng: node check-scene.mjs <file-scene.js|tsx> [...]');
  console.log(`Đã nạp ${CHAR2D_EXPORTS.size} exports từ char2d.js và ${CAM2D_EXPORTS.size} exports từ cam2d.js.`);
  process.exit(0);
}

let totalErrors = 0;
let totalWarns = 0;

for (const file of files) {
  const abs = path.resolve(file);
  if (!fs.existsSync(abs)) {
    console.error(`[ERROR] Không tìm thấy file: ${file}`);
    totalErrors++;
    continue;
  }
  const src = fs.readFileSync(abs, 'utf8');
  const errors = [];
  const warns = [];

  // 1. Kiểm tra mọi named import từ char2d / cam2d có tồn tại thật không
  for (const m of src.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    const mod = m[2];
    const exportSet = /(?:^|\/)char2d(?:\.js)?$/.test(mod)
      ? CHAR2D_EXPORTS
      : /(?:^|\/)cam2d(?:\.js)?$/.test(mod)
        ? CAM2D_EXPORTS
        : null;
    if (!exportSet) continue;
    for (const raw of m[1].split(',')) {
      const tok = raw.trim().replace(/^type\s+/, '');
      if (!tok) continue;
      const orig = tok.split(/\s+as\s+/)[0].trim();
      if (orig && !exportSet.has(orig)) {
        errors.push(`Import không tồn tại "${orig}" từ "${mod}" — tra lại references/API-NHANH.md`);
      }
    }
  }

  // 2. Cấm dùng ảnh tĩnh cho hiệu ứng & hiện tượng (Gatekeeper #6)
  const vfxImgRe = /['"][^'"]*(?:fire|flame|lightning|thunder|magic|aura|wind|smoke|spark|glow|beam|portal|explosion|lua|sam-set|phep-thuat|gio)[^'"]*\.(?:png|jpe?g|webp|gif)['"]/gi;
  for (const m of src.matchAll(vfxImgRe)) {
    errors.push(`Gatekeeper #6 — Cấm dùng ảnh tĩnh cho hiệu ứng/hiện tượng: ${m[0]} (phải vẽ vector động bằng Canvas)`);
  }

  // 3. Bảo vệ thiết kế BO đã chốt cố định (05/12)
  if (/\{\s*\.\.\.\s*BO\b[^}]*(?:DARK_HEAD|hair\s*:\s*(?:null|false|['"](?:short|none)['"]))/.test(src)) {
    errors.push('Gatekeeper #5 — Không được ghi đè thiết kế BO đã chốt (tóc anime xanh #253b68 + da kem nâu sáng)');
  }

  // 4. Ngồi ghế/bàn phải dùng sitFit / drawSeated (Gatekeeper #4)
  if (/\bsitPose\s*\(/.test(src) && !/\b(?:drawSeated|sitFit)\b/.test(src)) {
    warns.push('Gatekeeper #4 — Dùng sitPose() nhưng chưa thấy drawSeated/sitFit (dễ lỗi lệch hông hoặc xuyên bàn/ghế)');
  }

  // 5. Tránh nhân vật đứng đơ bất động khi dựng cảnh động (Gatekeeper #7)
  if (/\bperson\s*\(/.test(src) && !/Sheet|Preview|Catalog/i.test(path.basename(file))) {
    if (!/\b(?:breathe|blinkWave|anim8|walkPose|crowdAct)\b/.test(src)) {
      warns.push('Gatekeeper #7 — Cảnh có gọi person() nhưng chưa thấy breathe/blinkWave/anim8/walkPose (tránh đứng yên đơ chờ thoại)');
    }
  }

  // 6. Kiểm tra trần kích cỡ H ở cảnh thường (không phải close-up)
  const bigH = [...src.matchAll(/\bH\s*:\s*(\d{3,})/g)].map(m => Number(m[1])).filter(v => v > 165);
  if (bigH.length && !/cameraDOF|close|Sheet|Preview/i.test(src)) {
    warns.push(`Trần kích cỡ: phát hiện H=${Math.max(...bigH)} > 162 mà không có cameraDOF/cận cảnh (kiểm tra quy tắc ~30% khung)`);
  }

  if (!errors.length && !warns.length) {
    console.log(`[PASS] ${file}`);
  } else {
    console.log(`\n=== ${file} ===`);
    for (const e of errors) console.error(`  [ERROR] ${e}`);
    for (const w of warns) console.warn(`  [WARN]  ${w}`);
  }
  totalErrors += errors.length;
  totalWarns += warns.length;
}

console.log(`\nTổng kết: ${totalErrors} lỗi (ERROR), ${totalWarns} cảnh báo (WARN).`);
process.exit(totalErrors > 0 ? 1 : 0);
