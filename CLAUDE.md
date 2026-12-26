# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
```

There are no test or lint scripts configured.

## Architecture

**Next.js 14 App Router** site for a furniture accessories e-commerce brand. No backend database — all product data lives in React Context + `localStorage`.

### Directory Structure

- `app/(site)/` — Main website pages (home, products, about, contact) using a route group
- `app/admin/` — PIN-protected admin dashboard (PIN checked server-side, see Admin Panel)
- `app/api/upload/` — Image upload API route (Vercel Blob or base64 fallback)
- `components/` — Reusable UI components
- `context/ProductsContext.js` — Central state: products array + featured IDs

### Data Flow

`ProductsContext` is the single source of truth. It seeds 12 default products, syncs to `localStorage` (`elw_products`, `elw_featured`), and is consumed by all pages. There is no external API for product data.

**Product model shape:**
```js
{
  id, name, category, emoji, price, img, description,
  variants: [{ name, type: 'color'|'size'|'type', options: [...] }]
}
```
Categories: `Handles`, `Hinges`, `Slides`, `Fittings`, `Legs`, `Locks`

### Image Storage

Images upload to **Vercel Blob** via `POST /api/upload`. Requires env var `BLOB_READ_WRITE_TOKEN`. Without it, the API returns base64 data URLs (local dev fallback). `next.config.mjs` whitelists `*.public.blob.vercel-storage.com` for `next/image`.

### Styling

Tailwind CSS with custom `brand` color tokens defined in `tailwind.config.js`:
- `brand-bg: #050d1a` — dark background
- `brand-primary: #0ea5e9` — sky blue accent
- `brand-deep: #1e40af` — deep blue

Glass-morphism utility classes (`.glass`, `.glass-card`, `.neon-card`, `.glow-btn`) are defined in `app/globals.css`.

### Key Components

- `HeroVisual` — Uses `@splinetool/react-spline` for 3D scene; must be dynamically imported (`ssr: false`)
- `ProductModal` — Variant selector with dynamic image switching per variant option
- `ScrollReveal` — Intersection Observer wrapper for scroll-in animations
- `CustomCursor` — Global custom cursor; client-only

### Admin Panel

Route `/admin` — the PIN is the `ADMIN_PIN` env var (never in code). `POST /api/admin/login` checks it server-side (10 wrong tries per IP per 15 min, counted in KV) and sets an httpOnly signed cookie `elw_admin` (12h, HMAC keyed with `ADMIN_SESSION_SECRET` + PIN, so changing either logs everyone out). Every `POST` on `/api/products`, `/api/gallery`, `/api/hero`, `/api/upload` calls `requireAdmin()` from `lib/adminAuth.js`; client write calls go through `lib/adminFetch.js`, which drops back to the PIN screen on 401. Both env vars are required — without them login returns 503.

To change the PIN: update `ADMIN_PIN` in Vercel and redeploy.

Supports full product CRUD, variant builder, image upload/crop, and featured product management (max 4).
