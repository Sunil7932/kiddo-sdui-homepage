# Kiddo — Server-Driven UI Homepage

**Live demo:** https://sunil7932.github.io/kiddo-sdui-homepage/

This is my build of the Kiddo homepage. The idea behind it is simple but powerful: the
**entire homepage is described by JSON**, not hardcoded into the app. Every banner, product
grid, carousel, theme colour, and even what happens when you tap something — all of it comes
from a payload the server sends. The app itself is just a renderer that reads that payload and
draws the screen.

Why build it this way? Because a q-commerce app like Kiddo runs constant campaigns — Diwali,
Back to School, Summer sales. If every campaign needed an App Store / Play Store release,
the marketing team would be stuck waiting days for approvals. With a server-driven UI, they
change the JSON and the homepage updates instantly, for everyone, with **zero app releases**.

It runs on **iOS, Android, and the web** from one codebase.

---

## Table of contents

1. [Running it](#running-it)
2. [The big picture](#the-big-picture)
3. [The JSON payload](#1-the-json-payload)
4. [Component Registry (the factory)](#2-component-registry--the-factory)
5. [The renderer & performance](#3-the-renderer--performance)
6. [Resilience — surviving bad data](#4-resilience--surviving-bad-data)
7. [Nested carousels](#5-nested-carousels)
8. [The Action Dispatcher](#6-the-action-dispatcher)
9. [Live theming (OTA)](#7-live-theming-ota)
10. [Render isolation — the hard part](#8-render-isolation--the-hard-part)
11. [The three campaigns](#9-the-three-campaigns)
12. [Tech choices](#tech-choices)
13. [Folder structure](#folder-structure)
14. [How the brief maps to the code](#how-the-brief-maps-to-the-code)

---

## Running it

```bash
npm install
npx expo start          # then press i (iOS), a (Android), or w (web)
```

Just want it in a browser?

```bash
npx expo start --web
```

Production web build:

```bash
npx expo export --platform web   # output goes to ./dist
```

---

## The big picture

The whole design rests on one principle: **the UI components are "dumb."** A `ProductCard`
doesn't know what a cart is, doesn't know about the network, and doesn't know any business
rules. It just draws itself and, when tapped, hands its action object to one central place
that decides what to do. This keeps every component tiny, reusable, and easy to test.

Here's the journey from JSON to pixels, and from a tap back to state:

```
   ┌──────────────────────────────────────┐
   │  JSON payload                         │   src/data/homepage.json
   │  { theme, blocks: [ ... ] }           │   src/data/campaigns/*.json
   └───────────────────┬──────────────────┘
                       │  parsed into typed SDUIBlock[]
                       ▼
   ┌──────────────────────────────────────┐
   │  SDUIRenderer                         │   ONE vertical virtualized list
   │  FlashList (native) / ScrollView (web)│   stable keyExtractor + memo rows
   └───────────────────┬──────────────────┘
                       │  for each block, ask: "who renders this type?"
                       ▼
   ┌──────────────────────────────────────┐         type not registered?
   │  ComponentRegistry.resolve(type)      │  ───────────────────────────►  return null
   │  a Map<string, Component>  (factory)  │      (e.g. "NEW_COMPONENT_V2")  → skipped,
   └───────────────────┬──────────────────┘                                   feed survives
                       │  returns the matching component
        ┌──────────────┼─────────────────────┬───────────────────┐
        ▼              ▼                       ▼                   ▼
   BannerHero    ProductGrid2x2        DynamicCollection      (add more anytime)
        │              │                       │
        └──────────────┴───────────┬───────────┘
                                   │  user taps → component emits its raw action object
                                   ▼
   ┌──────────────────────────────────────┐
   │  handleAction(action)                 │   ADD_TO_CART · REMOVE_FROM_CART · DEEP_LINK
   │  one central dispatcher (hash-map)    │   NAVIGATE · APPLY_MYSTERY_GIFT_COUPON · SHARE
   └───────────────────┬──────────────────┘
                       ▼
   ┌───────────────────────────┐     ┌──────────────────────────┐
   │  Zustand stores           │     │  ThemeContext            │
   │  cart · orders · checkout │     │  live OTA theme palette  │
   └───────────────────────────┘     └──────────────────────────┘
```

---

## 1. The JSON payload

Every screen is an array of **blocks**. Each block has an `id`, a `type` string, and its own
data. Interactive elements carry an `action`. A trimmed example:

```jsonc
{
  "theme": { "primary": "#FF6B8A", "background": "#FFFFFF", "accent": "#FFD93D", ... },
  "blocks": [
    { "id": "hero-1", "type": "BANNER_HERO", "image": "...", "title": "Mega Baby Sale",
      "action": { "type": "DEEP_LINK", "payload": { "url": "/sale/mega-baby" } } },

    { "id": "collection-1", "type": "DYNAMIC_COLLECTION", "title": "Summer Essentials",
      "items": [ { "id": "prod-101", "name": "Cotton Romper", "price": 499,
                   "action": { "type": "ADD_TO_CART", "payload": { "id": "prod-101" } } } ] },

    { "id": "grid-1", "type": "PRODUCT_GRID_2X2", "title": "Sleep Solutions",
      "products": [ /* 4 items */ ] },

    { "id": "x", "type": "NEW_COMPONENT_V2" }   // unknown on purpose — see Resilience
  ]
}
```

The whole schema is **fully typed** in `src/types/schema.ts` and `src/types/actions.ts`, so
the dynamic payload is still type-safe end to end (TypeScript strict mode).

---

## 2. Component Registry — the factory

Instead of a giant `switch (block.type)` that grows forever, block types are **registered
into a `Map`** at startup. Adding a new block type is one line and the renderer never changes.

```
  App startup                          Render time
  ───────────                          ───────────
  register("BANNER_HERO",   …)         block.type = "PRODUCT_GRID_2X2"
  register("PRODUCT_GRID_2X2", …)   ┌─►        │
  register("DYNAMIC_COLLECTION",…)  │          ▼
        │                           │   registry.get("PRODUCT_GRID_2X2")
        ▼                           │          │
   Map { type → Component } ────────┘          ▼
                                        <ProductGrid2x2 data={block} />
```

`src/registry/ComponentRegistry.ts` is ~20 lines: `register`, `resolve`, `has`. That's the
whole "engine" for mapping data to UI — clean and scalable.

---

## 3. The renderer & performance

Everything streams through **one** vertical list (`src/engine/SDUIRenderer.tsx`):

- **`@shopify/flash-list`** on native for high-framerate, virtualized scrolling.
- A strict **`keyExtractor`** (`item.id`) so React never confuses rows while recycling.
- Each row is wrapped in **`React.memo`** with a custom comparator (`id` + `type`), so a row
  only re-renders if it actually changes.
- The web build swaps in a `ScrollView` through a `SDUIRenderer.web.tsx` platform file, since
  FlashList's virtualization is a native concern.

So even with 30+ heavy blocks (banners, grids, and horizontally-scrolling carousels), the feed
stays smooth and memory stays flat.

---

## 4. Resilience — surviving bad data

Real backend payloads are messy: a new block type ships before the app supports it, a field is
missing, an image 404s. The renderer is built to **never crash** on any of it.

```
   block ──► registry.resolve(type)
                     │
        ┌────────────┴─────────────┐
        ▼                          ▼
   found component            null (unknown type)
        │                          │
        ▼                          ▼
   <BlockErrorBoundary>      return null  ──► block silently skipped,
        │                                      rest of the feed is untouched
        ▼
   render block
        │
   throws while rendering?
        │
        ▼
   boundary catches it ──► that one block disappears, feed keeps scrolling
```

On top of that:
- Blocks missing an `id`/`type` are filtered out before rendering.
- Empty product lists render nothing instead of an empty shell.
- **Images that fail to load** fall back to a clean themed placeholder (🧸 for products, a
  colour block for banners) — no blank white cards.

The mock payload deliberately includes a `NEW_COMPONENT_V2` node to prove unknown types are
dropped quietly.

---

## 5. Nested carousels

`DYNAMIC_COLLECTION` is a horizontal `FlatList` living **inside** the vertical feed
(`src/components/blocks/DynamicCollection.tsx`). The tricky bit is making the two scroll
directions not fight each other. It's tuned with `getItemLayout` (so item positions are known
without measuring), `removeClippedSubviews`, windowing, and snap-to-interval — so dragging a
carousel sideways never stutters or steals the vertical scroll momentum.

---

## 6. The Action Dispatcher

Every tappable node carries a declarative action. The component just forwards it; a single
`handleAction()` (`src/engine/ActionDispatcher.ts`) decides what it means. Here's the full
"add to cart" round-trip:

```
  User taps ADD on a ProductCard
        │
        ▼
  card forwards its action object  →  handleAction({ type:"ADD_TO_CART", payload:{ id,… } })
        │                                         │
        │                                         ▼
        │                              look up handler in the map
        │                                         │
        │                                         ▼
        │                              cartStore.addToCart(item)   ← business logic lives here
        │                                         │
        │                          ┌──────────────┴───────────────┐
        ▼                          ▼                              ▼
  (card knows nothing      cart badge count updates       ONLY this card re-renders
   about the cart)         (subscribes to total)          (subscribes to its own qty)
```

The same node could just as easily carry `APPLY_MYSTERY_GIFT_COUPON` or `DEEP_LINK` — the card
code doesn't change at all. New action types are just new entries in the handler map.

---

## 7. Live theming (OTA)

The payload's colour palette is injected into a React Context at the root. Every component
reads its colours from that context instead of hardcoding them, so switching a campaign
re-skins the **entire** app in one render.

```
   active payload.theme  ─►  <ThemeProvider value={theme}>
                                        │
              ┌─────────────────────────┼──────────────────────────┐
              ▼                         ▼                            ▼
        Header (primary)        ProductCard (border,         CTA buttons (accent)
                                 price colour)
                              all read useTheme() — change the provider, everything re-skins
```

---

## 8. Render isolation — the hard part

The toughest requirement: tapping "add" on **one** card must update the global cart count
instantly, but must **not** re-render the other 30+ blocks on screen.

The trick is selector-based subscriptions. The cart is a Zustand store, and each card
subscribes to **only its own quantity**:

```js
const count = useCartItemCount(product.id);   // selector → re-renders only when MY qty changes
```

So the update graph looks like this — narrow, not broad:

```
   addToCart("prod-101")
        │
        ▼
   cart store updates
        │
        ├────────────► ProductCard "prod-101"   ✅ re-renders (its count changed)
        ├────────────► Cart badge               ✅ re-renders (subscribes to total)
        │
        ╳ ProductCard "prod-102"   ── not subscribed to 101 → NO re-render
        ╳ BannerHero, Grids, the other 28 blocks → NO re-render
```

Combined with the `React.memo` row boundaries in the renderer, mutating one card touches
almost nothing else. This is the part I'm happiest with.

---

## 9. The three campaigns

Each campaign is its own payload (`src/data/campaigns/`) and swaps the theme, the blocks, and a
full-screen Lottie animation — all at runtime, no rebuild:

| Campaign | Theme | Signature content |
|---|---|---|
| **Back to School** | bold blue + yellow | "Lunchboxes & Bags" row, falling-pencils Lottie |
| **Summer Playhouse** | cool ocean blue | "Petting Zoo Tickets" booking row, splash Lottie |
| **Mystery Gift Carnival** | carnival red | confetti Lottie, `APPLY_MYSTERY_GIFT_COUPON` nodes |

Switching one is instant:

```
   tap "Carnival"  ─►  campaign store sets active = carnival
                              │
            ┌─────────────────┼─────────────────────┐
            ▼                 ▼                       ▼
      new theme         new blocks[]          full-screen overlay
      (red palette)     (mystery boxes)       (confetti Lottie)
            │                 │                       │
            ▼                 ▼                       ▼
      whole app re-skins   feed re-renders     overlay plays ON TOP, but with
      via ThemeContext     from new payload    pointerEvents:'none' so the app
                                               underneath stays fully tappable
```

The overlay floats above everything yet lets every tap pass through to the app beneath it, and
campaign media is loaded through a cached image pipeline.

---

## Tech choices

| Concern | Choice | Why |
|---|---|---|
| Framework | React Native + Expo (SDK 56) | one codebase → iOS, Android, web |
| Language | TypeScript (strict) | the dynamic schema + actions are fully typed |
| Lists | `@shopify/flash-list` | high-framerate virtualized rendering on native |
| Animations | `lottie-react-native` / `lottie-react` | campaign overlays |
| State | Zustand + React Context | local, selector-based, avoids global re-renders |
| Images | `expo-image` | built-in caching + graceful error fallback |

---

## Folder structure

```
src/
├── engine/        SDUIRenderer (+ .web), ActionDispatcher          ← the core engine
├── registry/      ComponentRegistry (the factory)
├── components/
│   ├── blocks/    BannerHero · ProductGrid2x2 · DynamicCollection · FullScreenOverlay
│   ├── common/    ProductCard · CartDrawer · Checkout/Detail/Orders screens · ErrorBoundary
│   └── campaigns/ CampaignSwitcher
├── context/       ThemeContext (OTA theming)
├── store/         cart · checkout · orders  (Zustand)
├── hooks/         useCampaign · useResponsive
├── types/         schema.ts · actions.ts  (full structural typing)
└── data/          homepage.json + campaigns/*.json  (mock SDUI payloads)
```

---

## How the brief maps to the code

| Requirement | Where it lives |
|---|---|
| JSON schema & Component Registry (factory) | `registry/ComponentRegistry.ts`, `types/` |
| BANNER_HERO / PRODUCT_GRID_2X2 / DYNAMIC_COLLECTION | `components/blocks/` |
| Graceful drop of unknown types | `engine/SDUIRenderer.tsx` + `common/BlockErrorBoundary.tsx` |
| Nested horizontal list that keeps vertical momentum | `components/blocks/DynamicCollection.tsx` |
| Central `handleAction` dispatcher | `engine/ActionDispatcher.ts` |
| Single vertical FlashList + keyExtractor + memo | `engine/SDUIRenderer.tsx` |
| 3 live campaigns + full-screen overlay (`pointerEvents:none`) | `hooks/useCampaign.ts`, `data/campaigns/`, `components/blocks/FullScreenOverlay.tsx` |
| OTA theming via Context | `context/ThemeContext.tsx` |
| Cart updates with per-card render isolation | `store/cartStore.ts`, `components/common/ProductCard.tsx` |

---

## A couple of notes

- **Responsive:** edge-to-edge on phones, a comfortable centered layout on wide screens.
- The mock JSON mimics a real backend gateway response, so the renderer is doing genuine
  parsing — nothing is hand-shaped to make rendering easy.
