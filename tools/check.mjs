// Validates projects.json against the rules in PUBLISHING.md.
// Usage: node tools/check.mjs   (exit code 1 if anything is wrong)
import { readFileSync, existsSync, statSync } from 'node:fs';

const STATUS = ['deployed', 'in-progress', 'archived'];
const KIND = ['game', 'tool', 'app', 'plugin', 'experiment', 'art'];
const COLOR = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'];
const BASIS = ['logs', 'reported', 'tracked', 'commits', 'estimate'];
const DID = ['code', 'art', 'design', 'writing', 'testing', 'research'];
const LABELS = ['Play', 'Code', 'Install', 'Watch', 'Read'];
const PUBLISHERS = ['Claude Code', 'Grok', 'Codex'];
const FIELDS = ['id', 'title', 'status', 'repo', 'publishedBy', 'kind', 'tagline', 'about', 'use_case', 'stack',
  'effort', 'color', 'image', 'links', 'started', 'updated', 'note'];
const EFFORT_FIELDS = ['tool', 'did', 'hours', 'tokens', 'basis'];

// Under Construction projects allowed to be public (GitHub Pages Play links, or this site itself).
// Keep in sync with PUBLISHING.md.
const PAGES_PUBLIC_WIP = new Set(['primordial', 'rosin-road', 'workshop']);
// Deployed projects that stay private, listed, with no Code link. Keep in sync with PUBLISHING.md.
const PRIVATE_SHIPPED_EXEMPT = new Set(['classroom-code', 'kid-safe-tv-launcher', 'deck-arcade', 'tv-arcade']);

const errors = [];
const err = (p, msg) => errors.push(`${p?.id || '(no id)'}: ${msg}`);

let list;
try { list = JSON.parse(readFileSync('projects.json', 'utf8')); }
catch (e) { console.error('projects.json is not valid JSON: ' + e.message); process.exit(1); }
if (!Array.isArray(list)) { console.error('projects.json must be an array'); process.exit(1); }

const str = (p, k, max, required = true) => {
  const v = p[k];
  if (v == null) { if (required) err(p, `${k} is required`); return; }
  if (typeof v !== 'string' || !v.trim()) return err(p, `${k} must be a non-empty string`);
  if (v.length > max) err(p, `${k} is ${v.length} chars (max ${max})`);
};
const month = /^\d{4}-(0[1-9]|1[0-2])$/;
const ids = new Set();
const repoRe = /^the-grumpymonk\/[A-Za-z0-9._-]+$/;

