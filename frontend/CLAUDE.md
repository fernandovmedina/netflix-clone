# Netflix Clone — Frontend

Next.js 16 (App Router) frontend. **No backend is connected:** it makes no API requests and renders placeholder data.

**Author:** Fernando Vazquez / [@fernandovmedina](https://github.com/fernandovmedina)

---

## Stack

- **Framework:** Next.js 16 (App Router), React 19.2
- **Language:** TypeScript (strict), `@/*` path alias → project root
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`), global styles in `app/globals.css`
- **UI libs:** MUI v9 (`@mui/material` + Emotion), `@deemlol/next-icons`
- **Video:** `hls.js`
- **Package manager:** pnpm

## Commands

```bash
pnpm install
pnpm dev                  # http://localhost:3000
pnpm build
pnpm start
pnpm lint
pnpm exec tsc --noEmit
```

## Environment

`NEXT_PUBLIC_SITE_URL` (optional) is the site's own URL for page metadata. It defaults to `http://localhost:3000`.

---

## Layout

```
app/
├── page.tsx                     landing (email capture → signup)
├── login/  loginhelp/           sign in, password help
├── signup/                      regform → planform → payment → verifyEmail/linkSent
│   └── payment/{card,oxxo,gift_code}
├── home/                        authenticated area
│   ├── page.tsx  browse/        profile picker, hero + carousels
│   ├── movies/ series/ new_arrivals/ my_list/
│   ├── ManageProfiles/  settings/[uuid]/
├── watch/[assetId]/             player route (?kind=movie|episode&id=&title=)
└── admin/                       dashboard, movies/new, movies/[id], series/new, series/[id]

components/
├── Navbar · SearchBox · Hero · Carousel · CatalogPage · TitleModal · AlertMessage
├── AuthProvider                 session context
├── VideoPlayer                  hls.js ABR player
├── admin/{AdminShell, AdminTitleEditor, AdminTitlePreview, UploadPanel, StatusPill}
└── payments/{PaymentShell, DiscountField, PaymentBreakdown}

utils/
├── api/client.ts                data functions the screens call; placeholder data for now
├── placeholder-data.ts          static content returned by client.ts
├── metadata.ts                  page metadata helper
└── payments.ts                  integer-cent formatting and checkout state
```

---

## Data layer (`utils/api/client.ts`)

- The single place to connect a backend. Components import its types and functions and never call `fetch` themselves.
- Reads return `utils/placeholder-data.ts`. Admin writes, uploads, discounts and payments reject with an `ApiError` (501, "No backend is connected yet."), which the screens display.
- Login and signup accept any input. The user lives in React state only and is lost on reload.
- Favorites and watch progress are kept in memory.
- There is no route protection: `/home`, `/admin` and `/watch` are open.

## Player (`components/VideoPlayer.tsx`)

- Takes the HLS manifest URL as `src`. `app/watch/[assetId]/page.tsx` does not pass one yet, so it shows "No video source is connected yet."
- **hls.js is preferred wherever MSE exists.** The native `<video>` HLS path is only a fallback for engines without MSE (iOS Safari) — Chrome reports `canPlayType("application/vnd.apple.mpegurl")` as `"maybe"` but gives no level information, so preferring it would cost the quality menu and ABR control.
- Register the `MEDIA_ATTACHED` listener **before** calling `attachMedia()`; hls.js can emit it synchronously, and a listener added afterwards misses it, leaving the source never loaded.
- Quality menu is built from `hls.levels` (`Auto` plus each rendition). `capLevelToPlayerSize` is on.
- Error recovery is bounded: up to two network recoveries (`startLoad()`) and two media recoveries via `recoverMediaError()`. Beyond that it surfaces an error instead of retrying forever. A successful fragment load resets the counters.
- Resumes from saved watch progress when it is within 95% of the duration, and persists progress every 10 seconds.

## Playback state

`playbackState(item)` in `utils/api/client.ts` collapses `asset_id` and `asset_status` into `ready` / `processing` / `failed` / `missing`, and `playbackLabel` / `playbackHint` give the copy. Use those rather than re-deriving the state.

## Payments UI

Money is integer cents; format it for display and never do float arithmetic on it. Send only the plan and optional discount code, never a price or total. Never persist card details to browser storage.

## Conventions

- Responsive down to 375px. No page may scroll horizontally at 375 / 768 / 1024 / 1440 — the most common regression. Wide content (tables, carousels) scrolls inside its own container.
- Inputs at least 16px, or iOS Safari zooms on focus.
