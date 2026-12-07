# The Workshop — Improvement Roadmap

**Status:** Proposed implementation plan  
**Owner approval:** Required before changing the live site's design, data schema, or behavior  
**Primary goal:** Make projects easier to understand, try, and trust while preserving The Workshop's late-1990s personal-homepage / Windows 98 identity.

## Read this first

This document is the shared product and implementation brief for every human or AI agent working on The Workshop. Read it together with the root `PUBLISHING.md` before making changes. `PUBLISHING.md` remains the source of truth for repository workflow, privacy, project-entry schema, effort logging, and validation. This roadmap describes desired improvements; it does not override those rules.

## Product direction

Do not redesign The Workshop as a generic modern portfolio. Keep the starfield, WordArt title, marquee, counters, Windows 98-style project windows, playful handmade voice, and simple static-site architecture. Improve clarity, project discoverability, truthful status, visual previews, mobile usability, and maintainability.

The site is a living record of projects and experiments, not a résumé. Keep copy short, concrete, playful, and honest. The builder is the maker; AI tools are collaborators. Avoid presenting AI tools as the sole authors.

## Priorities

### P0 — Trust and working project links

1. Audit every project entry in `projects.json` against the actual project repository and deployed destination.
2. For each project, establish whether it is genuinely usable by a visitor today. A project with no visitor-facing link must not be described or badged as readily playable/downloadable without explaining the limitation.
3. Repair or remove broken/stale public links only after verifying the correct destination. Never guess URLs.
4. Make action labels communicate the real action. Existing allowed labels in the schema are `Play`, `Code`, `Install`, `Watch`, and `Read`; retain these unless the owner approves a schema change.
5. For entries with no public visitor action, display an honest note such as “No public demo yet” rather than a dead or misleading button.
6. Keep `Code` links limited to public repositories. Never expose private repository URLs.

**Initial audit leads (verify before editing):** `classroom-code` is marked deployed but has no links and says it is moving hosts; `winamp-mini`, `kid-safe-tv-launcher`, and `deck-arcade` are also marked deployed with no links. Cards with no visitor link now show a “No public demo yet” note. These may still be valid desktop/device projects, but their visitor-facing status and available install/demo instructions need clarification. Do not invent destinations.

### P1 — Stronger project previews

1. Use genuine screenshots from the actual project, not speculative mockups.
2. Preserve the existing 16:10 image guidance in `PUBLISHING.md` (800×500 JPG, under 250 KB, target about 100 KB).
3. Where useful, show more than one screenshot or a short preview. Prefer lightweight, accessible, mobile-friendly implementation; do not add a framework or dependency without owner approval.
4. Make screenshots open a larger view only if the interaction is keyboard-accessible, has a clear close action, and respects reduced-motion preferences.
5. Provide useful alt text. If an image is absent or fails, retain a deliberate fallback rather than a broken-image icon.

### P1 — Clearer project details

The current JSON schema is intentionally strict and the checker rejects unknown fields. Do not add fields to `projects.json` until the owner approves a coordinated schema + renderer + checker change.

Proposed future metadata, only after approval:
- **Platform:** browser, Windows, Android TV, Linux/Omarchy, etc.
- **Version:** only when a real version exists.
- **Last tested:** date of a real manual or automated verification, not the last edit date.
- **Development state:** distinguish visitor-ready, installable, private/internal, prototype, and retired.
- **Requirements:** device, OS, controller, account, or other important prerequisites.

Keep current fields concise. `updated` means the project changed; it must not be silently reinterpreted as “last tested.” The current `status` values remain `deployed`, `in-progress`, and `archived` unless an approved schema migration says otherwise.

### P2 — Honest, useful effort statistics

1. Preserve the odometer / retro-counter presentation.
2. Ensure animated digits are only a visual transition to the stored total; they must not imply that the underlying hours or token totals are changing. The owner chose a short count-up from just below the real total that ends on the stored value; keep this animation, and do not remove it.
3. Confirm that totals are calculated from the underlying `effort` records and that null values remain visibly unknown rather than being fabricated.
4. Label the basis clearly enough that visitors can distinguish tool-reported usage, tracked session time, commit-derived estimates, and owner estimates.
5. Do not invent token usage. Follow the exact effort-recording rules in `PUBLISHING.md`.

### P2 — Mobile and accessibility