for (const p of list) {
  for (const k of Object.keys(p)) if (!FIELDS.includes(k)) err(p, `unknown field "${k}"`);
  for (const k of FIELDS) if (!(k in p)) err(p, `missing field "${k}" (use null if empty)`);

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) err(p, 'id must be kebab-case (lowercase, digits, hyphens)');
  if (ids.has(p.id)) err(p, 'duplicate id'); ids.add(p.id);

  str(p, 'title', 40);
  str(p, 'tagline', 80);
  str(p, 'about', 240);
  str(p, 'use_case', 120);
  str(p, 'note', 100, false);

  if (!STATUS.includes(p.status)) err(p, `status must be one of ${STATUS.join(', ')}`);
  if (!KIND.includes(p.kind)) err(p, `kind must be one of ${KIND.join(', ')}`);
  if (!COLOR.includes(p.color)) err(p, `color must be one of ${COLOR.join(', ')}`);

  if (p.repo === null) {
    if (!PRIVATE_SHIPPED_EXEMPT.has(p.id)) err(p, 'repo is required (the-grumpymonk/<repo-name>)');
  } else if (typeof p.repo !== 'string' || !repoRe.test(p.repo)) {
    err(p, 'repo must be the-grumpymonk/<repo-name>');
  }

  if (!Array.isArray(p.publishedBy) || p.publishedBy.length < 1 || p.publishedBy.length > 6) {
    err(p, 'publishedBy must be a list of 1–6 tools');
  } else {
    const seenPub = new Set();
    p.publishedBy.forEach(t => {
      if (!PUBLISHERS.includes(t)) err(p, `publishedBy value "${t}" must be one of ${PUBLISHERS.join(', ')}`);
      if (seenPub.has(t)) err(p, `publishedBy lists "${t}" twice`);
      seenPub.add(t);
    });
  }

  const a = p.stack;
  if (!Array.isArray(a) || a.length < 1 || a.length > 4) err(p, 'stack must be a list of 1–4 items');
  else a.forEach(t => { if (typeof t !== 'string' || !t.trim() || t.length > 30) err(p, `stack item "${t}" must be 1–30 chars`); });

  if (!Array.isArray(p.effort) || p.effort.length < 1 || p.effort.length > 6) err(p, 'effort must be a list of 1–6 rows');
  else {
    const seen = new Set();
    p.effort.forEach(e => {
      for (const k of Object.keys(e || {})) if (!EFFORT_FIELDS.includes(k)) err(p, `effort row has unknown field "${k}"`);
      for (const k of EFFORT_FIELDS) if (!(k in (e || {}))) err(p, `effort row missing "${k}" (use null if unknown)`);
      if (typeof e?.tool !== 'string' || !e.tool.trim() || e.tool.length > 30) err(p, 'effort.tool must be 1–30 chars');
      if (/^untagged$/i.test(e?.tool || '')) err(p, 'effort.tool "untagged": ask the owner which tool did that work');
      if (!DID.includes(e?.did)) err(p, `effort.did must be one of ${DID.join(', ')}`);
      if (typeof e?.hours !== 'number' || e.hours < 0 || e.hours > 2000) err(p, 'effort.hours is required (0–2000)');
      if (e?.tokens !== null && (!Number.isInteger(e?.tokens) || e.tokens < 0)) err(p, 'effort.tokens must be a whole number or null');
      if (!BASIS.includes(e?.basis)) err(p, `effort.basis must be one of ${BASIS.join(', ')}`);
      const key = `${e?.tool}|${e?.did}`;
      if (seen.has(key)) err(p, `two effort rows for ${e?.tool} (${e?.did}): add to the existing row instead`);
      seen.add(key);
    });
  }

  if (!month.test(p.started || '')) err(p, 'started must be YYYY-MM');
  if (!month.test(p.updated || '')) err(p, 'updated must be YYYY-MM');
  if (month.test(p.started || '') && month.test(p.updated || '') && p.updated < p.started) err(p, 'updated is before started');

  if (p.image !== null) {
    const want = new RegExp(`^img/${p.id}\\.(jpg|png|webp)$`);
    if (!want.test(p.image || '')) err(p, `image must be null or img/${p.id}.jpg (or .png/.webp)`);
    else if (!existsSync(p.image)) err(p, `image file ${p.image} not found`);
    else if (statSync(p.image).size > 250 * 1024) err(p, `image is over 250 KB`);
  }

  if (!Array.isArray(p.links) || p.links.length > 3) err(p, 'links must be a list of 0–3 items');
  else {
    const labels = [];
    p.links.forEach(l => {
      if (!LABELS.includes(l?.label)) err(p, `link label must be one of ${LABELS.join(', ')}`);
      if (!/^https:\/\/\S+$/.test(l?.url || '')) err(p, `link url must start with https://`);
      labels.push(l?.label);
      if (l?.label === 'Code') {
        const expect = p.repo ? `https://github.com/${p.repo}` : null;
        if (expect && l.url !== expect && !String(l.url).startsWith(expect + '/')) {
          err(p, `Code link should be https://github.com/${p.repo}`);
        }
      }
    });
    const hasCode = labels.includes('Code');
    if (p.status === 'archived' && hasCode) err(p, 'archived projects stay private and must not have a Code link');
    if (p.status === 'in-progress' && hasCode && !PAGES_PUBLIC_WIP.has(p.id)) {
      err(p, 'Under Construction projects must not have a Code link unless they are a Pages exception in PUBLISHING.md');
    }
    if (p.status === 'deployed' && !hasCode && !PRIVATE_SHIPPED_EXEMPT.has(p.id)) {
      err(p, 'Deployed projects need a public Code link unless they are on the exemption list in PUBLISHING.md');
    }
    if (PRIVATE_SHIPPED_EXEMPT.has(p.id) && hasCode) {
      err(p, 'this exempt project stays private and must not have a Code link');
    }
  }

  // Privacy: no contact details anywhere in an entry.
  const blob = JSON.stringify(p);
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(blob)) err(p, 'contains an email address (not allowed)');
  if (/\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/.test(blob)) err(p, 'contains what looks like a phone number (not allowed)');
}

if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log(`✓ projects.json OK (${list.length} projects)`);
