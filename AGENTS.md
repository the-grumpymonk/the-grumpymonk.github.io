# The Workshop: rules for adding projects

This repo is a personal project portfolio, published with GitHub Pages at https://the-grumpymonk.github.io/.
More than one AI coding tool edits it (Claude, Grok and others). Follow these rules exactly so every entry looks and reads the same.

## The one rule that matters most
**All project content lives in `projects.json`.** To add, update, move or archive a project, edit `projects.json` (and add an image in `img/` if there is one). Do **not** edit `index.html` to add content. The page builds every card from the JSON automatically.

Only change `index.html` (design/layout) when the owner explicitly asks for a design change.

## Shared improvement roadmap

Before making changes to the site itself (especially `index.html`, styling, navigation, accessibility, or project presentation), read **[`docs/WORKSHOP-IMPROVEMENT-ROADMAP.md`](docs/WORKSHOP-IMPROVEMENT-ROADMAP.md)**. It is the shared product direction and prioritized improvement plan for every human and AI agent working in this repository.

Keep these documents' roles distinct:
- **`AGENTS.md`** (this file): repository rules, project-entry schema, privacy, validation, and agent workflow.
- **`docs/WORKSHOP-IMPROVEMENT-ROADMAP.md`**: what to improve, why, priorities, implementation phases, and definition of done.
- **`projects.json`**: the actual project data displayed by the site.

The roadmap does not override this file. If a proposed improvement conflicts with these rules or requires a schema/dependency/design decision reserved for the owner, stop and ask before implementing it. Agents should work in small phases and report verification and unresolved questions.

## Adding a project, step by step
1. Gather facts from the project itself (its README, code and git history). Don't invent features.
2. Fill in `effort` (time and tokens per AI tool). See **Logging time and tokens** below.
3. Add a screenshot as `img/<id>.jpg` (rules below), or set `"image": null`.
4. Add the entry to `projects.json`. Copy the template below; keep **every** field, using `null` when empty.
5. Run `node tools/check.mjs`. It must print `✓`. Fix anything it reports.
6. Preview: `python3 -m http.server` in this folder, then open http://localhost:8000.
7. Commit with a message like `Add <Title>` or `Move <Title> to Archived`, then push to `main`. The site updates in 1–2 minutes.

## Entry template
```json
{
  "id": "kebab-case-name",
  "title": "Project Title",
  "status": "deployed",
  "kind": "game",
  "tagline": "One fun sentence, 80 characters max.",
  "about": "One or two sentences on what it does and what makes it fun. 240 characters max.",
  "use_case": "Who it's for and when they'd use it. 120 characters max.",
  "stack": ["HTML", "JavaScript"],
  "effort": [
    { "tool": "Claude Opus 5.5", "did": "code", "hours": 3.5, "tokens": 1200000, "basis": "reported" },
    { "tool": "Grok", "did": "art", "hours": 0.5, "tokens": null, "basis": "tracked" }
  ],
  "color": "blue",
  "image": "img/kebab-case-name.jpg",
  "links": [
    { "label": "Play", "url": "https://..." },
    { "label": "Code", "url": "https://github.com/..." }
  ],
  "started": "2026-11",
  "updated": "2026-11",
  "note": null
}
```

## Field rules
| Field | Rule |
|---|---|
| `id` | kebab-case, unique, never changes. Matches the image file name. Usually the repo name. |
| `title` | The project's real name, max 40 chars. |
| `status` | `deployed` = people can use it now. `in-progress` = actively being built. `archived` = stopped or replaced. |
| `kind` | One of: `game`, `tool`, `app`, `plugin`, `experiment`, `art`. |
| `tagline` | Max 80 chars. Casual and fun, like telling a friend. No buzzwords ("revolutionary", "seamless", "leverage"). |
| `about` | Max 240 chars, 1–2 sentences. Concrete features over adjectives. |
| `use_case` | Max 120 chars. Who uses it and for what. |
| `stack` | 1–4 items: languages or frameworks (`Python`, `pygame`, `HTML`, `JavaScript`). |
| `effort` | 1–6 rows, one per AI tool + job. See the table below. The page adds the rows up for each project and for the whole site. |
| `color` | One of: `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`. Pick one that suits the project's own look; avoid repeating a neighbor's color in the same section when possible. |
| `image` | `null` or `img/<id>.jpg` (`.png`/`.webp` allowed). |
| `links` | 0–3 items. `label` is one of `Play`, `Code`, `Install`, `Watch`, `Read`. URLs must be `https://`. Put the most fun link first (it becomes the colored button). Only link `Code` for **public** repos. |
| `started` / `updated` | `YYYY-MM`. Bump `updated` whenever the project changes. |
| `note` | `null` or max 100 chars. A handwritten-style aside: why it was archived, what's next, a fun fact. |

