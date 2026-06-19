# Kiddo — Server-Driven UI Homepage

**Live demo:** https://sunil7932.github.io/kiddo-sdui-homepage/

This is my take on the Kiddo homepage: a React Native app where the **entire homepage is
described by JSON**, not hardcoded in the app. The screen you see — banners, product grids,
horizontal carousels, festival themes — is built at runtime from a payload the "server" sends.
That means marketing can launch a Diwali sale or a summer campaign by changing JSON, with no
app-store release.

The app is basically a renderer. It reads the payload, figures out what each block is, draws
it, and wires up every tap through one place. It runs on iOS, Android, and the web from the
same code.

## Running it

```bash
npm install
npx expo start          # press i for iOS, a for Android, w for web
```

If you just want to see it in a browser:

```bash
npx expo start --web
```

And to make a production web build:

```bash
npx expo export --platform web   # output goes to ./dist
```

## How it works

The whole thing is built around one idea: **the UI components are "dumb."** They don't know
about the cart, the network, or business rules. They just draw what they're given and shout
"someone tapped me" — a central dispatcher decides what that means.

Here's the flow, from JSON to pixels to actions:

```
        ┌─────────────────────────────────┐
        │   JSON payload                  │   homepage.json
        │   theme + blocks[]              │   campaigns/*.json
        └───────────────┬─────────────────┘
                        │
                        ▼
        ┌─────────────────────────────────┐
        │   SDUIRenderer                  │   one vertical virtualized list
        │   (FlashList on native)         │   keyExtractor + React.memo rows
        └───────────────┬─────────────────┘
                        │  looks up each block by its "type" string
                        ▼
        ┌─────────────────────────────────┐      unknown type
        │   ComponentRegistry             │  ───────────────────►  skipped, feed
        │   (a Map, not a switch)         │     (e.g. NEW_COMPONENT_V2)   stays stable
        └───────────────┬─────────────────┘
                        │  returns the matching component
          ┌─────────────┼───────────────────────┬───────────────┐
          ▼             ▼                         ▼               ▼
     BannerHero   ProductGrid2x2          DynamicCollection    (easy to add more)
          └─────────────┴───────────┬─────────────┴───────────────┘
                                    │  on tap, passes its raw action object
                                    ▼
        ┌─────────────────────────────────┐
        │   handleAction(action)          │   ADD_TO_CART, DEEP_LINK,
        │   one central dispatcher        │   APPLY_MYSTERY_GIFT_COUPON, ...
        └───────────────┬─────────────────┘
                        ▼
        Zustand stores (cart/orders)  +  ThemeContext (live theme)
```

### The pieces

**Component Registry (`src/registry/`).** Instead of a giant `switch` statement, block types
are registered into a `Map` at startup. When the renderer hits a block, it asks the registry
for the matching component. Adding a new block type later is one line and doesn't touch the
renderer at all.

**Staying alive when the data is bad (`src/engine/SDUIRenderer.tsx`).** Real payloads get
messy. If a block has a type the app doesn't recognise (there's a `NEW_COMPONENT_V2` in the
mock data on purpose), it's quietly skipped instead of crashing. Every block is also wrapped
in an error boundary, so one broken node can't take down the rest of the feed. Images that
fail to load fall back to a clean placeholder instead of a blank box.

**One big list (`src/engine/SDUIRenderer.tsx`).** Everything streams through a single vertical
`@shopify/flash-list` on native, with a stable `keyExtractor` and memoised rows so scrolling
stays smooth even with a long, heavy feed. The web build swaps in a `ScrollView` (via a
`.web.tsx` file) since FlashList's virtualization is a native thing.

**Carousels inside the feed (`src/components/blocks/DynamicCollection.tsx`).** The horizontal
product rows are `FlatList`s nested inside the vertical list. They're tuned so dragging
sideways never fights the up-and-down scroll of the main feed.

**The dispatcher (`src/engine/ActionDispatcher.ts`).** Every tappable thing in the JSON carries
an action like `{ "type": "ADD_TO_CART", "payload": { "id": "123" } }`. Components just forward
that to `handleAction()`, which maps the type to what should actually happen. New action types
are just new entries in a map.

**Live theming (`src/context/ThemeContext.tsx`).** The payload's colour palette is fed into a
React Context at the root. Buttons, borders, headers — everything reads from it, so switching a
campaign re-skins the whole app instantly.

**Only re-render what changed (`src/store/`).** The cart lives in a Zustand store, and each
product card subscribes to only its own quantity. So tapping "add" on one card updates just
that card — not the 30-plus other blocks on screen. That was the trickiest requirement and the
part I'm happiest with.

**The three campaigns (`src/data/campaigns/`).** Each one ships as its own payload and swaps the
theme, the blocks, and a full-screen Lottie animation at runtime:

- **Back to School** — bold blue/yellow, a "Lunchboxes & Bags" row
- **Summer Playhouse** — cool ocean blues, "Petting Zoo Tickets" booking row
- **Mystery Gift Carnival** — carnival red, confetti, and `APPLY_MYSTERY_GIFT_COUPON` actions

The confetti/overlay sits on top of everything but lets taps pass straight through to the app
underneath, so it never blocks interaction.

## Tech choices

- **React Native + Expo (SDK 56)** — one codebase, runs everywhere
- **TypeScript (strict)** — the whole dynamic schema and every action is fully typed
- **@shopify/flash-list** — high-framerate list rendering on native
- **lottie-react-native / lottie-react** — campaign animations
- **Zustand + React Context** — local, selector-based state so the tree doesn't re-render

## Where things live

```
src/
├── engine/        the renderer + the action dispatcher
├── registry/      the component factory (type -> component)
├── components/
│   ├── blocks/    BannerHero, ProductGrid2x2, DynamicCollection, FullScreenOverlay
│   ├── common/    ProductCard, cart drawer, checkout/orders/detail screens, error boundary
│   └── campaigns/ the campaign switcher
├── context/       theme provider
├── store/         cart / checkout / orders (Zustand)
├── hooks/         useCampaign, useResponsive
├── types/         the JSON schema + action contracts
└── data/          the mock payloads (homepage + 3 campaigns)
```

## A couple of notes

- It's responsive — full width on a phone, and a comfortable centered layout on a wide screen.
- The JSON files mimic what a real backend gateway would send, so the renderer is doing genuine
  parsing, not reading something hand-shaped for it.
