#!/usr/bin/env node
// Audit the Workshop against GitHub and local folders. See PUBLISHING.md.
// Usage: node tools/workshop-check.mjs
// Starts from: gh repo list the-grumpymonk
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';

function sh(cmd, args, opts = {}) {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts });
  } catch (e) {
    return e.stdout || e.message;
  }
}

const home = homedir();
let list = [];
const jsonPath = existsSync('projects.json') ? 'projects.json' : null;
if (jsonPath) list = JSON.parse(readFileSync(jsonPath, 'utf8'));
else {
  try {
    const raw = sh('gh', ['api', 'repos/the-grumpymonk/the-grumpymonk.github.io/contents/projects.json', '--jq', '.content']);
    list = JSON.parse(Buffer.from(raw.trim(), 'base64').toString('utf8'));
  } catch (e) {
    console.error('Could not read projects.json. Run this in a Workshop checkout or with gh auth.');
    process.exit(1);
  }
}

console.log('== GitHub repos (gh repo list the-grumpymonk) ==');
let repos = [];
try {
  repos = JSON.parse(sh('gh', ['repo', 'list', 'the-grumpymonk', '--limit', '200', '--json', 'name,visibility,isPrivate,url,pushedAt']));
} catch (e) {
  console.error('gh repo list failed. Is gh authenticated?');
  process.exit(1);
}
for (const r of repos) {
  console.log(`  ${r.visibility}\t${r.name}\t${r.pushedAt}`);
}

const listed = new Map(list.map(p => [p.id, p]));
const listedRepos = new Set(list.map(p => (p.repo || '').replace(/^the-grumpymonk\//, '')).filter(Boolean));
const ghNames = new Set(repos.map(r => r.name));

console.log('\n== Repos with no Workshop listing ==');
for (const r of repos) {
  if (!listedRepos.has(r.name)) console.log(`  ${r.name} (${r.visibility})`);
}

console.log('\n== Listings with no matching GitHub repo ==');
for (const p of list) {
  if (!p.repo) console.log(`  ${p.id}: repo is null`);
  else if (!ghNames.has(p.repo.split('/')[1])) console.log(`  ${p.id}: ${p.repo} not on GitHub`);
}

const LOCAL = [
  join(home, 'Work'),
  join(home, 'apps'),
  join(home, 'primordial'),
  join(home, 'tmp-workshop-site'),
  join(home, 'pico-quest')
];
function findGit(root, depth, acc = []) {
  if (depth < 0 || !existsSync(root)) return acc;
  let st;
  try { st = statSync(root); } catch { return acc; }
  if (!st.isDirectory()) return acc;
  if (existsSync(join(root, '.git'))) {
    acc.push(root);
    return acc;
  }
  let names = [];
  try { names = readdirSync(root); } catch { return acc; }
  for (const n of names) {
    if (n === 'node_modules' || n === '.git' || n.startsWith('.') && n !== '.git') continue;
    findGit(join(root, n), depth - 1, acc);
  }
  return acc;
}

const seen = new Set();
for (const root of LOCAL) {
  for (const dir of findGit(root, 2)) {
    if (seen.has(dir)) continue;
    seen.add(dir);
    const st = sh('git', ['-C', dir, 'status', '-sb']).trim();
    const dirty = /^(?!## )./m.test(st) || /\[ahead |\[behind |\[gone/.test(st) || st.split('\n').length > 1;
    if (dirty) console.log(`  ${dir}\n    ${st.replaceAll('\n', '\n    ')}`);
  }
}

console.log('\n== Visibility / listing notes ==');
for (const p of list) {
  const hasCode = (p.links || []).some(l => l.label === 'Code');
  const bits = [`${p.id} status=${p.status} repo=${p.repo} publishedBy=${(p.publishedBy||[]).join('+')} codeLink=${hasCode}`];
  const claude = (p.effort || []).filter(e => /claude/i.test(e.tool || ''));
  for (const e of claude) {
    if (e.tokens == null) bits.push(`Claude tokens null (${e.tool}, basis=${e.basis})`);
  }
  const ric = (p.effort || []).some(e => e.tool === 'Ric' && e.did === 'design');
  if (!ric) bits.push('missing Ric design row');
  console.log('  ' + bits.join(' | '));
}

console.log('\nShow this list to Ric before fixing anything via a Workshop PR.');
console.log('Recompute Claude tokens with: node tools/claude-tokens.mjs <project-path-or-id>');
