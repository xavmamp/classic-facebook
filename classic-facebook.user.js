// ==UserScript==
// @name         Classic Facebook (2010)
// @namespace    https://github.com/classic-facebook
// @version      0.1.0
// @description  Restores a classic 2010-style Facebook look and adds Pokes shortcuts. Client-side CSS/DOM only.
// @match        https://www.facebook.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    /* ------------------------------------------------------------------ *
     * 1. CONFIG: patch selectors here when Facebook changes its markup.
     * ------------------------------------------------------------------ */
    const SELECTORS = {
        banner: 'div[role="banner"]',
        navigation: 'div[role="navigation"]',
        main: 'div[role="main"]',
        article: 'div[role="article"]',
        complementary: '[role="complementary"]',
        dialog: '[role="dialog"]',
        photoLink: 'a[href*="/photo"]:has(img)',
        photoWrapper: ':has(> a[href*="/photo"] img)',
        photoImage: 'img',
        // Profile Friends card: contains a heading and /friends link, excluding page wrappers and Photos.
        friendsCard: 'div:has(h2, h3):has(a[href*="/friends"]):not(:has([role="article"], [role="tablist"], h1, a[href*="/photo"]))',
        friendsPhotoLink: 'a:has(img)',
        friendsPhotoWrapper: ':is(:has(> a:has(img)), :has(> div > a:has(img)))',
        // Story photos use a story link and nested HTML-image clipping wrappers.
        storyPhotoLink: 'a[href*="/stories/"]:has(img)',
        storyPhotoWrapper: 'div:has(img)',
        // Post/comment modals contain comment permalinks or article content; avoid generic modals/chat.
        postDialog: '[role="dialog"]:has(a[href*="comment_id="], [role="article"])',
        // Facebook renders comments as div[role="article"][aria-label] containing a comment_id link.
        commentArticle: ':is(div[role="article"], article)[aria-label]:has(a[href*="comment_id="]):not(:has([role="article"], article))',
        commentBubble: 'div:has([dir="auto"])',
        commentForm: 'form:has([role="textbox"][contenteditable="true"])',
        commentEditor: '[role="textbox"][contenteditable="true"]',
        excludedOverlayDescendants: 'dialog *, [role="dialog"] *, [aria-modal="true"] *, [role="complementary"] *',
        heading: 'h1',
        searchInput: 'input[type="search"]',
        searchLabel: 'label:has(input[type="search"])',
        // Links used as a "template" to clone for the left-rail Pokes entry.
        navTemplateLinks: [
            'a[href*="/friends"]',
            'a[href*="/groups"]',
            'a[href*="/watch"]',
            'a[href*="/marketplace"]',
        ],
    };

    const CONFIG = {
        pokesUrl: 'https://www.facebook.com/pokes',
        pollMs: 500,        // href polling fallback
        debounceMs: 150,    // MutationObserver debounce
        // First path segments that are NOT profile pages.
        reservedPaths: [
            '', 'home.php', 'friends', 'groups', 'watch', 'marketplace', 'gaming',
            'events', 'pages', 'pokes', 'messages', 'notifications', 'bookmarks',
            'settings', 'search', 'reel', 'reels', 'stories', 'photo', 'photos',
            'video', 'videos', 'permalink.php', 'story.php', 'login', 'help',
            'saved', 'memories', 'ads', 'business', 'fundraisers', 'groups',
        ],
    };

    // Every injected element carries data-cf="<name>" so we never duplicate.
    const MARK = 'data-cf';
    const marked = (name) => `[${MARK}="${name}"]`;

    /* ------------------------------------------------------------------ *
     * 2. THEME: base classic CSS (custom properties).
     * ------------------------------------------------------------------ */
    const CSS = `
    :root {
      --cf-blue: #3b5998;
      --cf-blue-dark: #29447e;
      --cf-bg: #e9ebee;
      --cf-border: #dddfe2;
      --cf-border-strong: #bdc7d8;
      --cf-text: #1c1e21;
      --cf-link: #3b5998;
      --cf-search-border: #29487d;
      --cf-photo-radius: 0px;
      --cf-comment-bg: #f0f2f5;
      --cf-comment-divider: #d8dfe8;
      --cf-font: "lucida grande", tahoma, verdana, arial, sans-serif;
    }

    html[data-cf-on] body { background: var(--cf-bg) !important; }

    html[data-cf-on] ${SELECTORS.main},
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.article},
    html[data-cf-on] ${SELECTORS.complementary},
    html[data-cf-on] ${SELECTORS.postDialog},
    html[data-cf-on] ${SELECTORS.navigation}:not(${SELECTORS.banner} ${SELECTORS.navigation}):not(${SELECTORS.dialog} ${SELECTORS.navigation}),
    html[data-cf-on] ${SELECTORS.banner} ${SELECTORS.searchLabel},
    html[data-cf-on] ${SELECTORS.banner} ${SELECTORS.searchInput} {
      --font-family-default: var(--cf-font) !important;
      font-family: var(--cf-font) !important;
    }

    /* Override Facebook's dark-mode tokens on page landmarks and post/comment dialogs. */
    html[data-cf-on] ${SELECTORS.main},
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.article},
    html[data-cf-on] ${SELECTORS.complementary},
    html[data-cf-on] ${SELECTORS.postDialog},
    html[data-cf-on] ${SELECTORS.navigation}:not(${SELECTORS.banner} ${SELECTORS.navigation}):not(${SELECTORS.dialog} ${SELECTORS.navigation}) {
      --web-wash: var(--cf-bg) !important;
      --primary-text: var(--cf-text) !important;
      --secondary-text: #606770 !important;
      --placeholder-text: #606770 !important;
      --primary-icon: var(--cf-text) !important;
      --secondary-icon: #606770 !important;
      --card-background: #fff !important;
      --surface-background: #fff !important;
      --comment-background: var(--cf-comment-bg) !important;
      --input-background: var(--cf-comment-bg) !important;
      --divider: var(--cf-border) !important;
      color: var(--primary-text) !important;
    }

    html[data-cf-on] ${SELECTORS.postDialog} {
      --card-corner-radius: 0px !important;
      --card-small-corner-radius: 0px !important;
      --input-bar-corner-radius: 0px !important;
      background-color: var(--card-background) !important;
      border-radius: 0 !important;
      box-shadow: inset 0 0 0 1px var(--cf-border) !important;
    }

    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.article} {
      background: var(--card-background) !important;
      border-radius: 0 !important;
      box-shadow: inset 0 0 0 1px var(--divider, var(--cf-border));
    }
    html[data-cf-on] ${SELECTORS.main},
    html[data-cf-on] ${SELECTORS.complementary} {
      background: var(--web-wash) !important;
    }
    html[data-cf-on] ${SELECTORS.main},
    html[data-cf-on] ${SELECTORS.complementary} {
      --card-corner-radius: 0px !important;
      --card-small-corner-radius: 0px !important;
      --input-bar-corner-radius: 0px !important;
    }
    html[data-cf-on] ${SELECTORS.main} {
      --nav-bar-background: #fff !important;
    }
    html[data-cf-on] ${SELECTORS.navigation}:not(${SELECTORS.banner} ${SELECTORS.navigation}):not(${SELECTORS.dialog} ${SELECTORS.navigation}) {
      background: var(--surface-background) !important;
    }

    /* Only ordinary HTML photos linked to photo pages; SVG avatar masks stay circular. */
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.photoWrapper}:not(${SELECTORS.excludedOverlayDescendants}),
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.photoLink}:not(${SELECTORS.excludedOverlayDescendants}),
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.photoLink}:not(${SELECTORS.excludedOverlayDescendants}) ${SELECTORS.photoImage}:not(${SELECTORS.excludedOverlayDescendants}) {
      --media-corner-radius: var(--cf-photo-radius) !important;
      --media-small-corner-radius: var(--cf-photo-radius) !important;
      --media-large-corner-radius: var(--cf-photo-radius) !important;
      --image-corner-radius: var(--cf-photo-radius) !important;
      border-radius: var(--cf-photo-radius) !important;
    }

    /* Friends grid tiles link to profile URLs rather than /photo, so square them explicitly. */
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.friendsCard}:not(${SELECTORS.excludedOverlayDescendants}) ${SELECTORS.friendsPhotoWrapper},
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.friendsCard}:not(${SELECTORS.excludedOverlayDescendants}) ${SELECTORS.friendsPhotoLink},
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.friendsCard}:not(${SELECTORS.excludedOverlayDescendants}) ${SELECTORS.friendsPhotoLink} div:has(img),
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.friendsCard}:not(${SELECTORS.excludedOverlayDescendants}) ${SELECTORS.friendsPhotoLink} ${SELECTORS.photoImage},
    html[data-cf-on][data-cf-route*="/friends"] ${SELECTORS.main} ${SELECTORS.friendsPhotoWrapper}:not(${SELECTORS.excludedOverlayDescendants}),
    html[data-cf-on][data-cf-route*="/friends"] ${SELECTORS.main} ${SELECTORS.friendsPhotoLink}:not(${SELECTORS.excludedOverlayDescendants}),
    html[data-cf-on][data-cf-route*="/friends"] ${SELECTORS.main} ${SELECTORS.friendsPhotoLink}:not(${SELECTORS.excludedOverlayDescendants}) div:has(img),
    html[data-cf-on][data-cf-route*="/friends"] ${SELECTORS.main} ${SELECTORS.friendsPhotoLink}:not(${SELECTORS.excludedOverlayDescendants}) ${SELECTORS.photoImage}:not(${SELECTORS.excludedOverlayDescendants}) {
      --media-corner-radius: var(--cf-photo-radius) !important;
      --media-small-corner-radius: var(--cf-photo-radius) !important;
      --media-large-corner-radius: var(--cf-photo-radius) !important;
      --image-corner-radius: var(--cf-photo-radius) !important;
      border-radius: var(--cf-photo-radius) !important;
    }

    /* Leave SVG avatar masks alone; only square wrappers containing HTML photos. */
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.storyPhotoLink}:not(${SELECTORS.excludedOverlayDescendants}),
    html[data-cf-on] ${SELECTORS.main} ${SELECTORS.storyPhotoLink}:not(${SELECTORS.excludedOverlayDescendants}) ${SELECTORS.storyPhotoWrapper}:not(${SELECTORS.excludedOverlayDescendants}) {
      border-radius: var(--cf-photo-radius) !important;
    }

    /* Style comment rows and bubbles across feed posts, post dialogs, and photo sidebars. */
    html[data-cf-on] :is(${SELECTORS.main}, ${SELECTORS.complementary}, ${SELECTORS.postDialog}) ${SELECTORS.commentArticle} {
      --primary-text: var(--cf-text) !important;
      --secondary-text: #606770 !important;
      --comment-background: var(--cf-comment-bg) !important;
      font-family: var(--cf-font) !important;
      color: var(--cf-text) !important;
      background-color: var(--cf-comment-bg) !important;
      border-radius: 0 !important;
      box-shadow: inset 0 -1px 0 var(--cf-comment-divider) !important;
    }
    html[data-cf-on] :is(${SELECTORS.main}, ${SELECTORS.complementary}, ${SELECTORS.postDialog}) ${SELECTORS.commentArticle} ${SELECTORS.commentBubble} {
      --comment-background: var(--cf-comment-bg) !important;
      font-family: var(--cf-font) !important;
      border-radius: 0 !important;
    }

    /* Keep the editable composer intact while applying classic square light-mode styling. */
    html[data-cf-on] :is(${SELECTORS.main}, ${SELECTORS.complementary}, ${SELECTORS.postDialog}) ${SELECTORS.commentForm},
    html[data-cf-on] :is(${SELECTORS.main}, ${SELECTORS.complementary}, ${SELECTORS.postDialog}) ${SELECTORS.commentForm} div:has(${SELECTORS.commentEditor}),
    html[data-cf-on] :is(${SELECTORS.main}, ${SELECTORS.complementary}, ${SELECTORS.postDialog}) ${SELECTORS.commentForm} ${SELECTORS.commentEditor} {
      --primary-text: var(--cf-text) !important;
      --secondary-text: #606770 !important;
      --placeholder-text: #606770 !important;
      --comment-background: var(--cf-comment-bg) !important;
      --input-background: var(--cf-comment-bg) !important;
      font-family: var(--cf-font) !important;
      color: var(--cf-text) !important;
      background-color: var(--cf-comment-bg) !important;
      border-radius: 0 !important;
    }

    /* The navigation child supplies the visible banner height on the home page. */
    html[data-cf-on] ${SELECTORS.banner},
    html[data-cf-on] ${SELECTORS.banner} ${SELECTORS.navigation} {
      background-color: var(--cf-blue) !important;
      box-shadow: inset 0 -1px 0 var(--cf-blue-dark) !important;
    }

    /* Target only the semantic search field within the existing banner. */
    html[data-cf-on] ${SELECTORS.banner} ${SELECTORS.searchLabel} {
      --primary-text: #1c1e21 !important;
      --secondary-text: #606770 !important;
      --primary-icon: #1c1e21 !important;
      --secondary-icon: #606770 !important;
      color: #1c1e21 !important;
      background: #fff !important;
      border-radius: 0 !important;
    }
    html[data-cf-on] ${SELECTORS.banner} ${SELECTORS.searchInput} {
      color: #1c1e21;
      background: #fff;
      border-radius: 0;
      box-shadow: inset 0 0 0 1px var(--cf-search-border);
    }
    html[data-cf-on] ${SELECTORS.banner} ${SELECTORS.searchInput}:focus {
      outline: 2px solid #8ab4f8;
      outline-offset: 1px;
    }

    /* Injected Poke button (profile header) */
    ${marked('poke-btn')} {
      display: inline-block;
      margin-left: 12px;
      padding: 3px 10px;
      font-size: 11px;
      font-weight: bold;
      line-height: 16px;
      color: #333 !important;
      background: linear-gradient(#fafafa, #ddd);
      border: 1px solid #999;
      border-bottom-color: #888;
      border-radius: 2px;
      text-decoration: none !important;
      vertical-align: middle;
      cursor: pointer;
    }
    ${marked('poke-btn')}:hover { background: linear-gradient(#fff, #e6e6e6); }
    ${marked('poke-btn')}:active { background: #ccc; }
    ${marked('poke-btn')}:focus-visible {
      outline: 2px solid var(--cf-link);
      outline-offset: 2px;
    }
  `;

    function injectStyle() {
        if (document.querySelector(marked('style'))) return;
        const style = document.createElement('style');
        style.setAttribute(MARK, 'style');
        style.textContent = CSS;
        (document.head || document.documentElement).appendChild(style);
        document.documentElement.setAttribute('data-cf-on', '1');
    }

    /* ------------------------------------------------------------------ *
     * 3. FEATURES: each one must be idempotent.
     * ------------------------------------------------------------------ */

    // Left-rail "Pokes" shortcut: clones an existing nav row so it matches.
    function injectPokesNav() {
        if (document.querySelector(marked('pokes-nav'))) return;

        const rails = [...document.querySelectorAll(SELECTORS.navigation)]
            .filter((nav) => !nav.closest(SELECTORS.banner));

        for (const rail of rails) {
            let anchor = null;
            for (const sel of SELECTORS.navTemplateLinks) {
                anchor = rail.querySelector(sel);
                if (anchor) break;
            }
            if (!anchor) continue;

            // Prefer cloning the whole list row; fall back to the link itself.
            const row = anchor.closest('li') || anchor;
            const clone = row.cloneNode(true);
            clone.setAttribute(MARK, 'pokes-nav');

            const link = clone.matches('a') ? clone : clone.querySelector('a');
            if (!link) continue;
            link.setAttribute('href', CONFIG.pokesUrl);
            link.removeAttribute('aria-current');

            // Replace the label with "Pokes" (deepest text-bearing span).
            const spans = [...link.querySelectorAll('span')]
                .filter((s) => s.children.length === 0 && s.textContent.trim());
            if (spans.length) spans[spans.length - 1].textContent = 'Pokes';
            else link.textContent = 'Pokes';

            // Swap the icon for a simple glyph.
            const icon = link.querySelector('svg, img, i');
            if (icon) {
                const glyph = document.createElement('span');
                glyph.textContent = '\u{1F449}';
                glyph.style.cssText = 'display:inline-block;width:36px;text-align:center;font-size:20px;';
                icon.replaceWith(glyph);
            }

            row.parentNode.insertBefore(clone, row.nextSibling);
            return;
        }
    }

    // Is the current URL a profile page? (vanity name or profile.php?id=)
    function isProfileRoute() {
        const { pathname, search } = location;
        if (pathname === '/profile.php' && /[?&]id=\d+/.test(search)) return true;
        const first = pathname.split('/').filter(Boolean)[0] || '';
        if (!first || first === 'profile.php') return false;
        return !CONFIG.reservedPaths.includes(first.toLowerCase());
    }

    // Profile header "Poke" button, placed next to the name heading.
    function injectProfilePoke() {
        const existing = document.querySelector(marked('poke-btn'));
        if (!isProfileRoute()) {
            if (existing) existing.remove(); // left the profile via SPA nav
            return;
        }
        if (existing) return;

        const main = document.querySelector(SELECTORS.main);
        const heading = main && main.querySelector(SELECTORS.heading);
        if (!heading) return;

        const btn = document.createElement('a');
        btn.setAttribute(MARK, 'poke-btn');
        btn.setAttribute('href', CONFIG.pokesUrl);
        btn.setAttribute('role', 'button');
        btn.textContent = 'Poke';
        heading.insertAdjacentElement('afterend', btn);
    }

    function applyAll() {
        injectStyle();
        document.documentElement.setAttribute('data-cf-route', location.pathname);
        if (!document.body) return;
        injectPokesNav();
        injectProfilePoke();
    }

    /* ------------------------------------------------------------------ *
     * 4. SPA LIFECYCLE: History hooks + href polling + debounced observer.
     * ------------------------------------------------------------------ */
    let timer = null;
    function scheduleApply() {
        clearTimeout(timer);
        timer = setTimeout(applyAll, CONFIG.debounceMs);
    }

    function hookHistory() {
        for (const fn of ['pushState', 'replaceState']) {
            const original = history[fn];
            history[fn] = function () {
                const result = original.apply(this, arguments);
                scheduleApply();
                return result;
            };
        }
        window.addEventListener('popstate', scheduleApply);
    }

    function startPolling() {
        let last = location.href;
        setInterval(() => {
            if (location.href !== last) {
                last = location.href;
                scheduleApply();
            }
        }, CONFIG.pollMs);
    }

    function startObserver() {
        const observer = new MutationObserver(scheduleApply);
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    function init() {
        injectStyle();
        hookHistory();
        startPolling();
        startObserver();
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', applyAll);
        } else {
            applyAll();
        }
    }

    init();
})();
