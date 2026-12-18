# Magic Millets

Website for Magic Millets Pvt. Ltd., Nashik: manufacturer and supplier of premium bhagar
(little millet) since 1959.

Built with Next.js 16 (App Router, every page prerendered as static), React 19, Tailwind CSS 4,
and Three.js through React Three Fiber for the three hand-built scenes:

- **Brand packs** on the home page: the real 500g pouch, turning between the five bhagar brands
  inside a swirl of grain.
- **Millet field** on the home page and Why Millets: a field of seed heads moving in the wind.
- **Seed tray** on Products: a woven tray whose heap changes with the selected millet seed.

Each scene loads only near the viewport, pauses offscreen, drops detail on phones and slow
devices, and shows a still image when WebGL or motion is unavailable.

## Commands

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

## Content and images

All copy lives in `src/content/site.ts`.

Brand photos live in `public/images` and go through `media()` in `src/lib/media.ts`.

The enquiry and contact forms open a pre-filled WhatsApp chat or email, so the site needs no
mail server.

Old `.php` addresses redirect to the new pages (see `next.config.ts`).
