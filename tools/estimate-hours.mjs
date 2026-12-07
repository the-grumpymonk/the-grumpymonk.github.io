// Estimates time spent on a project from its git history, split by AI tool.
// Record the result in projects.json as described in PUBLISHING.md.
// Usage: node tools/estimate-hours.mjs /path/to/project-repo
//
// Each commit is credited to the AI tool named in its "Co-Authored-By:" trailer
// (e.g. "Claude Opus 5.5"). Commits with no trailer are listed as "untagged":
// ask the owner which tool did that work before using those hours.
// Per tool, commits less than 90 minutes apart count as one work session; each
// session counts from its first to last commit plus 30 minutes of lead-in.
// The repo needs real history: if it's a shallow clone, run `git -C <repo> fetch --depth=1000` first.
import { execFileSync } from 'node:child_process';

const dir = process.argv[2];
if (!dir) { console.error('Usage: node tools/estimate-hours.mjs /path/to/repo'); process.exit(1); }
const GAP = 90 * 60, LEAD = 30 * 60;
const raw = execFileSync('git', ['-C', dir, 'log', '--format=%at%x09%(trailers:key=Co-Authored-By,valueonly,separator=%x3B)'], { encoding: 'utf8' });
const byTool = new Map();
let first = Infinity, last = 0;
for (const line of raw.trim().split('\n').filter(Boolean)) {
  const [t, trailers = ''] = line.split('\t');
  const ts = Number(t); first = Math.min(first, ts); last = Math.max(last, ts);
  const tools = trailers.split(';').map(s => s.replace(/<[^>]*>/, '').trim()).filter(Boolean);
  for (const tool of (tools.length ? tools : ['untagged'])) {
    if (!byTool.has(tool)) byTool.set(tool, []);
    byTool.get(tool).push(ts);
  }
}
if (!byTool.size) { console.error('No commits found.'); process.exit(1); }
const hoursFor = ts => {
  ts.sort((a, b) => a - b);
  const s = [[ts[0], ts[0]]];
  for (const t of ts.slice(1)) { const c = s[s.length - 1]; if (t - c[1] <= GAP) c[1] = t; else s.push([t, t]); }
  return { sessions: s.length, hours: Math.round(s.reduce((a, [x, y]) => a + (y - x + LEAD), 0) / 360) / 10 };
};
const iso = t => new Date(t * 1000).toISOString().slice(0, 7);
const effort = [...byTool].map(([tool, ts]) => ({ tool, commits: ts.length, ...hoursFor(ts) }));
console.log(JSON.stringify({ started: iso(first), updated: iso(last), effort }, null, 2));
console.error('\nCopy each tool into "effort" as { "tool", "did", "hours", "tokens": null, "basis": "commits" }.\nResolve any "untagged" row with the owner first.');
