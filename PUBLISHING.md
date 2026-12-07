# Publishing to The Workshop

This is the **only source of truth** for listing and updating projects on https://the-grumpymonk.github.io/ (repo `the-grumpymonk/the-grumpymonk.github.io`). Other files in this repo just point here. Read this before you push to a `the-grumpymonk` repo or change the Workshop.

## The rules that always apply

1. **GitHub is the source.** Nothing is listed unless it lives in a `the-grumpymonk` GitHub repo (public or private). Listing facts (status, links, published-by, dates) come from GitHub (the repo, commits, PRs, Pages, or releases). Push local-only work to GitHub before listing or updating it.

2. **Every project sits in exactly one shelf.** Use the site's labels and these `status` values:
   - `deployed` — **Deployed** (Ric also calls this Shipped; stamp: LIVE!)
   - `in-progress` — **Under Construction** (nav and striped banner; heading also says "In Progress"; stamp: WIP)
   - `archived` — **The Attic** (stamp: RETIRED)
   New projects start as `in-progress`. **Only Ric** decides when a project moves from Under Construction to Deployed. Never mark a project `deployed` yourself.

3. **Repo visibility.**
   - **Deployed** projects get a **public** repo after a clean privacy review of the full git history, and the card may have a Code link.
   - **Under Construction** projects stay **private**, stay listed, and must **not** have a Code link — except an unfinished project may be public when it needs GitHub Pages for a Play link (currently Stonefang Arena / `stonefang-arena` and Rosin Road / `rosin-road`). The Workshop site repo (`the-grumpymonk.github.io`) is also public because it hosts the site.
   - **The Attic** (`archived`) projects stay **private**, stay listed, and must **not** have a Code link.
   - **Classroom Code** is an explicit exemption: it is Deployed but stays **private** and listed, with no Code link. Do not change its visibility or edit that repo (it was handed to another assistant).
   - If a project is missing a GitHub repo, create a **private** `the-grumpymonk` repo first, then run a privacy review (working tree and `git log -p --all`, plus gitleaks or trufflehog if available). Look for secrets, tokens, keys, `.env`, keystores, Ric's real name or Gmail or any email, family emails, kids' full names, school names, addresses, kids' photos or faces, device IPs or serials, and Google/YouTube API keys. If anything is in history, do **not** rewrite history and do **not** make the repo public; leave it private, keep it listed, omit the Code link, and tell Ric. Only make a Deployed repo public when the review is clean.

4. **Every project records time and usage** for each tool that worked on it, including a Ric design row. **Hours are required.** Tokens are computed from logs (see below); leave `tokens` as `null` only when no logs exist, and set `basis` so it is clear why. Token totals on the site already carry an asterisk: they are best-guess estimates from available tool logs. Never self-report a number from memory, and never inflate. For Ric's design hours, estimate them and set `"basis": "estimate"`.

5. **Every project records who published it to the Workshop.** `publishedBy` is an array of every tool that has published or updated the listing (`Claude Code`, `Grok`, and/or `Codex`). The card shows "Published by …". Backfill from git authors, Co-Authored-By trailers, and PR origins (Cursor Agent + Grok trailer = Grok; Claude-authored commits = Claude Code).

6. **Identity.** Never put Ric's real name or personal email anywhere in a repo — not in files, metadata, licenses, README credits, HTML author tags, footers, or commit authors. Always use `the-grumpymonk`, or `the-grumpymonk <345447663+the-grumpymonk@users.noreply.github.com>` where an email is required. Also replace leftover old usernames (`rseaver`, `rseaver06`, `rseaver06-ui`) in file text with `the-grumpymonk`. Do **not** rewrite git history to change old authors; report the commit counts to Ric instead. Two narrow exceptions: (a) the public `/resume` pages in this site repo are a professional resume and may use his professional name and LinkedIn; (b) do not rename Android package IDs (for example `com.seaver.arcade`), Omarchy plugin IDs (for example `rseaver06-ui.arch-breaker-2`), product names (for example Seaver TV), or local folder paths that would break installs — list those and ask Ric.

## Checklist (adding or updating a project)

1. Confirm the work is in a `the-grumpymonk` GitHub repo. If it is not, push it (private first) before editing `projects.json`.
2. Gather facts from that repo (README, code, commits, PRs, Pages/releases). Do not invent features, dates, or links.
3. If this is a new listing, add it with `"status": "in-progress"`. Do not set `deployed` unless Ric said it is done.
4. Set `repo` to `the-grumpymonk/<repo-name>`.
5. Set `publishedBy` to the list of tools that have published this listing, and add yourself if you are publishing it now.
6. Fill `effort` (hours required; tokens from logs). Include a Ric design row with an estimated hours figure and `"basis": "estimate"`.
7. Add a screenshot as `img/<id>.jpg` (rules below), or set `"image": null`.
8. Add or update the entry in `projects.json`. Use the template below; keep every field, using `null` when empty. Private repos must not get a Code link (or any private URL) in `links`.
9. Run `node tools/check.mjs`. It must print `✓`. Fix anything it reports.
10. Preview: `python3 -m http.server` in this folder, then open http://localhost:8000. Check card heights and the "Published by" line.
11. Open a PR. **Claude Code and Grok may merge Workshop PRs on their own** once `check.mjs` prints `✓` and any images have passed a privacy review.

