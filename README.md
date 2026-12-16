# classic-facebook

![Classic Facebook (2010) inspiration](assets/classic-facebook-redacted.png)

A single-file userscript (`classic-facebook.user.js`) for `https://www.facebook.com/*` that restores a 2010-era Facebook look, recreates classic homepage and profile layouts, and adds quick access to Pokes while preserving native Facebook functionality without adding external dependencies.

## Features

- **Classic Visual Theme:**
  - `#3b5998` top navigation bar, square search box, light page background, and `Lucida Grande` / `Tahoma` typography.
  - Light-mode overrides across feeds, profiles, navigation, comments, and post modals (works even when your Facebook account uses dark mode).
  - Sharp `0px` corners on supported interface elements and square profile pictures, while retaining native cover photos.
  - Classic text-based Like, Comment and Share controls.
- **Classic Homepage Layout:**
  - Three-column layout with a centered News Feed and classic left and right sidebars.
  - Favorites, Applications, Pokes, Events and Requests sections.
  - Classic status publisher with Status, Photo, Link and Video options.
- **Classic Profile Layout:**
  - Reconstructed profile header with native cover photo support.
  - Classic Wall, Info, Photos and Friends navigation.
  - Classic profile status publisher.
- **Pokes Shortcuts:**
  - Adds a **Pokes** link to the left navigation rail pointing to `https://www.facebook.com/pokes`.
  - Adds a **View Pokes / Poke Back** shortcut to the right sidebar.
- **Classic/Modern Toggle:**
  - Press `Alt + Shift + F` to switch between the classic and modern Facebook interfaces.
- **SPA-Safe Lifecycle:**
  - Tracks client-side navigation, `location.href` polling, and a debounced `MutationObserver` so styles and injected interface elements survive route changes without duplicating.

## Installation

1. Install **Tampermonkey** or **Violentmonkey** in Chrome, Edge, or Firefox (enable browser **Developer mode** in Chromium extensions settings if required by your userscript manager).
2. Create a new script in your userscript manager, paste the contents of [`classic-facebook.user.js`](classic-facebook.user.js), and save.
3. Hard-refresh `https://www.facebook.com/`.

> **Note:** When updating from this repo, copy the latest `classic-facebook.user.js` into Tampermonkey/Violentmonkey and save before refreshing Facebook.

## How It Works & Constraints

- **Client-side CSS & DOM only:** Plain JavaScript and CSS in a single userscript. Zero build tools, third-party libraries, or external network requests.
- **User-initiated only:** No auto-poking, automated interactions, background scraping, or private/Graph API calls.
- **Semantic Selectors:** Uses semantic landmarks, ARIA roles, URL patterns, and structural selectors, avoiding reliance on obfuscated class hashes.
- **Native Functionality:** Rearranges interface elements and replaces selected modern controls with classic equivalents while preserving native Facebook interactions.

## Known Limitations

- The project is currently in alpha development.
- Styling targets Facebook's current semantic DOM structure; unrelated modals, lightboxes, chat popovers, and pre-rendered graphics (such as Facebook Memories/Souvenirs comparison cards with baked-in rounded corners) may keep Facebook's native styling.
- Profile layout, cover photo positioning, timestamps, and some remaining modern interface elements still require refinement.
- Facebook interface updates may affect compatibility.
