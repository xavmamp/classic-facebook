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
        heading: 'h1',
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
      --cf-font: "lucida grande", tahoma, verdana, arial, sans-serif;
    }

    html[data-cf-on] body { background: var(--cf-bg) !important; }

    html[data-cf-on] span, html[data-cf-on] a, html[data-cf-on] div,
    html[data-cf-on] h1, html[data-cf-on] h2, html[data-cf-on] h3,
    html[data-cf-on] p, html[data-cf-on] input, html[data-cf-on] button {
      font-family: var(--cf-font) !important;
    }

    /* Classic blue top bar */
    html[data-cf-on] ${SELECTORS.banner},
    html[data-cf-on] ${SELECTORS.banner} > div {
      background-color: var(--cf-blue) !important;
      border-bottom: 1px solid var(--cf-blue-dark) !important;
      box-shadow: none !important;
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