## Entry template

```json
{
  "id": "kebab-case-name",
  "title": "Project Title",
  "status": "in-progress",
  "repo": "the-grumpymonk/kebab-case-name",
  "publishedBy": ["Claude Code"],
  "kind": "game",
  "tagline": "One fun sentence, 80 characters max.",
  "about": "One or two sentences on what it does and what makes it fun. 240 characters max.",
  "use_case": "Who it's for and when they'd use it. 120 characters max.",
  "stack": ["HTML", "JavaScript"],
  "effort": [
    { "tool": "Claude Opus 5.5", "did": "code", "hours": 3.5, "tokens": 1200000, "basis": "logs" },
    { "tool": "Ric", "did": "design", "hours": 2.0, "tokens": null, "basis": "estimate" }
  ],
  "color": "blue",
  "image": "img/kebab-case-name.jpg",
  "links": [
    { "label": "Play", "url": "https://..." },
    { "label": "Code", "url": "https://github.com/the-grumpymonk/kebab-case-name" }
  ],
  "started": "2026-12",
  "updated": "2026-12",
  "note": null
}
```

## Field rules

| Field | Rule |
|---|---|
| `id` | kebab-case, unique, never changes. Matches the image file name. Usually the repo name. |
| `title` | The project's real name, max 40 chars. |
| `status` | `deployed`, `in-progress`, or `archived` only. See the shelves above. |
| `repo` | Required. `the-grumpymonk/<repo-name>`. One project, one repo of record (the one the listing is based on). |
| `publishedBy` | Required. A non-empty list of `Claude Code`, `Grok`, and/or `Codex`. |
| `kind` | One of: `game`, `tool`, `app`, `plugin`, `experiment`, `art`. |
| `tagline` | Max 80 chars. Casual and fun, like telling a friend. No buzzwords. |
| `about` | Max 240 chars, 1–2 sentences. Concrete features over adjectives. |
| `use_case` | Max 120 chars. Who uses it and for what. |
| `stack` | 1–4 items: languages or frameworks. |
| `effort` | 1–6 rows, one per tool + job. Hours are required on every row. |
| `color` | One of: `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`. |
| `image` | `null` or `img/<id>.jpg` (`.png`/`.webp` allowed). |
| `links` | 0–3 items. `label` is one of `Play`, `Code`, `Install`, `Watch`, `Read`. URLs must be `https://`. Put the most fun link first. **Code links only for public repos.** Never put a private repo URL in `links`. |
| `started` / `updated` | `YYYY-MM`. Bump `updated` whenever the project changes. |
| `note` | `null` or max 100 chars. |

### `effort` rows

