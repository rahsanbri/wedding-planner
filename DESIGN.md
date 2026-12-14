# DESIGN.md — Wedding Planner A&M Design System

Single source of truth untuk seluruh pengembangan UI/UX, layout responsif, aksesibilitas, dan standar performa pada aplikasi **Wedding Planner A&M**.

---

## 1. Brand Identity & Creative Direction

**Konsep Utama:** Modern Luxury Wedding × Editorial Design × Refined Glassmorphism × Personal Planning Dashboard

Karakter visual yang harus selalu dijaga:
- **Personal & Intimate:** Dirancang khusus untuk perjalanan pernikahan A&M, bukan template SaaS generik.
- **Editorial & Refined:** Kontras tipografi serif editorial dan sans-serif fungsional yang tenang, proporsional, dan rapi.
- **Functional First:** Mengutamakan kejelasan data, kecepatan navigasi, dan efisiensi harian di atas dekorasi berlebih.
- **Restraint (Anti-AI Slop):** Setiap elemen harus punya fungsi nyata terhadap produktivitas, hierarki visual, atau identitas A&M.

---

## 2. Semantic Color Tokens (`src/app/globals.css`)

Seluruh komponen **wajib** memakai CSS custom properties (`var(--...)`) dari `src/app/globals.css`. Hindari hardcoded hex baru di file komponen.

| Token | Nilai | Fungsi | Standar Kontras |
|---|---|---|---|
| `--bg-canvas` | `#F8F5EF` | Latar belakang utama (Warm Ivory) | Canvas dasar |
| `--bg-sidebar` | `#F4EFE6` | Latar navigasi samping (Warm Linen) | Pemisah halus |
| `--bg-subtle` | `#F2ECE2` | Permukaan sekunder, badge netral, track progress | — |
| `--bg-surface` | `#FFFFFF` | Kartu utama, tabel, form | Kontras tinggi |
| `--bg-surface-warm` | `#FCFBF8` | Baris tabel hover, form container, sub-card | — |
| `--bg-glass` | `rgba(255, 253, 249, 0.78)` | Topbar sticky, Bottom Nav, Auth card | Fallback opaque |
| `--bg-glass-strong` | `rgba(255, 253, 249, 0.90)` | Plakat ringkasan di atas imagery hero | Fallback opaque |
| `--espresso` / `--ink-primary` | `#362B25` | Teks utama, tombol aksi primer, active tab/nav | 13.1:1 vs Ivory (AAA) |
| `--ink-secondary` | `#5E4E45` | Deskripsi, teks pendukung, label form | 7.1:1 vs Ivory (AAA) |
| `--ink-muted` | `#736358` | Metadata, placeholder, timestamp | 5.2:1 vs Ivory (AA) |
| `--champagne` | `#D8BFA0` | Garis aksen, divider timeline, border highlight | Dekoratif/aksen |
| `--rose-taupe` / `--rose-taupe-ink` | `#B99587` / `#7D5749` | Aksen romantis sekunder, progress checklist | 5.7:1 (AA) |
| `--sage` / `--sage-ink` | `#879682` / `#475B43` | Status positif, pelunasan, RSVP hadir | 7.0:1 (AAA) |
| `--bronze` | `#8C5E3C` | Aksen interaktif, link, ikon aktif | 5.2:1 (AA) |
| `--status-success-*` | `#ECF2EA` / `#3E583B` | Status lunas / hadir / tersinkron | AA+ |
| `--status-warning-*` | `#FBF3E4` / `#825317` | Status DP / menunggu / sinkronisasi tertunda | AA+ |
| `--status-danger-*` | `#FBECEF` / `#99323B` | Belum bayar / berhalangan / aksi hapus | AA+ |

---

## 3. Typography Hierarchy (`src/app/layout.tsx`)

- **Editorial Serif (`font-serif`):** `Cormorant Garamond` (500, 600, 700, italic) — khusus judul halaman, monogram A&M, angka KPI utama, dan judul bagian.
- **Functional UI Sans (`font-sans`):** `Manrope` (400, 500, 600, 700) — seluruh navigasi, label, tabel, form, dan teks isi.
- **Tabular Figures (`.num`):** Wajib pada seluruh nominal Rupiah, persentase, jumlah pax, tanggal, dan kolom angka (`lining-nums tabular-nums`) agar rata tinggi dan rata vertikal.

| Level | Ukuran | Font | Kegunaan |
|---|---|---|---|
| Dashboard Hero H1 | `26px–34px` (`leading-[1.12]`) | Cormorant Garamond 600 | Judul utama beranda (maks 1 baris di desktop) |
| Page H1 | `24px–28px` | Cormorant Garamond 600 | Judul halaman modul (`PageHeader`) |
| Section H2 | `18px–21px` | Cormorant Garamond 600 | Judul bagian & kartu analitik |
| Card / Row Title | `13px–14px` | Manrope 600 | Judul acara, item checklist, nama vendor/tamu |
| Body & Table | `12px–14px` | Manrope 400–500 | Konten operasional & tabel |
| Micro Label / Eyebrow | `10.5px–11px` uppercase | Manrope 600 (`tracking-[0.08–0.14em]`) | Label kolom, eyebrow, metadata |

