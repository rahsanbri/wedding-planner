<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## UI & Design System Standard (`DESIGN.md`)

Seluruh perubahan atau penambahan fitur antarmuka pada **Wedding Planner A&M** **wajib** mengikuti [`DESIGN.md`](./DESIGN.md) sebagai single source of truth:

- Gunakan semantic CSS tokens (`var(--bg-canvas)`, `var(--ink-primary)`, `var(--bronze)`, `var(--espresso)`, `var(--sage)`, dll.) dari `src/app/globals.css` dan komponen bersama di `src/components/ui/Primitives.tsx`.
- Jaga prinsip anti-AI Slop: proporsi compact, tipografi Cormorant Garamond + Manrope (`.num` untuk angka), glassmorphism selektif, tanpa emoji sebagai ikon UI, dan tanpa dummy data.
- Setiap halaman baru atau perubahan layout wajib diuji responsivitasnya untuk smartphone (360–412px), tablet portrait/landscape (800×1280 / 1280×800), laptop (1280×720 / 1366×768), dan monitor 1920×1080 dengan target WCAG 2.2 AA.
