# Project memory

## Product intent & audience

- Personal Arabic-language friendship/celebration site (Vite + React), recently extended with a Christmas theme mode alongside an original look; audience is close friends, warm Iraqi-dialect copy.
- Single-page site with sections: Hero, Message, ThankYouCards, LittleThings, ForYou, Appreciation, Letter, Surprise, FinalMessage, plus a dedicated Tree section.

## Brand personality & voice

- Warm, affectionate, personal; all copy in Iraqi Arabic dialect preserving friendship meaning.
- Christmas copy lives in `christmasSiteData.ts` (same structure as `siteData.ts`); original dataset unchanged.

## Visual design & UX direction

- Christmas theme via `data-theme="christmas"` on document root, overriding CSS custom properties in `index.css`: dark Christmas green, ivory, cranberry/red, vintage gold; restyles backgrounds, borders, shadows, text gradients, hover, selection, scrollbar. Original theme fully intact when off.
- Theme choice persisted in localStorage and restored on reload.
- Active dataset + theme state shared through React context; all sections read from the active data set.
- Theme toggle appears in three places: intro screen, desktop navbar, mobile navbar; Arabic label, `aria-pressed`, keyboard support; must not conflict with the login button.
- Christmas tree: procedural Canvas 2D engine in `src/engine/christmas/` (geometry, renderer, animation timeline, math, seeded RNG): 24 foliage layers, 48 ornaments, 3.6-turn spiral ribbon, 170 twinkling lights, pulsing gold star, 5 gifts, multi-layer snowfall; ~10s assembly animation then slow rotation; renders into the Tree section after the Hero.
- Performance & accessibility: automatic quality tiering, render loop pauses when tab hidden or Christmas mode off, static placeholder + explicit play button under `prefers-reduced-motion`; foliage filtered per-frame on low quality — cached to avoid allocations.

## Decisions, constraints & rationale

- Follows `.bolt/prompt` global instructions (JSX, Tailwind, lucide-react, `@/` alias; no extra UI packages unless necessary).
- Dual data sets by design: `siteData.ts` (original) and `christmasSiteData.ts` (Christmas) with identical structure; sections swap via context, avoiding per-section conditionals.
- Shared animation/geometry types: `Projected` defined in `math.ts` (not exported from `types`); `glyph` typed as string.
- Verification gate: `npm run typecheck`, `npm run lint`, `npm run build` all pass (one harmless lint warning).
- Full-screen WebGL/Canvas intro precedes main content (login/enter button referenced in navbar logic).

## Open questions & assumptions

- Not visually verified in a browser: both theme states, toggle placement, and tree rendering need confirmation in preview.
- Only one lint warning remains; confirm it's safe to leave.
- Tree quality tiers untested on real low-end devices; snowfall density may need tuning.
- Whether login/enter gating should behave differently per theme is undecided.