Test at minimum:
- Narrow phone viewport (about 320–375 CSS px).
- Typical modern phone viewport (about 390–430 CSS px).
- Tablet and desktop widths.
- Keyboard-only navigation.
- Visible focus states.
- Screen-reader labels for controls and meaningful images.
- Reduced-motion preference.
- Zoom/text enlargement.

Check that project windows, effort tables, buttons, navigation, and statistics do not cause horizontal overflow or become too cramped. Keep touch targets comfortable. Any collapsible/minimizable window control must have an accessible name and expose its expanded/collapsed state.

### P3 — Retro desktop flourishes (optional)

Consider, but do not implement automatically:
- A Windows 98-style taskbar and Start menu / project directory.
- A small clock.
- Desktop-style shortcuts to project shelves.
- A “Surprise me” random project link.
- A small “About this Workshop” window explaining the site's purpose and AI-assisted workflow.
- A visitor counter only if it uses a real, privacy-conscious counting mechanism. Do not fake visitor totals.

Keep these additions restrained. The current page is already visually busy; functionality and clarity take precedence over extra decoration.

### P3 — Technical quality

- Add a concise meta description and appropriate Open Graph/social preview metadata.
- Add a recognizable favicon if a suitable original asset is available.
- Keep all external links safe and valid; use `rel="noopener noreferrer"` for links opened in a new tab.
- Improve loading and JSON-fetch error messaging so visitors know what failed.
- Add or extend validation to catch malformed project links, missing local images, duplicate IDs, invalid status/kind values, and missing required content.
- Consider a lightweight link-check workflow, but distinguish temporary network failures from genuinely broken links.
- Do not add dependencies, build systems, or frameworks without owner approval.

## Implementation sequence

Work in small, reviewable phases. Do not combine a visual redesign, schema migration, and content rewrite in one change.

### Phase 1 — Audit and repair truth
- Verify all project links and images.
- Verify deployed / in-progress / archived status against the actual project.
- Record uncertain items for the owner instead of guessing.
- Make only evidence-backed content corrections.

### Phase 2 — Improve action clarity and previews
- Make visitor actions obvious.
- Clarify projects that are installable or device-specific versus browser-playable.
- Improve screenshot quality, alt text, fallbacks, and optional enlargement.
- Preserve the existing visual identity.

### Phase 3 — Mobile/accessibility and counters
- Test responsive layouts, keyboard use, reduced motion, and screen-reader semantics.
- Verify counter math and animation behavior.
- Fix issues without introducing unnecessary dependencies.

### Phase 4 — Metadata and polish
- Propose any schema changes separately, including coordinated updates to `projects.json`, `index.html`, and `tools/check.mjs`.
- Add SEO/social metadata and favicon if appropriate.
- Consider optional desktop flourishes only after core usability work is complete.

## Definition of done

A phase is complete only when:
- The change matches this roadmap and the existing visual voice.
- No project feature, link, platform, version, or statistic has been invented.
- `projects.json` still matches the documented schema unless an approved migration updates all dependent code and documentation.
- `node tools/check.mjs` passes.
- The site has been previewed locally.
- Responsive, keyboard, and reduced-motion behavior has been checked where relevant.
- The agent reports files changed, tests run, known gaps, and anything requiring owner input.
- Effort logging and commit conventions in `PUBLISHING.md` are followed.

## Agent handoff protocol

Before starting work:
1. Read `PUBLISHING.md`.
2. Read this roadmap.
3. Inspect the current implementation and relevant project repositories; do not rely on this document as proof that a feature currently exists.
4. Identify the smallest useful phase/task and state any assumptions.

Before finishing:
1. Run `node tools/check.mjs`.
2. Preview the site if changing the UI.
3. Update this roadmap only when priorities, decisions, or verified findings materially change.
4. Report completed work, verification, remaining questions, and any owner approvals needed.
5. Follow `PUBLISHING.md` for effort logging. Never change another tool's effort row.

## Decisions reserved for the owner

Ask before:
- Changing the core retro visual identity.
- Adding fields or changing meanings in `projects.json`.
- Adding dependencies, frameworks, build tooling, analytics, cookies, or external services.
- Publishing private project links or personal information.
- Claiming a project is tested, deployed, downloadable, or visitor-ready without evidence.
- Adding visitor tracking or any other data collection.
