
// ==UserScript==
// @name         Good Old Facebook (2010)
// @namespace    https://github.com/xavmamp/classic-facebook
// @version      0.2.2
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

    let enabled = true;
    let timer;
    let observer;

    const owned = new Set();

    // ========================================
    // 1. CLASSIC FACEBOOK STYLES
    // ========================================

    const css = `

        /* Page background */

        html[data-gof-home] body {
            background: #ffffff !important;
        }

        /* Classic theme variables */

        html[data-gof-home] [role="main"] {
            --wash: #ffffff;
            --web-wash: #ffffff;
            --card-background: #ffffff;
            --primary-text: #333333;
            --secondary-text: #666666;
            --primary-icon: #333333;
            --secondary-icon: #666666;
            --divider: #d8dfea;
            --comment-background: #eceff5;
            --input-background: #ffffff;
            --blue-link: #3b5998;
            --card-corner-radius: 0px;
            --media-corner-radius: 0px;
            --font-family-default: Tahoma, Arial, sans-serif;

            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 11px !important;
            color: #333333 !important;
        }

        /* News Feed */

        html[data-gof-home] [data-gof-feed] {
            width: 100% !important;
            max-width: 540px !important;
            margin-inline: auto !important;
            min-width: 0 !important;
        }

        html[data-gof-home] [data-gof-feed] [role="article"] {
            border-radius: 0 !important;
            box-shadow: none !important;
            border-bottom: 1px solid #d8dfea !important;
            background: #ffffff !important;
            margin-bottom: 8px !important;
            padding-bottom: 8px !important;
        }

        html[data-gof-home] [data-gof-feed] img {
            border-radius: 0 !important;
        }

        html[data-gof-home] [data-gof-feed] [dir="auto"] {
            font-family: Tahoma, Arial, sans-serif !important;
        }

        html[data-gof-home] [role="article"] [dir="auto"] {
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 12px !important;
            line-height: 1.4 !important;
        }

        /* Remove modern Stories */

        html[data-gof-home] [role="region"][aria-label^="Stories" i] {
            display: none !important;
        }

        /* Square profile pictures */

        html[data-gof-home] [role="main"] svg:has(image) {
            border-radius: 0 !important;
        }

        html[data-gof-home] [role="main"] svg:has(image) image {
            clip-path: none !important;
            mask: none !important;
        }

        /* Classic status composer */

        html[data-gof-home] [role="region"][aria-label^="Create" i] {
            background: #f2f2f2 !important;
            border: 1px solid #d8dfea !important;
            border-radius: 0 !important;
            box-shadow: none !important;
        }

        html[data-gof-home] [role="region"][aria-label^="Create" i] [role="button"] {
            border-radius: 0 !important;
        }

        /* Hide modern navigation */

        html[data-gof-home] [data-gof-banner] {
            visibility: hidden !important;
        }

        #gof-header,
        #gof-left,
        #gof-right {
            box-sizing: border-box;
            font: 11px Tahoma, Arial, sans-serif;
            color: #333333;
        }

        /* Classic blue navigation bar */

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
            margin: auto;
            height: 100%;
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 0 8px;
            box-sizing: border-box;
        }

        #gof-header a {
            color: #ffffff;
            text-decoration: none;
            font-weight: bold;
        }

        #gof-header a:hover {
            text-decoration: underline;
        }

        #gof-logo {
            font: bold 27px Arial, sans-serif;
            letter-spacing: -1.5px;
        }

        /* Classic search field */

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
            border: 1px solid #29447e;
            border-radius: 0;
            background: #ffffff;
            color: #333333;
            padding: 2px 6px;
            font: 12px Tahoma, Arial, sans-serif;
        }

        #gof-header button {
            font: 11px Tahoma, Arial, sans-serif;
            cursor: pointer;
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

        /* Classic sidebars */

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
            left: calc(50% - 490px);
            width: 170px;
        }

        #gof-right {
            left: calc(50% + 285px);
            width: 205px;
            border-left: 1px solid #dddddd;
            padding-left: 12px;
        }

        #gof-left a,
        #gof-right a {
            display: block;
            color: #3b5998;
            text-decoration: none;
            padding: 5px 7px;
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

        html[data-gof-home] [data-gof-native-rail] {
            visibility: hidden !important;
        }

        /* Smaller screens */

        @media (max-width: 1050px) {

            #gof-left,
            #gof-right {
                display: none !important;
            }

            html[data-gof-home] [data-gof-native-rail] {
                visibility: visible !important;
            }
        }
    `;

    // ========================================
    // 2. DOM UTILITIES
    // ========================================

    function make(tag, text, attrs = {}) {
        const el = document.createElement(tag);

        if (text) {
            el.textContent = text;
        }

        for (const [key, value] of Object.entries(attrs)) {
            el.setAttribute(key, value);
        }

        return el;
    }

    function link(text, href) {
        return make('a', text, { href });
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

        document.querySelectorAll(
            '[data-gof-feed], ' +
            '[data-gof-banner], ' +
            '[data-gof-native-rail]'
        ).forEach(el => {

            for (const name of [
                'data-gof-feed',
                'data-gof-banner',
                'data-gof-native-rail'
            ]) {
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
            parent.append(link(label, url));
        }
    }

    // ========================================
    // 3. CLASSIC NAVIGATION BAR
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
            type: 'button'
        });

        toggle.addEventListener('click', () => {
            enabled = false;
            clear();
        });

        inner.append(
            logo,
            link('Friends', '/friends/'),
            link('Messages', '/messages/'),
            link('Notifications', '/notifications/'),
            form,

            make('span', '', {
                class: 'gof-spacer'
            }),

            link('Home', '/'),
            link('Profile', '/me/'),
            link('Account', '/settings/'),
            toggle
        );

        bar.append(inner);

        return mount(bar);
    }

    // ========================================
    // 4. CLASSIC SIDEBARS AND POKES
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
    // 5. APPLY CLASSIC INTERFACE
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

        const main = document.querySelector('[role="main"]');

        // Support Facebook layouts without role="feed".

        const feed =
            main?.querySelector('[role="feed"]') ||
            document.querySelector('[role="feed"]') ||
            (main?.querySelector('[role="article"]') ? main : null);

        const banner = document.querySelector('[role="banner"]');

        // Preserve the native interface if required
        // Facebook elements cannot be located.

        if (
            !main ||
            !feed ||
            !banner ||
            !feed.querySelector('[role="article"]')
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

        if (!root.hasAttribute('data-gof-home')) {
            root.setAttribute('data-gof-home', '');
        }

        feed.setAttribute('data-gof-feed', '');
        banner.setAttribute('data-gof-banner', '');

        // Preserve React-owned content and dialogs.

        for (const rail of document.querySelectorAll(
            '[role="complementary"]'
        )) {

            if (
                !rail.contains(feed) &&
                !feed.contains(rail) &&
                !rail.closest('[role="dialog"]')
            ) {
                rail.setAttribute('data-gof-native-rail', '');
            }
        }
    }

    // ========================================
    // 6. DYNAMIC PAGE MANAGEMENT
    // ========================================

    function schedule() {
        clearTimeout(timer);
        timer = setTimeout(apply, 180);
    }

    const style = make('style', css, {
        id: 'gof-style'
    });

    document.head.append(style);

    observer = new MutationObserver(schedule);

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

    }, 500);

    window.addEventListener('popstate', schedule);

    // ========================================
    // 7. CLASSIC / MODERN VIEW TOGGLE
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
    // 8. INITIALISATION
    // ========================================

    apply();

})();
