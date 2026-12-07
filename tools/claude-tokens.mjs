#!/usr/bin/env node
// Count Claude Code tokens from ~/.claude/projects/**/*.jsonl
// Dedupe by requestId. Attribute by cwd (a project root and its subfolders).
// Billed = input_tokens + output_tokens + cache_creation_input_tokens
// Excludes cache_read_input_tokens. See PUBLISHING.md.
//
// Usage:
//   node tools/claude-tokens.mjs
//   node tools/claude-tokens.mjs /home/thegrumpymonk/primordial
//   node tools/claude-tokens.mjs primordial
//   node tools/claude-tokens.mjs --json
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';

const args = process.argv.slice(2).filter(a => a !== '--json');
const asJson = process.argv.includes('--json');
const projectsDir = process.env.CLAUDE_PROJECTS_DIR || join(homedir(), '.claude/projects');

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    let st;
    try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p, acc);
    else if (name.endsWith('.jsonl')) acc.push(p);
  }
  return acc;
}

function usageOf(obj) {
  if (obj && typeof obj === 'object' && obj.message && typeof obj.message === 'object' && obj.message.usage)
    return obj.message.usage;
  return null;
}

function billed(u) {
  return (Number(u.input_tokens) || 0) + (Number(u.output_tokens) || 0) + (Number(u.cache_creation_input_tokens) || 0);
}

const byReq = new Map();
for (const file of walk(projectsDir)) {
  const text = readFileSync(file, 'utf8');
  for (const line of text.split('\n')) {
    if (!line) continue;
    let obj;
    try { obj = JSON.parse(line); } catch { continue; }
    const usage = usageOf(obj);
    if (!usage) continue;
    const rid = obj.requestId || obj.request_id;
    if (!rid || byReq.has(rid)) continue;
    byReq.set(rid, {
      cwd: obj.cwd || '(no cwd)',
      billed: billed(usage),
      input: Number(usage.input_tokens) || 0,
      output: Number(usage.output_tokens) || 0,
      cacheCreation: Number(usage.cache_creation_input_tokens) || 0,
      cacheRead: Number(usage.cache_read_input_tokens) || 0
    });
  }
}

function under(cwd, root) {
  const r = resolve(root);
  return cwd === r || cwd.startsWith(r + '/');
}

const byCwd = new Map();
for (const row of byReq.values()) {
  const cur = byCwd.get(row.cwd) || { n: 0, billed: 0, input: 0, output: 0, cacheCreation: 0, cacheRead: 0 };
  cur.n += 1;
  cur.billed += row.billed;
  cur.input += row.input;
  cur.output += row.output;
  cur.cacheCreation += row.cacheCreation;
  cur.cacheRead += row.cacheRead;
  byCwd.set(row.cwd, cur);
}

const home = homedir();
const KNOWN = {
  primordial: [`${home}/primordial`],
  'stonefang-arena': [`${home}/primordial`],
  'classroom-code': [`${home}/Work/classroom-code`],
  'arch-breaker-2': [`${home}/Work/arch-breaker-2`],
  'arch-breaker': [`${home}/Work/arch-breaker`],
  workshop: [`${home}/tmp-workshop-site`, `${home}/the-grumpymonk.github.io`],
  'rosin-road': [`${home}/apps/rosin-road`],
  'winamp-mini': [`${home}/apps/winamp-mini`],
  'deck-arcade': [`${home}/apps/deck-arcade`],
  'kid-safe-tv-launcher': [`${home}/apps/seaver-tv-app`, `${home}/apps/seaver-tv-server`],
  'plant-floor-detective': [`${home}/Work/plant-floor-detective`, `${home}/plant-floor-detective`]
};

function rollup(roots) {
  const tot = { n: 0, billed: 0, input: 0, output: 0, cacheCreation: 0, cacheRead: 0, cwds: [] };
  for (const [cwd, row] of byCwd) {
    if (roots.some(r => under(cwd, r))) {
      tot.n += row.n;
      tot.billed += row.billed;
      tot.input += row.input;
      tot.output += row.output;
      tot.cacheCreation += row.cacheCreation;
      tot.cacheRead += row.cacheRead;
      tot.cwds.push({ cwd, ...row });
    }
  }
  return tot;
}

const prefixes = args.map(a => KNOWN[a] ? KNOWN[a] : [resolve(a)]).flat();
const result = { uniqueRequests: byReq.size, byCwd: [...byCwd.entries()].sort((a, b) => b[1].billed - a[1].billed) };

if (asJson) {
  if (prefixes.length) {
    console.log(JSON.stringify({ prefixes, ...rollup(prefixes) }, null, 2));
  } else {
    const known = {};
    for (const [id, roots] of Object.entries(KNOWN)) known[id] = rollup(roots);
    console.log(JSON.stringify({ uniqueRequests: byReq.size, known, byCwd: result.byCwd }, null, 2));
  }
  process.exit(0);
}

if (!existsSync(projectsDir)) {
  console.error(`No Claude logs at ${projectsDir}`);
  process.exit(1);
}

if (prefixes.length) {
  const t = rollup(prefixes);
  console.log(`Billed tokens (input + output + cache creation, no cache reads): ${t.billed}`);
  console.log(`Requests: ${t.n}  input=${t.input}  output=${t.output}  cache_creation=${t.cacheCreation}  cache_read_excluded=${t.cacheRead}`);
  if (!t.n) console.log('No matching logs for that path. Leave tokens null; do not invent a number.');
  for (const c of t.cwds.sort((a, b) => b.billed - a.billed)) {
    console.log(`  ${c.billed}\t${c.n} reqs\t${c.cwd}`);
  }
} else {
  console.log(`Unique requestIds: ${byReq.size}`);
  console.log('By cwd (billed = input+output+cache_creation):');
  for (const [cwd, row] of result.byCwd) {
    console.log(`  ${row.billed}\t${row.n} reqs\t${cwd}`);
  }
  console.log('\nKnown project rollups:');
  for (const [id, roots] of Object.entries(KNOWN)) {
    const t = rollup(roots);
    if (t.n) console.log(`  ${id}: ${t.billed} (${t.n} reqs)`);
  }
}
