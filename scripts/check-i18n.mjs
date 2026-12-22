// Checks the translation files under src/assets/i18n:
//  - every folder (root + each scope) has en.json and ar.json, both valid JSON objects;
//  - en and ar have exactly the same keys (nested keys are compared as dotted paths);
//  - every value is a non-empty string (empty {} scope files are fine);
//  - the {{placeholders}} of each text are the same in both languages.
// Usage: npm run check:i18n   (exit code 1 when something is wrong)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const i18nDir = join(root, 'src', 'assets', 'i18n');
const LANGS = ['en', 'ar'];
const EXPECTED_SCOPES = [
  'security', 'corehr', 'orgsetup', 'recruitment', 'onboarding', 'attendance',
  'leave', 'payroll', 'performance', 'separation', 'appsettings', 'home',
];

const problems = [];

function flatten(obj, prefix, out, file) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, path, out, file);
    } else if (typeof value !== 'string') {
      problems.push(`${file}: "${path}" is not a string`);
    } else {
      if (value.trim() === '') problems.push(`${file}: "${path}" is empty`);
      out.set(path, value);
    }
  }
  return out;
}

function load(file) {
  try {
    const json = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    if (json === null || typeof json !== 'object' || Array.isArray(json)) {
      problems.push(`${relative(root, file)}: must contain a JSON object`);
      return new Map();
    }
    return flatten(json, '', new Map(), relative(root, file));
  } catch (error) {
    problems.push(`${relative(root, file)}: invalid JSON (${error.message})`);
    return new Map();
  }
}

const placeholders = (text) => [...text.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map((m) => m[1]).sort().join(',');

function checkFolder(folder, label) {
  const maps = {};
  for (const lang of LANGS) {
    const file = join(folder, `${lang}.json`);
    if (!existsSync(file)) {
      problems.push(`${label}: missing ${lang}.json`);
      return 0;
    }
    maps[lang] = load(file);
  }
  const [base, other] = [maps.en, maps.ar];
  for (const key of base.keys()) {
    if (!other.has(key)) problems.push(`${label}: "${key}" is in en.json but not in ar.json`);
    else if (placeholders(base.get(key)) !== placeholders(other.get(key))) {
      problems.push(`${label}: "${key}" has different {{placeholders}} in en and ar`);
    }
  }
  for (const key of other.keys()) {
    if (!base.has(key)) problems.push(`${label}: "${key}" is in ar.json but not in en.json`);
  }
  return base.size;
}

const counts = [`root: ${checkFolder(i18nDir, 'root')} keys`];
const scopes = readdirSync(i18nDir).filter((name) => statSync(join(i18nDir, name)).isDirectory());
for (const scope of EXPECTED_SCOPES) {
  if (!scopes.includes(scope)) problems.push(`scope "${scope}": folder src/assets/i18n/${scope} is missing`);
}
for (const scope of scopes) {
  counts.push(`${scope}: ${checkFolder(join(i18nDir, scope), `scope "${scope}"`)} keys`);
}

console.log(`i18n check: ${counts.join(', ')}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n - ${problems.join('\n - ')}`);
  process.exit(1);
}
console.log('i18n check passed: en and ar have the same keys everywhere.');