---

## 4. Layout, Spacing & Information Density

- **Spacing Scale:** `4, 8, 12, 16, 20, 24, 32 px`.
- **Content Max Width:** `max-w-[1440px] mx-auto` pada `<main>` agar nyaman dan proporsional pada monitor 22" (`1920×1080`) tanpa stretched layout.
- **Desktop Sidebar:** `232px` expanded, `64px` collapsed icon rail (tersimpan di `localStorage`).
- **Sticky Topbar:** `56px` desktop/tablet (`52px` mobile), selalu menampilkan pencarian (`Ctrl+K`), notifikasi, dan tombol tambah cepat di seluruh halaman.
- **Hero Overview Desktop:** Target tinggi `130–170px` sehingga 4 KPI utama, 4 Rangkaian Acara, dan Pusat Kendali langsung terlihat di laptop `1366×768` zoom 100%.

---

## 5. Adaptive Multi-Device Patterns

Satu codebase & satu design system dengan perilaku adaptif berbasis breakpoint konten:

1. **Smartphone (`< 768px` — Realme 10, Redmi Note 11; 360–412px):**
   - Sticky bottom navigation (`MobileBottomNav`, 5 tab utama: Beranda, Budget, Checklist, Tamu, Menu) + safe-area inset (`pb-safe`).
   - Konten memiliki `pb-24` agar tidak tertutup bottom bar.
   - Tabel otomatis beralih menjadi stacked cards yang ramah sentuhan.
   - Target sentuh kontrol utama minimal `40–44px` (`min-h-[40px]` / `44px`).
   - Backdrop blur direduksi (`4–6px`) untuk menjaga kelancaran rendering di perangkat kelas menengah.
2. **Tablet (`768px–1023px` Portrait & `1024px–1279px` Landscape — Xiaomi Pad 6; 800×1280 & 1280×800):**
   - Portrait (`md`): Navigation rail `64px` tetap aktif di sisi kiri + drawer penuh saat tombol menu diketuk.
   - Landscape (`lg`): Sidebar `220px` yang dapat diperkecil menjadi `64px`.
   - Grid 2–4 kolom adaptif dan tabel penuh tanpa clipping horizontal.
3. **Laptop (`1280×720` – `1536×864`) & Monitor Eksternal (`1920×1080`):**
   - Komposisi asimetris `12-column` (`7 + 5` pada dashboard command center).
   - Sidebar collapsible `220px` ↔ `64px`.
   - Route-level code splitting via `next/dynamic` untuk menjaga initial bundle ringan.

---

## 6. Refined Glassmorphism & Imagery Rules

- Gunakan `.glass-panel` dan `.glass-card` **secara selektif** hanya pada surface berlapis (Topbar, Bottom Nav, Auth card, dan plakat countdown di atas foto hero).
- Kartu data utama, tabel, dan form **wajib** memakai `.editorial-card` (opaque `#FFFFFF`) demi keterbacaan dan performa scroll.
- `@supports not (backdrop-filter)` menyediakan fallback opaque otomatis.
- Imagery latar (`/editorial-botanical-hero.webp`) harus bersih tanpa teks, kartu, atau watermark tersembunyi.

---

## 7. Reusable Primitives (`src/components/ui/Primitives.tsx`)

- `AmRingsLogo` — Monogram cincin A&M tunggal untuk Auth Gate, Sidebar, dan Mobile Header.
- `PageHeader` — Header halaman konsisten (back button, eyebrow, serif H1, subtitle, action slot).
- `StatusBadge` — Penanda status editorial (`neutral`, `success`, `warning`, `danger`, `accent`) dengan opsi titik status.
- `EmptyState` — Tampilan kosong informatif dalam Bahasa Indonesia disertai tombol aksi langsung.
- `.field-input` — Input/select/textarea standar (`min-h-[40px]`, border & focus state seragam).

---

## 8. Accessibility, Motion & Anti-AI Slop Checklist

- Target **WCAG 2.2 AA**: kontras teks ≥ 4.5:1, `:focus-visible` outline bronze jelas, ikon dekoratif memakai `aria-hidden="true"`, tombol ikon punya `aria-label`.
- Dukung `prefers-reduced-motion: reduce` secara global.
- Fitur drag-and-drop (Kanban) wajib menyediakan alternatif non-drag (`<select>` pindah fase).
- **Anti-AI Slop:** Dilarang menggunakan emoji sebagai ikon UI, hero oversized, heading 3+ baris yang terpotong, kartu identik berulang tanpa variasi fungsi, atau data dummy pada dashboard produksi.