### `effort` rows
| Field | Rule |
|---|---|
| `tool` | The AI tool's exact name, max 30 chars: `Claude Opus 5.5`, `Claude Fable 5.1`, `Grok`, `Grok Build`, etc. Use the most specific name you know. Never `untagged`. If you don't know which tool did some work, ask the owner. |
| `did` | One of `code`, `art`, `design`, `writing`, `testing`, `research`. |
| `hours` | Number (one decimal) or `null`. |
| `tokens` | Whole number or `null`. Total tokens as the tool reports them (input + output + cached, if that's how it counts). Never estimate tokens out of thin air. |
| `basis` | Where the numbers came from: `reported` (the tool's own usage screen or command), `tracked` (start/end times of the work session), `commits` (from `tools/estimate-hours.mjs`), `estimate` (the owner's rough guess). If hours and tokens came from different places, use the weaker one. |

## Logging time and tokens
Several AI tools work on these projects, so each tool logs **its own** work and the page adds everything up.

**At the end of every work session on a project, the tool that did the work:**
1. Finds its own row in that project's `effort` (same `tool` and `did`). If there's none, it adds one.
2. **Adds** this session's hours and tokens to that row. It never overwrites or deletes another tool's row, and never resets its own row to a smaller number.
3. Sets `basis` to the weakest source used so far, and bumps the project's `updated`.
4. Runs `node tools/check.mjs`, then commits: `Log <tool> effort on <Title>`.

**Where to get the numbers:**
- **Time:** use the session's start and end times (`tracked`). If you can't tell, ask the owner for a rough number (`estimate`).
- **Tokens:** only if the tool shows them (`reported`), for example a usage screen, a cost/usage command, or a usage report. Claude can report a conversation's token usage when asked; Claude Code users can run `npx ccusage` for local usage logs. If your tool can't show tokens, leave `tokens` as it is (or `null` on a new row).
- **Past work with no records:** run `node tools/estimate-hours.mjs /path/to/project-repo`. It splits hours by the AI tool named in each commit's `Co-Authored-By:` trailer (`commits`). It lists unmarked commits as `untagged`; ask the owner which tool did those before using them. Fetch real history first if the clone is shallow: `git -C /path fetch --depth=1000`.
- **Tip for every tool:** add a `Co-Authored-By: <Tool Name> <email>` trailer to your commits in project repos, so future time estimates know who did what.

## Images
- 16:10 landscape, exactly **800×500**, JPG, under 250 KB (aim for ~100 KB).
- A real screenshot of the project in use (title screen or gameplay). No mockups of things that don't exist.
- No faces, names, emails or anything personal visible in the image.

## Moving projects between sections
Change only `status` (and `updated`, and usually `note`). Archiving: set `"status": "archived"` and a `note` saying why, e.g. `"Retired in favor of Arch Breaker 2."` Never delete an entry unless the owner asks.

## Voice
This is a fun hobby homepage with a late-90s look, not a résumé. Write like the builder is showing a friend their GeoCities page: short, specific, a little playful. No corporate language, no exaggerated claims, no emoji.

## Privacy (this repo is public)
- No real names, home location, employer, job plans, family members, emails or phone numbers. Not in JSON, images, commit messages or code comments.
- Describe projects only. Don't explain *why* the owner personally built something beyond the fun of it.
- Never put private repo URLs in `links`.

## Don'ts
- Don't add fields that aren't in the template (the checker will fail).
- Don't change another tool's `effort` row.
- Don't reorder the JSON by hand to change the page order. The page sorts each section by `updated` (newest first).
- Don't add libraries, build steps or frameworks. The site is plain HTML + one JSON file.
