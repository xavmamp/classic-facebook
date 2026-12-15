
// ==UserScript==
// @name         Good Old Facebook (2010)
// @namespace    https://github.com/xavmamp/classic-facebook
// @version      0.2.3
// @description  Restore the classic 2010 Facebook experience.
// @author       Xavier Mampouya
// @match        https://www.facebook.com/*
// @match        https://facebook.com/*
// @updateURL    https://raw.githubusercontent.com/xavmamp/classic-facebook/refs/heads/good-old-facebook/classic-facebook.user.js
// @downloadURL  https://raw.githubusercontent.com/xavmamp/classic-facebook/refs/heads/good-old-facebook/classic-facebook.user.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    const root = document.documentElement;
    const owned = new Set();

    let enabled = true;
    let timer;

    // ========================================
    // 1. CONFIGURATION
    // ========================================

    const config = {
        desktopWidth: 1050,
        updateDelay: 180,
        navigationInterval: 500,

        selectors: {
            main: '[role="main"]',
            feed: '[role="feed"]',
            article: '[role="article"]',
            banner: '[role="banner"]',
            sidebar: '[role="navigation"][aria-label^="Shortcut" i]',
            stories: '[role="region"][aria-label^="Stories" i]',
            composer: '[role="region"][aria-label^="Create" i]'
        }
    };

    // ========================================
    // 2. CLASSIC FACEBOOK STYLES
    // ========================================

    const css = `

        /* Global classic theme */

        html[data-gof-home] {
            color-scheme: light !important;

            --wash: #ffffff !important;
            --web-wash: #ffffff !important;
            --card-background: #ffffff !important;
            --primary-text: #333333 !important;
            --secondary-text: #666666 !important;
            --primary-icon: #333333 !important;
            --secondary-icon: #666666 !important;
            --divider: #d8dfea !important;
            --comment-background: #eceff5 !important;
            --input-background: #ffffff !important;
            --blue-link: #3b5998 !important;
            --card-corner-radius: 0px !important;
            --media-corner-radius: 0px !important;
        }

        html[data-gof-home] body {
            background: #ffffff !important;
        }

        html[data-gof-home] [role="main"] {
            --wash: #ffffff;
            --web-wash: #ffffff;
            --card-background: #ffffff;
            --primary-text: #333333;
            --secondary-text: #666666;
            --comment-background: #eceff5;
            --blue-link: #3b5998;
            --font-family-default: Tahoma, Arial, sans-serif;

            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 11px !important;
            color: #333333 !important;
        }

        /* Hide native navigation */

        html[data-gof-home] [data-gof-banner] {
            visibility: hidden !important;
        }

        html[data-gof-home] [data-gof-native-rail] {
            visibility: hidden !important;
        }

        /* Remove modern Stories */

        html[data-gof-home]
        [role="region"][aria-label^="Stories" i] {
            display: none !important;
        }

        /* Classic navigation bar */

        #gof-header,
        #gof-left,
        #gof-right {
            box-sizing: border-box;
            font: 11px Tahoma, Arial, sans-serif;
            color: #333333;
        }

        #gof-header {
            position: fixed;
            inset: 0 0 auto;
            height: 42px;
            background: #3b5998;
            border-bottom: 1px solid #29447e;
            z-index: 1000;
        }

        #gof-header-inner {
            max-width: 980px;
            height: 100%;
            margin: auto;
            padding: 0 8px;
            display: flex;
            align-items: center;
            gap: 12px;
            box-sizing: border-box;
        }

        #gof-header a {
            color: #ffffff;
            text-decoration: none;
            font-weight: bold;
            white-space: nowrap;
        }

        #gof-header a:hover {
            text-decoration: underline;
        }

        #gof-logo {
            font: bold 27px Arial, sans-serif;
            letter-spacing: -1.5px;
        }

        #gof-header form {
            display: flex;
            flex: 1;
            max-width: 320px;
            min-width: 100px;
        }

        #gof-header input {
            box-sizing: border-box;
            width: 100%;
            min-width: 0;
            height: 22px;
            padding: 2px 6px;
            border: 1px solid #29447e;
            border-radius: 0;
            background: #ffffff;
            color: #333333;
            font: 12px Tahoma, Arial, sans-serif;
        }

        #gof-header button {
            cursor: pointer;
            font: 11px Tahoma, Arial, sans-serif;
        }

        #gof-header form button {
            background: #eceff5;
            color: #333333;
            border: 1px solid #29447e;
            border-radius: 0;
        }

        #gof-header .gof-spacer {
            flex: 1;
        }

        #gof-modern-toggle {
            background: #6d84b4;
            color: #ffffff;
            border: 1px solid #29447e;
            padding: 3px 6px;
            border-radius: 0;
            white-space: nowrap;
        }

        /* Classic three-column layout */

        html[data-gof-home] [data-gof-feed] {
            width: 100% !important;
            max-width: 540px !important;
            margin-inline: auto !important;
            min-width: 0 !important;
        }

        #gof-left,
        #gof-right {
            position: fixed;
            top: 66px;
            background: #ffffff;
            z-index: 20;
            max-height: calc(100vh - 80px);
            overflow: auto;
        }

        #gof-left {
            left: calc(50% - 470px);
            width: 180px;
        }

        #gof-right {
            left: calc(50% + 280px);
            width: 200px;
            padding-left: 10px;
            border-left: 1px solid #d8dfea;
        }

        #gof-left a,
        #gof-right a {
            display: block;
            padding: 5px 7px;
            color: #3b5998;
            text-decoration: none;
        }

        #gof-left a:hover,
        #gof-right a:hover {
            background: #eceff5;
            text-decoration: underline;
        }

        .gof-heading {
            background: #f2f2f2;
            border-top: 1px solid #e2e2e2;
            padding: 5px 7px;
            font-weight: bold;
            margin: 10px 0 4px;
        }

        .gof-active-link {
            background: #d8dfea;
            font-weight: bold;
        }

        /* Classic status composer */

        html[data-gof-home]
        [role="region"][aria-label^="Create" i] {
            background: #f2f2f2 !important;
            border: 1px solid #d8dfea !important;
            border-radius: 0 !important;
            box-shadow: none !important;
        }

        html[data-gof-home]
        [role="region"][aria-label^="Create" i]
        [role="button"] {
            border-radius: 0 !important;
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 12px !important;
        }

        /* Compact News Feed */

        html[data-gof-home]
        [data-gof-feed] [role="article"] {
            background: #ffffff !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            border-bottom: 1px solid #d8dfea !important;
            margin-bottom: 8px !important;
            padding-bottom: 8px !important;
        }

        html[data-gof-home]
        [role="article"] [dir="auto"] {
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 12px !important;
            line-height: 1.4 !important;
        }

        /* Classic blue links */

        html[data-gof-home]
        [role="article"] a[href] {
            color: #3b5998 !important;
        }

        html[data-gof-home]
        [role="article"] a[href]:hover {
            text-decoration: underline !important;
        }

        /* Square media and avatars */

        html[data-gof-home]
        [data-gof-feed] img {
            border-radius: 0 !important;
        }

        html[data-gof-home]
        [data-gof-feed] svg:has(image) {
            border-radius: 0 !important;
            overflow: hidden !important;
        }

        html[data-gof-home]
        [data-gof-feed] svg:has(image) image,

        html[data-gof-home]
        [data-gof-feed] svg:has(image) g {
            clip-path: none !important;
            mask: none !important;
        }

        /* Square native controls */

        html[data-gof-home]
        [data-gof-feed] button,

        html[data-gof-home]
        [data-gof-feed] [role="button"] {
            border-radius: 0 !important;
        }

        /* Smaller screens */

        @media (max-width: 1049px) {

            #gof-left,
            #gof-right {
                display: none !important;
            }

            html[data-gof-home]
            [data-gof-native-rail] {
                visibility: visible !important;
            }

            #gof-header-inner {
                gap: 8px;
            }
        }

        @media (max-width: 700px) {

            #gof-header .gof-secondary-link {
                display: none !important;
            }

            #gof-header .gof-spacer {
                display: none !important;
            }
        }
    `;

    // ========================================
    // 3. DOM UTILITIES
    // ========================================

    function make(tag, text = '', attrs = {}) {
        const el = document.createElement(tag);

        if (text) {
            el.textContent = text;
        }

        for (const [key, value] of Object.entries(attrs)) {
            el.setAttribute(key, value);
        }

        return el;
    }

    function link(text, href, className = '') {
        const el = make('a', text, { href });

        if (className) {
            el.className = className;
        }

        return el;
    }

    function mount(el) {
        document.body.append(el);
        owned.add(el);

        return el;
    }

    function clear() {
        root.removeAttribute('data-gof-home');

        for (const el of owned) {
            el.remove();
        }

        owned.clear();

        const attributes = [
            'data-gof-feed',
            'data-gof-banner',
            'data-gof-native-rail'
        ];

        const selector = attributes
            .map(name => `[${name}]`)
            .join(',');

        document.querySelectorAll(selector).forEach(el => {
            for (const name of attributes) {
                el.removeAttribute(name);
            }
        });
    }

    function section(parent, title, links) {
        parent.append(
            make('div', title, {
                class: 'gof-heading'
            })
        );

        for (const [label, url] of links) {
            const item = link(label, url);

            if (url === '/') {
                item.classList.add('gof-active-link');
            }

            parent.append(item);
        }
    }

    // ========================================
    // 4. CLASSIC NAVIGATION BAR
    // ========================================

    function header() {
        const bar = make('header', '', {
            id: 'gof-header'
        });

        const inner = make('div', '', {
            id: 'gof-header-inner'
        });

        const logo = link('facebook', '/');
        logo.id = 'gof-logo';

        const form = make('form', '', {
            action: '/search/top/',
            method: 'get'
        });

        form.append(
            make('input', '', {
                name: 'q',
                placeholder: 'Search',
                type: 'search',
                'aria-label': 'Search Facebook',
                required: ''
            }),

            make('button', 'Search', {
                type: 'submit'
            })
        );

        const toggle = make('button', 'Modern view', {
            id: 'gof-modern-toggle',
            type: 'button'
        });

        toggle.addEventListener('click', () => {
            enabled = false;
            clear();
        });

        inner.append(
            logo,

            link(
                'Friends',
                '/friends/',
                'gof-secondary-link'
            ),

            link(
                'Messages',
                '/messages/',
                'gof-secondary-link'
            ),

            link(
                'Notifications',
                '/notifications/',
                'gof-secondary-link'
            ),

            form,

            make('span', '', {
                class: 'gof-spacer'
            }),

            link('Home', '/'),

            link(
                'Profile',
                '/me/',
                'gof-secondary-link'
            ),

            link(
                'Account',
                '/settings/',
                'gof-secondary-link'
            ),

            toggle
        );

        bar.append(inner);

        return mount(bar);
    }

    // ========================================
    // 5. CLASSIC SIDEBARS AND POKES
    // ========================================

    function rails() {
        const left = make('aside', '', {
            id: 'gof-left',
            'aria-label': 'Classic navigation'
        });

        section(left, 'Favorites', [
            ['News Feed', '/'],
            ['Messages', '/messages/'],
            ['Events', '/events/'],
            ['Friends', '/friends/']
        ]);

        section(left, 'Applications', [
            ['Photos', '/me/photos/'],
            ['Groups', '/groups/'],
            ['Pokes', '/pokes/']
        ]);

        const right = make('aside', '', {
            id: 'gof-right',
            'aria-label': 'Classic sidebar'
        });

        section(right, 'Pokes', [
            ['View Pokes / Poke Back', '/pokes/']
        ]);

        section(right, 'Events', [
            ['Upcoming Events', '/events/']
        ]);

        section(right, 'Requests', [
            ['Friend Requests', '/friends/requests/']
        ]);

        mount(left);
        mount(right);
    }

    // ========================================
    // 6. NATIVE SIDEBAR DETECTION
    // ========================================

    function hideNativeRails(main, feed, banner) {
        const candidates = document.querySelectorAll(
            config.selectors.sidebar +
            ', [role="complementary"]'
        );

        for (const el of candidates) {

            // Never hide our own components.

            if (el.closest('[id^="gof-"]')) {
                continue;
            }

            // Preserve the main content and header.

            if (
                el.contains(main) ||
                main.contains(el) ||
                el.contains(feed) ||
                feed.contains(el) ||
                el.contains(banner) ||
                banner.contains(el)
            ) {
                continue;
            }

            // Preserve native dialogs.

            if (el.closest('[role="dialog"]')) {
                continue;
            }

            const rect = el.getBoundingClientRect();

            const isShortcutSidebar = el.matches(
                config.selectors.sidebar
            );

            const isSideRail =
                rect.width >= 150 &&
                rect.width <= 450 &&
                rect.height >= 100 &&
                (
                    rect.right <= window.innerWidth / 2 ||
                    rect.left >= window.innerWidth / 2
                );

            if (isShortcutSidebar || isSideRail) {
                el.setAttribute(
                    'data-gof-native-rail',
                    ''
                );
            }
        }
    }

    // ========================================
    // 7. APPLY CLASSIC INTERFACE
    // ========================================

    function apply() {
        const isHomepage = [
            '/',
            '/home.php'
        ].includes(location.pathname);

        if (!enabled || !isHomepage) {
            if (owned.size) {
                clear();
            }

            return;
        }

        const main = document.querySelector(
            config.selectors.main
        );

        const feed =
            main?.querySelector(config.selectors.feed) ||
            document.querySelector(config.selectors.feed) ||
            (
                main?.querySelector(config.selectors.article)
                    ? main
                    : null
            );

        const banner = document.querySelector(
            config.selectors.banner
        );

        // Preserve the native interface if required
        // Facebook elements cannot be located.

        if (
            !main ||
            !feed ||
            !banner ||
            !feed.querySelector(config.selectors.article)
        ) {
            if (owned.size) {
                clear();
            }

            return;
        }

        if (!document.getElementById('gof-header')) {
            clear();
            header();
            rails();
        }

        root.setAttribute('data-gof-home', '');

        feed.setAttribute('data-gof-feed', '');
        banner.setAttribute('data-gof-banner', '');

        hideNativeRails(main, feed, banner);
    }

    // ========================================
    // 8. DYNAMIC PAGE MANAGEMENT
    // ========================================

    function schedule() {
        clearTimeout(timer);

        timer = setTimeout(
            apply,
            config.updateDelay
        );
    }

    const style = make('style', css, {
        id: 'gof-style'
    });

    document.head.append(style);

    const observer = new MutationObserver(schedule);

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    let last = location.href;

    setInterval(() => {
        if (last !== location.href) {
            last = location.href;
            clear();
            schedule();
        }
    }, config.navigationInterval);

    window.addEventListener('popstate', schedule);
    window.addEventListener('resize', schedule);

    // ========================================
    // 9. CLASSIC / MODERN VIEW TOGGLE
    // ========================================

    window.addEventListener('keydown', e => {
        if (
            e.altKey &&
            e.shiftKey &&
            e.code === 'KeyF'
        ) {
            e.preventDefault();

            enabled = !enabled;

            if (enabled) {
                apply();
            } else {
                clear();
            }
        }
    });

    // ========================================
    // 10. INITIALISATION
    // ========================================

    apply();

})();
