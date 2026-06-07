# AGENTS.md

Personal manga collection manager — Astro + React PWA with OfflineFirst sync to Supabase. Deployed on Vercel.

## Stack

- **Bun** — runtime, package manager, dev/build
- **Astro 6** — static site generation, islands architecture
- **React 19** — interactive islands (`client:load`)
- **Tailwind CSS v4** — `@tailwindcss/vite` plugin, `@theme` tokens
- **TypeScript** — types generated from Supabase schema
- **Supabase** — PostgreSQL + RLS + Storage (for covers)
- **Dexie** — IndexedDB wrapper for local OfflineFirst storage
- **Vercel** — deployment (`vercel.json` with Bun config)

## Project structure

```
src/
├── layouts/BaseLayout.astro   — HTML shell, SVG header inline, Google Fonts
├── pages/index.astro          — entry page (client:load islands + SW registration)
├── components/
│   ├── SerieGrid.tsx          — main app: search, filters, sort, view toggle, grid
│   ├── SerieCard.tsx          — card (grid/list/cover modes)
│   ├── DetailModal.tsx        — detail view with volume toggles
│   ├── FormModal.tsx          — add/edit form
│   ├── VolumeToggle.tsx       — reusable volume state toggle grid
│   └── SyncStatus.tsx         — sync indicator (bottom-left)
├── lib/
│   ├── db.ts                  — Dexie database (IndexedDB)
│   ├── series.ts              — OfflineFirst data access (local → sync queue → Supabase)
│   ├── sync.ts                — sync manager (pull/push/seed)
│   ├── supabase.ts            — Supabase client (env vars, graceful fallback)
│   ├── types.ts               — TypeScript types + derive helpers
│   ├── utils.ts               — pct, notaCls, VOL_STATE_LABELS
│   ├── network.ts             — online/offline detection
│   └── seed.ts                — initial 33 entries synced with manga_data.json
└── styles/global.css           — Tailwind import + @theme tokens + base styles
public/
├── manifest.json               — PWA manifest
├── sw.js                       — service worker (cache-first for static assets)
├── icon.svg                    — PWA icon
├── favicon.ico / favicon.svg
```

## OfflineFirst data flow

1. App reads/writes local IndexedDB via Dexie (instant, works offline)
2. Writes also enqueue a `syncQueue` item
3. Sync manager (`sync.ts`) processes queue when online + Supabase is configured
4. Pulls from Supabase on startup (if online) to catch remote changes
5. Conflict resolution: last-write-wins (timestamp-based)
6. `network.ts` detects online/offline and triggers sync automatically
7. Service worker (`sw.js`) caches static assets for offline PWA access

## Key commands

```bash
bun run dev        # Astro dev server (Vite HMR)
bun run build      # Static build to dist/
bun run preview    # Serve built dist/ locally
```

## Script loading & client-side only code

- `index.astro` SSR-renders the shell; React islands hydrate via `client:load`
- Browser-only code (Dexie, IndexedDB, `window`, `navigator`) guarded with `typeof window !== "undefined"` for SSR safety
- Service worker registered via inline `<script is:inline>` in index.astro

## Environment variables (Supabase)

```bash
PUBLIC_SUPABASE_URL=https://your-project.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Without these, the app works fully offline using seed data + IndexedDB. When configured, sync is automatic.

## Vercel deployment

`vercel.json` already configured:
- Framework: astro
- Install: `bun install`
- Build: `bun run build`
- Output: `dist/`

## Data schema (Supabase)

```sql
series (id, titulo, autor, editorial, estado_manga, estado_col, total_vols, nota, cover_url, created_at)
volumes (id, serie_id, numero, estado) -- UNIQUE(serie_id, numero)
```

RLS policies: permissive by default (single-user). Add `user_id` + RLS for multi-user.

## Installed skills (`.agents/skills/`)

| Skill | When it activates |
|---|---|
| `frontend-design` | Building or styling web UI, components, pages |
| `git-commit` | Creating git commits with conventional commit messages |
| `improve-codebase-architecture` | Refactoring, decoupling modules, improving structure |
| `tailwind` | Adding/changing Tailwind CSS classes or config |
| `typescript-advanced-types` | Writing complex TypeScript types or generics |
| `web-design-guidelines` | Auditing UI for accessibility, UX, and design compliance |
| `supabase` / `supabase-postgres-best-practices` | Working with Supabase or PostgreSQL |
| `vercel-react-best-practices` | Writing React components in Vercel projects |
