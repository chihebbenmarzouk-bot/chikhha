# Football Pantheon

A minimal black-and-gold Next.js app ranking the **top 500 male football players** from the **2009-10 era onward** (when broad performance stats are reliably available).

## Design decisions (self-answered)

- **Stack**: Next.js (App Router, TypeScript) with `output: 'export'` for GitHub Pages static deployment. No server required.
- **Era cutoff**: 2009-10 onward, chosen as the practical start for widely available detailed stats (goals, assists, dribbles, key passes, defensive actions, GK stats).
- **Data**: Reproducible local JSON dataset generated via `scripts/generate-data.mjs`. Includes a seed of real elite players and deterministic synthetic fillers to reach a 500-player pool. Can be replaced/extended by importing your own CSV/JSON into the same schema.
- **Scope**: Male football, active + retired, evaluated on accomplishments to date (no potential bonus).
- **Stats normalization**: Position-normalized (GK/DF/MF/FW) with a blend of career volume and per-90 efficiency, plus a minimum-minutes reliability factor.
- **Ranking**: Tiered lexicographic priority — **Stats tier > Trophies > Crucial moments & World Impact**. Stats tier size is configurable in the simulator.
- **Trophies**: Prestige-weighted score (World Cup, continental cups, UCL, leagues, etc.) and raw trophy count displayed in player detail.
- **Impact**: Hybrid model combining verifiable knockout/finals/captaincy/awards signals and a documented cultural-tactical impact index.
- **UI**: English, minimal "Pantheon" editorial style in black and gold. Top 3 podium, strict #1-#500 list, search/filters, click-through player detail, 1v1 comparison, and a discreet default-collapsed formula simulator (saved to localStorage).

## Run locally

```bash
npm install
npm run generate:data   # regenerate data/players.json
npm run dev
```

## Build for GitHub Pages

```bash
npm run build
```

The static site is emitted to `out/`. For project pages, set `NEXT_PUBLIC_BASE_PATH=/your-repo-name` before build.

## GitHub Actions deploy

A workflow is included at `.github/workflows/deploy.yml`. Enable GitHub Pages (Source: GitHub Actions) in repo settings and push to `main`.

## Data schema

See `lib/types.ts`. Key fields: identity, position/status/era, raw stats, trophy record, impact record, and bio/methodology note. Scoring logic is in `lib/scoring.ts`.
