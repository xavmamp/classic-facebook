# classic-facebook

![Classic Facebook (2010) inspiration](assets/classic-facebook-2010.jpg)

A single-file userscript (`classic-facebook.user.js`) for `https://www.facebook.com/*` that restores a 2010-era Facebook look and adds quick access to Pokes—without rearranging Facebook's global layout, hiding controls, or adding external dependencies.

## Features

- **Classic Visual Theme:**
  - `#3b5998` top navigation bar, square search box, `#e9ebee` page background, and `Lucida Grande` / `Tahoma` typography.
  - Light-mode token overrides across feeds, profiles, navigation, comments, and post modals (works even when your Facebook account uses dark mode).
  - Sharp `0px` corners on post cards, multi-photo collages, `Friends` and `Photos` tiles, `Stories`, `Reels`, the `"What's on your mind?"` composer box, and comment rows/inputs—while keeping circular `<svg>` profile pictures and cover photos intact.
  - White side framing and feed-aligned `1px` vertical borders around profile cover photos.
- **Pokes Shortcuts:**
  - Adds a **Pokes** link to the left navigation rail pointing to `https://www.facebook.com/pokes`.
  - Adds a classic **Poke** button next to the profile name heading on profile pages.
- **SPA-Safe Lifecycle:**
  - Tracks History API navigation (`pushState` / `replaceState`), `popstate`, `location.href` polling, and a debounced `MutationObserver` so styles and injected shortcuts survive client-side route changes without duplicating.

## Installation

1. Install **Tampermonkey** or **Violentmonkey** in Chrome, Edge, or Firefox (enable browser **Developer mode** in Chromium extensions settings if required by your userscript manager).
2. Create a new script in your userscript manager, paste the contents of [`classic-facebook.user.js`](classic-facebook.user.js), and save.
3. Hard-refresh `https://www.facebook.com/`.

> **Note:** When updating from this repo, copy the latest `classic-facebook.user.js` into Tampermonkey/Violentmonkey and save before refreshing Facebook.

## How It Works & Constraints

- **Client-side CSS & DOM only:** Plain ES2020 JavaScript and CSS in a single IIFE (`'use strict'`). Zero build tools, third-party libraries, or external network requests.
- **User-initiated only:** No auto-poking, auto-clicking, background scraping, or private/Graph API calls.
- **Centralized Selectors:** Semantic landmarks, ARIA roles, URL patterns, and structural selectors are grouped in `SELECTORS` at the top of `classic-facebook.user.js` (avoiding obfuscated class hashes) so markup updates can be patched in one place.

## Known Limitations

- Styling targets Facebook's current semantic DOM structure; unrelated modals, lightboxes, chat popovers, and pre-rendered graphics (such as Facebook Memories/Souvenirs comparison cards with baked-in rounded corners) keep Facebook's native styling.