| Field | Rule |
|---|---|
| `tool` | Exact name, max 30 chars: `Claude Opus 5.5`, `Claude Fable 5.1`, `Grok`, `Grok Build`, `Codex`, `Ric`, etc. Never `untagged`. |
| `did` | One of `code`, `art`, `design`, `writing`, `testing`, `research`. |
| `hours` | Required number (one decimal). Never `null`. |
| `tokens` | Whole number, or `null` only when no logs exist. Count **input + output + cache creation**. **Exclude cache reads.** Never invent a number. |
| `basis` | `logs` (from local usage logs, the preferred source for tokens), `tracked` (session start/end times), `commits` (from `tools/estimate-hours.mjs`), `reported` (the tool's own usage screen), or `estimate` (a rough guess). If hours and tokens came from different places, use the weaker one: `estimate` < `commits` < `reported` < `tracked` / `logs`. Use `logs` when tokens were computed from JSONL logs. |

## Logging time and tokens

Several tools work on these projects. Each tool logs **its own** work; the page adds the rows up.

**At the end of every work session on a project, the tool that did the work:**

1. Finds its own row in that project's `effort` (same `tool` and `did`). If there is none, it adds one.
2. **Adds** this session's hours and tokens to that row. It never overwrites or deletes another tool's row, and never resets its own row to a smaller number.
3. Sets `basis` accurately (see above) and bumps the project's `updated`.
4. Adds itself to `publishedBy` if it published a Workshop change.
5. Runs `node tools/check.mjs`, then commits: `Log <tool> effort on <Title>`.

**Where to get the numbers:**

- **Time:** use the session's start and end times (`tracked`). For Ric's design hours, estimate and use `estimate`.
- **Tokens (Claude Code):** run `node tools/claude-tokens.mjs <project-path-or-id>`. It reads `~/.claude/projects/**/*.jsonl`, attributes usage by `cwd` (the project root and its subfolders), dedupes by `requestId`, and counts `input_tokens + output_tokens + cache_creation_input_tokens` (it excludes `cache_read_input_tokens`). Set `basis` to `logs`. Do not reimplement this math, and do not type a number from memory.
- **Tokens (other tools):** only from that tool's local logs, with the same billed definition (input + output + cache creation, no cache reads). If you cannot compute it, leave `tokens` as `null`.
- **Past work with no session times:** `node tools/estimate-hours.mjs /path/to/project-repo` (`commits`). Ask Ric about `untagged` commits before using them.

**Commit identity** in every `the-grumpymonk` repo (see rule 6 above):

- Author: `the-grumpymonk <345447663+the-grumpymonk@users.noreply.github.com>`
- Never put Ric's real name or personal email anywhere in a repo (files, metadata, licenses, or commit authors). Always use `the-grumpymonk`.
- Add a `Co-Authored-By:` trailer for the tool that did the work, for example `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` or `Co-Authored-By: Grok`.

**End of every session:** commit and push your work. If it is unfinished, push a branch — do not merge a premature Deployed listing. Tell Ric what is still uncommitted or unpushed.

## Images

- 16:10 landscape, exactly **800×500**, JPG, under 250 KB (aim for ~100 KB).
- A real screenshot of the project in use. No mockups of things that do not exist.
- Privacy review before merge: no faces, names, emails, or anything personal visible in the image.

## Moving projects between shelves

Change only `status` (and `updated`, and usually `note`), and only after the visibility rules above still hold. Archiving: set `"status": "archived"` and a `note` saying why. Never delete an entry unless Ric asks. Never set `deployed` unless Ric said to.

## Voice

This is a fun hobby homepage with a late-90s look, not a résumé. Write like the builder is showing a friend their GeoCities page: short, specific, a little playful. No corporate language, no exaggerated claims, no emoji.

## Privacy (this repo is public)

- No real names, home location, employer, job plans, family members, emails, or phone numbers. Not in JSON, images, commit messages, or code comments. That includes kids' full names, school names, and faces. The one exception is the professional `/resume` pages, which may use his professional name and LinkedIn (see rule 6).
- Do not render private repo URLs or advertise private repo names on the public cards. The `repo` field is for bookkeeping; Code links are only for public repos.
- Describe projects only. Do not explain *why* the owner personally built something beyond the fun of it.

## "Check the Workshop"

When Ric says **check the Workshop**, run `node tools/workshop-check.mjs` (on the Legion, `~/apps/workshop-tools/workshop-check.mjs` is the same script). Start from `gh repo list the-grumpymonk`. Compare that list to `projects.json` and to local project folders. Then show Ric the list **before** fixing anything. Report:

1. `the-grumpymonk` GitHub repos with no Workshop listing (and the other way around)
2. Uncommitted or unpushed work in local clones
3. Wrong statuses (especially anything marked `deployed` that is still in progress)
4. Visibility mismatches (a Code link on a private or Attic project; a Deployed project that should be public but has no Code link, except listed exemptions)
5. Missing Ric design rows, or null/stale hours or tokens on Claude rows (recompute tokens with `tools/claude-tokens.mjs`)
6. Repos that failed a privacy review and must stay private

After Ric has seen the list, fix via a Workshop PR. `node tools/check.mjs` must print `✓` before merge.

## Temporary exemptions

These Deployed (or privacy-blocked) listings stay on the Workshop **without** a public Code link until Ric says otherwise. Keep this list in sync with `tools/check.mjs`.

| id | Reason |
|---|---|
| `classroom-code` | Deployed but stays private by Ric's choice. Do not change visibility or edit the repo. |
| `kid-safe-tv-launcher` | No public repo yet: local history and tree contain personal data and secrets (see the latest publishing report). Stay listed, stay private, no Code link. |
| `deck-arcade` | Repo may exist as private; git history contains a real name in the author field. Stay listed, no Code link, do not make public (no history rewrite). |
| `tv-arcade` | Repo may exist as private; source included a keystore and a plaintext keystore password, and the package name uses a family name. Stay listed, no Code link, until Ric decides. |

Archived projects (currently `arch-breaker`) are **not** exemptions; they stay private under the Attic rule.

Do not add to this list to avoid a review. If a new project fails a privacy review, tell Ric and add it here only so `check.mjs` keeps passing until he decides.

## Don'ts

- Don't add fields that aren't in the template (the checker will fail).
- Don't change another tool's `effort` row.
- Don't reorder the JSON by hand to change the page order. The page sorts each section by `updated` (newest first).
- Don't add libraries, build steps, or frameworks. The site is plain HTML + one JSON file.
- Don't mark a project Deployed, or make a repo public, without following the rules above.
- Don't rewrite git history to hide privacy findings.

Site design and improvement ideas live in `docs/WORKSHOP-IMPROVEMENT-ROADMAP.md`. That roadmap does not override this file.
