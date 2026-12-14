# AGENTS.md

## Project overview

`classic-facebook` is a single-file userscript (Tampermonkey / Violentmonkey compatible) that restores a 2010-era Facebook look and feel on `https://www.facebook.com/*`, including easy access to Pokes. It is a client-side DOM and CSS layer only.

Target look: 2010 Facebook (blue `#3b5998` top bar, `#e9ebee` background, gray section headers, square avatars, Lucida Grande / Tahoma type, thin borders, tight spacing). Reference screenshots live in `reference/` if present.

## Files

- `classic-facebook.user.js`: the entire userscript. Keep it a single file unless told otherwise.
- `README.md`: install and usage notes.
- `AGENTS.md`: this file.

## Hard constraints

- Client-side only. No private or reverse-engineered Facebook API calls, no Graph API automation.
- Everything is user-initiated. No bulk actions, no background scraping loops, no auto-poking, no auto-clicking.
- Do not touch modals, lightboxes, or chat popovers with broad CSS that could break them.
- No external network requests and no third-party dependencies.

## Architecture rules

- **Centralized selectors:** all DOM selectors live in the `SELECTORS` object at the top of the file. Do not scatter selectors through the code.
- **No obfuscated class hashes** (like `x1i10hfl`). Use semantic landmarks, ARIA roles, URL patterns, and structural tags: `div[role="banner"]`, `div[role="navigation"]`, `div[role="main"]`, `div[role="article"]`, `h1`.
- **Idempotent injection:** every injected element carries `data-cf="<name>"`. Check for it before injecting, so re-renders never create duplicates.
- **SPA lifecycle:** route changes are caught by History API hooks, `popstate`, and `location.href` polling, all feeding a debounced `MutationObserver`. New features hook into `applyAll()`.
- **Theme via CSS custom properties** (`--cf-*`) so colors and fonts can be changed in one place.

## Code style

- Plain modern JavaScript (ES2020), wrapped in an IIFE with `'use strict'`.
- No build step, no bundler, no frameworks.
- Small functions, one per feature, each safe to call repeatedly.
- Comment why a selector or heuristic exists, since Facebook markup changes often.

## Testing

There is no automated test suite. Test manually in Chrome or Firefox with the script installed in Tampermonkey or Violentmonkey (Developer mode enabled for extensions in Chromium browsers):

1. Hard-refresh `facebook.com` after each edit.
2. Check the home page, a friend's profile, your own profile, and `/pokes`.
3. Navigate between pages without reloading to confirm the SPA lifecycle works and nothing duplicates.
4. Open the DevTools console and confirm there are no errors from the script.

## Boundaries for agents

- Ask before adding features beyond the current step.
- Ask before changing the file layout or adding dependencies.
- Never commit credentials, cookies, or personal data from screenshots.
- When Facebook markup breaks a feature, fix the entry in `SELECTORS` first and only change logic if that is not enough.

## Roadmap

1. Skeleton: SELECTORS, route watcher, base CSS, Pokes nav link, profile Poke button (done).
2. Top bar polish: square search box, classic icons, tighter spacing.
3. Feed cleanup: hide Reels, Stories, sponsored items; chronological feed shortcut (`?sk=h_chr`).
4. Profile and post styling: square avatars, gray section headers, compact comments.
5. Optional: theme picker via CSS variables.
