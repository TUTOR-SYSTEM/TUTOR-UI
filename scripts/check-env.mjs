#!/usr/bin/env node
/**
 * Kiểm tra docker.env của ui trước khi chạy `docker compose up`.
 *
 * Cách dùng: node scripts/check-env.mjs [--env-file docker.env]
 *
 * ui chỉ có biến NEXT_PUBLIC_API_URL (được "đóng" vào bundle lúc build, URL mà trình duyệt gọi tới).
 * docker.env của ui là tùy chọn (compose đặt required: false), nên thiếu file chỉ cảnh báo
 * và compose dùng giá trị mặc định.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';

const args = process.argv.slice(2);
let file = 'docker.env';
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-h' || a === '--help') {
    process.stdout.write('Cách dùng: node scripts/check-env.mjs [--env-file <path>]\n');
    process.exit(0);
  }
  if (a === '--env-file' || a === '-f') file = args[++i] ?? file;
  else if (!a.startsWith('-')) file = a;
}

const path = resolve(process.cwd(), file);
const shown = relative(process.cwd(), path) || path;
const values = new Map();
if (existsSync(path)) {
  for (const raw of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(raw);
    if (!m || raw.trim().startsWith('#')) continue;
    let v = m[2].trim();
    if (/^["']/.test(v)) {
      const end = v.indexOf(v[0], 1);
      v = end === -1 ? v.slice(1) : v.slice(1, end);
    } else {
      const c = v.indexOf(' #');
      if (c !== -1) v = v.slice(0, c).trim();
    }
    values.set(m[1], v);
  }
}
const get = (k) => (process.env[k]?.trim() || values.get(k) || '').trim();

const errors = [];
const warnings = [];
if (!existsSync(path)) {
  warnings.push(`${shown} không tồn tại — dùng giá trị mặc định (cp docker.env.example docker.env)`);
}

const api = get('NEXT_PUBLIC_API_URL');
if (!api) {
  warnings.push('NEXT_PUBLIC_API_URL: chưa đặt — dùng mặc định trong docker-compose.yml');
} else {
  try {
    const u = new URL(api);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      errors.push('NEXT_PUBLIC_API_URL: phải dùng http hoặc https');
    }
    if (u.username || u.password) errors.push('NEXT_PUBLIC_API_URL: không được chứa credential');
    if (/example\.com|change[_-]?me|<[^>]+>/i.test(api)) {
      errors.push('NEXT_PUBLIC_API_URL: vẫn là giá trị mẫu (placeholder)');
    }
    if (['localhost', '127.0.0.1', '0.0.0.0'].includes(u.hostname)) {
      warnings.push('NEXT_PUBLIC_API_URL: trỏ tới localhost — chỉ hợp lệ khi chạy local');
    }
  } catch {
    errors.push('NEXT_PUBLIC_API_URL: phải là URL tuyệt đối');
  }
}

if (errors.length) {
  process.stderr.write(`\n✖ Kiểm tra env thất bại cho ${shown}\n`);
  for (const e of errors) process.stderr.write(`  ✖ ${e}\n`);
  for (const w of warnings) process.stderr.write(`  ⚠ ${w}\n`);
  process.stderr.write(`\n${errors.length} lỗi. Sửa ${shown} trước khi chạy docker compose.\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`\n✔ Kiểm tra env hợp lệ cho ${shown}\n`);
  for (const w of warnings) process.stdout.write(`  ⚠ ${w}\n`);
}
