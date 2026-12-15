
// ==UserScript==
// @name         Good Old Facebook (2010)
// @namespace    https://github.com/xavmamp/classic-facebook
// @version      0.3.0
// @description  Recreate the classic 2010 Facebook experience.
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

        /* Global theme */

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
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 11px !important;
            color: #333333 !important;

            --primary-text: #333333;
            --secondary-text: #666666;
            --blue-link: #3b5998;
            --font-family-default: Tahoma, Arial, sans-serif;
        }

        /* Hide modern elements */

        html[data-gof-home] [data-gof-banner],
        html[data-gof-home] [data-gof-native-rail] {
            visibility: hidden !important;
        }

        html[data-gof-home]
        [role="region"][aria-label^="Stories" i] {
            display: none !important;
        }

        /* Shared classic component styles */

        #gof-header,
        #gof-left,
        #gof-right,
        #gof-publisher,
        #gof-feed-heading,
        #gof-modern-toggle {
            box-sizing: border-box;
            font: 11px Tahoma, Arial, sans-serif;
            color: #333333;
        }

        /* Classic navigation bar */

        #gof-header {
            position: fixed;
            inset: 0 0 auto;
            height: 40px;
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

        /* Classic notification icons */

        .gof-notification-group {
            display: flex;
            align-items: center;
            gap: 3px;
        }

        #gof-header .gof-notification {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 25px;
            height: 28px;
            color: #233b70;
        }

        #gof-header .gof-notification:hover {
            background: #4b67a1;
            color: #ffffff;
        }

        .gof-notification svg {
            width: 19px;
            height: 19px;
            fill: currentColor;
        }

        /* Classic search */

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
            font: 11px Tahoma, Arial, sans-serif;
        }

        #gof-header form button {
            background: #eceff5;
            color: #333333;
            border: 1px solid #29447e;
            border-radius: 0;
            cursor: pointer;
            font: 11px Tahoma, Arial, sans-serif;
        }

        #gof-header .gof-spacer {
            flex: 1;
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
            color: #3b5998;
            text-decoration: none;
        }

        #gof-left a:hover,
        #gof-right a:hover {
            text-decoration: underline;
        }

        .gof-sidebar-link {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 4px 6px;
            min-height: 16px;
        }

        .gof-sidebar-link:hover {
            background: #eceff5;
        }

        .gof-sidebar-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 16px;
            height: 16px;
            flex-shrink: 0;
            color: #3b5998;
        }

        .gof-sidebar-icon svg {
            width: 14px;
            height: 14px;
            fill: currentColor;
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

        /* Profile shortcut */

        .gof-profile {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 4px 0 10px;
        }

        .gof-profile img {
            width: 50px;
            height: 50px;
            object-fit: cover;
            border-radius: 0 !important;
        }

        .gof-profile-info {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .gof-profile-name {
            font-size: 12px;
            font-weight: bold;
        }

        /* News Feed heading */

        #gof-feed-heading {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid #d8dfea;
            padding: 7px 0;
            margin-bottom: 6px;
            background: #ffffff;
        }

        #gof-feed-heading strong {
            font-size: 16px;
            color: #333333;
        }

        #gof-feed-heading a {
            color: #3b5998;
            font-weight: bold;
            text-decoration: none;
        }

        /* Classic publisher */

        #gof-publisher {
            background: #f2f2f2;
            border: 1px solid #d8dfea;
            border-bottom: 0;
            padding: 7px;
        }

        .gof-publisher-tabs {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
        }

        .gof-publisher-label {
            color: #666666;
            font-weight: bold;
        }

        .gof-publisher-tab {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            border: 0;
            padding: 0;
            background: transparent;
            color: #3b5998;
            font: bold 11px Tahoma, Arial, sans-serif;
            cursor: pointer;
        }

        .gof-publisher-tab:hover {
            text-decoration: underline;
        }

        .gof-publisher-tab svg {
            width: 14px;
            height: 14px;
            fill: currentColor;
        }

        /* Preserve the native posting controls */

        html[data-gof-home]
        [data-gof-composer] {
            background: #f2f2f2 !important;
            border: 1px solid #d8dfea !important;
            border-top: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            margin-bottom: 8px !important;
        }

        html[data-gof-home]
        [data-gof-composer] [role="button"] {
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

        /* Classic blue links and usernames */

        html[data-gof-home]
        [role="article"] a[href],

        html[data-gof-home]
        [role="article"] a[href] span,

        html[data-gof-home]
        [role="article"] a[href] strong {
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

        /* Square controls */

        html[data-gof-home]
        [data-gof-feed] button,

        html[data-gof-home]
        [data-gof-feed] [role="button"] {
            border-radius: 0 !important;
        }

        /* Modern view fallback */

        #gof-modern-toggle {
            position: fixed;
            bottom: 8px;
            left: 8px;
            z-index: 1001;
            background: #f2f2f2;
            color: #666666;
            border: 1px solid #d8dfea;
            border-radius: 0;
            padding: 4px 7px;
            cursor: pointer;
            font-size: 10px;
        }

        #gof-modern-toggle:hover {
            color: #3b5998;
            background: #eceff5;
        }

        /* Responsive layout */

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

            .gof-notification-group {
                gap: 0;
            }
        }
    `;

    // ========================================
    // 3. CLASSIC ICON LIBRARY
    // ========================================

    const icons = {
        friends:
            'M7 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z ' +
            'M15 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z ' +
            'M1 17v-3c0-3 3-5 6-5s6 2 6 5v3z ' +
            'M14 17v-3c0-2-1-3-2-4 4-2 9 1 9 4v3z',

        messages:
            'M2 3h18v13H9l-5 4v-4H2z',

        notifications:
            'M11 1a10 10 0 1 0 0 20 10 10 0 0 0 0-20z ' +
            'M3 9h5l2 4-2 6-4-4z ' +
            'M13 3l5 4-3 4-4-2z',

        feed:
            'M2 2h18v18H2z M5 5v4h5V5z ' +
            'M12 5v2h5V5z M12 9v2h5V9z ' +
            'M5 13v2h12v-2z M5 17v1h12v-1z',

        photo:
            'M2 3h18v16H2z M4 17h14l-5-7-4 5-2-3z ' +
            'M6 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',

        video:
            'M2 4h13v14H2z M15 8l6-4v14l-6-4z',

        event:
            'M2 4h18v16H2z M5 1h2v5H5z ' +
            'M15 1h2v5h-2z M4 9v9h14V9z',

        status:
            'M2 3h18v13H8l-5 4v-4H2z',

        link:
            'M8 3h9a4 4 0 0 1 0 8h-4V9h4a2 2 0 0 0 0-4H8z ' +
            'M14 19H5a4 4 0 0 1 0-8h4v2H5a2 2 0 0 0 0 4h9z ' +
            'M7 10h8v2H7z',

        poke:
            'M2 9h11V4l8 7-8 7v-5H2z'
    };

    function icon(name) {
        const ns = 'http://www.w3.org/2000/svg';

        const svg = document.createElementNS(ns, 'svg');
        const path = document.createElementNS(ns, 'path');

        svg.setAttribute('viewBox', '0 0 22 22');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');

        path.setAttribute('d', icons[name] || icons.feed);
        path.setAttribute('fill-rule', 'evenodd');

        svg.append(path);

        return svg;
    }

    // ========================================
    // 4. DOM UTILITIES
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

    function mount(el, parent = document.body, before = null) {
        parent.insertBefore(el, before);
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
            'data-gof-native-rail',
            'data-gof-composer'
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

    // ========================================
    // 5. CLASSIC NAVIGATION BAR
    // ========================================

    function notificationLink(label, href, iconName) {
        const el = make('a', '', {
            href,
            class: 'gof-notification',
            title: label,
            'aria-label': label
        });

        el.append(icon(iconName));

        return el;
    }

    function header() {
        const bar = make('header', '', {
            id: 'gof-header'
        });

        const inner = make('div', '', {
            id: 'gof-header-inner'
        });

        const logo = link('facebook', '/');
        logo.id = 'gof-logo';

        const notifications = make('div', '', {
            class: 'gof-notification-group'
        });

        notifications.append(
            notificationLink(
                'Friend Requests',
                '/friends/requests/',
                'friends'
            ),

            notificationLink(
                'Messages',
                '/messages/',
                'messages'
            ),

            notificationLink(
                'Notifications',
                '/notifications/',
                'notifications'
            )
        );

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

        inner.append(
            logo,
            notifications,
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
            )
        );

        bar.append(inner);

        mount(bar);
    }

    // ========================================
    // 6. CLASSIC SIDEBARS
    // ========================================

    function section(parent, title, links) {
        parent.append(
            make('div', title, {
                class: 'gof-heading'
            })
        );

        for (const [label, url, iconName] of links) {
            const item = link(
                '',
                url,
                'gof-sidebar-link'
            );

            if (iconName) {
                const symbol = make('span', '', {
                    class: 'gof-sidebar-icon'
                });

                symbol.append(icon(iconName));
                item.append(symbol);
            }

            item.append(make('span', label));

            if (url === '/') {
                item.classList.add('gof-active-link');
            }

            parent.append(item);
        }
    }

    function getProfile() {
        const sidebar = document.querySelector(
            config.selectors.sidebar
        );

        if (!sidebar) {
            return null;
        }

        const profileLink = sidebar.querySelector(
            'a[href="/me/"], ' +
            'a[href^="/profile.php?id="], ' +
            'a[href^="https://www.facebook.com/profile.php?id="]'
        );

        if (!profileLink) {
            return null;
        }

        const name = profileLink.textContent.trim();

        const image = profileLink.querySelector('img');
        const svgImage = profileLink.querySelector('svg image');

        const photo =
            image?.currentSrc ||
            image?.src ||
            svgImage?.getAttribute('href') ||
            svgImage?.getAttribute('xlink:href') ||
            '';

        return {
            name,
            photo
        };
    }

    function profileShortcut(parent) {
        const profile = getProfile();

        const container = make('div', '', {
            class: 'gof-profile'
        });

        if (profile?.photo) {
            const pictureLink = link('', '/me/');

            pictureLink.append(
                make('img', '', {
                    src: profile.photo,
                    alt: ''
                })
            );

            container.append(pictureLink);
        }

        const info = make('div', '', {
            class: 'gof-profile-info'
        });

        info.append(
            link(
                profile?.name || 'My Profile',
                '/me/',
                'gof-profile-name'
            ),

            link(
                'View My Profile',
                '/me/'
            )
        );

        container.append(info);
        parent.append(container);
    }

    function rails() {
        const left = make('aside', '', {
            id: 'gof-left',
            'aria-label': 'Classic navigation'
        });

        profileShortcut(left);

        section(left, 'Favorites', [
            ['News Feed', '/', 'feed'],
            ['Messages', '/messages/', 'messages'],
            ['Events', '/events/', 'event'],
            ['Friends', '/friends/', 'friends']
        ]);

        section(left, 'Applications', [
            ['Photos', '/me/photos/', 'photo'],
            ['Groups', '/groups/', 'friends'],
            ['Pokes', '/pokes/', 'poke']
        ]);

        const right = make('aside', '', {
            id: 'gof-right',
            'aria-label': 'Classic sidebar'
        });

        section(right, 'Pokes', [
            ['View Pokes / Poke Back', '/pokes/', 'poke']
        ]);

        section(right, 'Events', [
            ['Upcoming Events', '/events/', 'event']
        ]);

        section(right, 'Requests', [
            ['Friend Requests', '/friends/requests/', 'friends']
        ]);

        mount(left);
        mount(right);
    }

    // ========================================
    // 7. CLASSIC PUBLISHER
    // ========================================

    function findComposerButton(composer, type) {
        const buttons = [
            ...composer.querySelectorAll(
                'button, [role="button"]'
            )
        ].filter(el => {
            return (
                el.getClientRects().length > 0 &&
                !el.closest('[id^="gof-"]') &&
                !el.hasAttribute('disabled') &&
                el.getAttribute('aria-disabled') !== 'true'
            );
        });

        const label = el => [
            el.getAttribute('aria-label'),
            el.getAttribute('title'),
            el.textContent
        ].filter(Boolean).join(' ').trim();

        const status = buttons.find(el =>
            /what.s on your mind|create a post|write something/i
                .test(label(el))
        );

        if (type === 'photo') {
            return buttons.find(el =>
                /photo|image/i.test(label(el))
            ) || status;
        }

        return status;
    }

    function openComposer(type) {
        const composer = document.querySelector(
            config.selectors.composer
        );

        if (!composer) {
            return;
        }

        const button = findComposerButton(composer, type);

        if (button) {
            button.click();
        } else {
            composer.scrollIntoView({
                block: 'center',
                behavior: 'smooth'
            });

            const control = composer.querySelector(
                'button, [role="button"], [contenteditable="true"]'
            );

            control?.focus();
        }
    }

    function publisherTab(label, type, iconName) {
        const button = make('button', '', {
            type: 'button',
            class: 'gof-publisher-tab'
        });

        button.append(
            icon(iconName),
            make('span', label)
        );

        button.addEventListener('click', () => {
            openComposer(type);
        });

        return button;
    }

    function publisher(composer) {
        const existing = document.getElementById(
            'gof-publisher'
        );

        if (
            existing &&
            existing.nextElementSibling === composer
        ) {
            return;
        }

        for (const id of [
            'gof-publisher',
            'gof-feed-heading'
        ]) {
            const el = document.getElementById(id);

            if (el) {
                owned.delete(el);
                el.remove();
            }
        }

        const parent = composer.parentElement;

        if (!parent) {
            return;
        }

        const heading = make('div', '', {
            id: 'gof-feed-heading'
        });

        heading.append(
            make('strong', 'News Feed'),
            link('Most Recent', '/?sk=h_chr')
        );

        const container = make('div', '', {
            id: 'gof-publisher'
        });

        const tabs = make('div', '', {
            class: 'gof-publisher-tabs'
        });

        tabs.append(
            make('span', 'Share:', {
                class: 'gof-publisher-label'
            }),

            publisherTab('Status', 'status', 'status'),
            publisherTab('Photo', 'photo', 'photo'),
            publisherTab('Link', 'link', 'link'),
            publisherTab('Video', 'video', 'video')
        );

        container.append(tabs);

        mount(heading, parent, composer);
        mount(container, parent, composer);

        composer.setAttribute('data-gof-composer', '');
    }

    // ========================================
    // 8. MODERN VIEW FALLBACK
    // ========================================

    function modernToggle() {
        const button = make('button', 'Modern view', {
            id: 'gof-modern-toggle',
            type: 'button',
            title: 'Switch to modern Facebook'
        });

        button.addEventListener('click', () => {
            enabled = false;
            clear();
        });

        mount(button);
    }

    // ========================================
    // 9. NATIVE SIDEBAR DETECTION
    // ========================================

    function hideNativeRails(main, feed, banner) {
        const candidates = document.querySelectorAll(
            config.selectors.sidebar +
            ', [role="complementary"]'
        );

        for (const el of candidates) {
            if (el.closest('[id^="gof-"]')) {
                continue;
            }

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
    // 10. APPLY CLASSIC INTERFACE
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
            modernToggle();
        }

        root.setAttribute('data-gof-home', '');

        feed.setAttribute('data-gof-feed', '');
        banner.setAttribute('data-gof-banner', '');

        hideNativeRails(main, feed, banner);

        const composer = main.querySelector(
            config.selectors.composer
        );

        if (composer) {
            publisher(composer);
        }

        for (const el of owned) {
            if (!el.isConnected) {
                owned.delete(el);
            }
        }
    }

    // ========================================
    // 11. DYNAMIC PAGE MANAGEMENT
    // ========================================

    function schedule() {
        if (timer) {
            return;
        }

        timer = setTimeout(() => {
            timer = null;
            apply();
        }, config.updateDelay);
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
    // 12. CLASSIC / MODERN VIEW TOGGLE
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
    // 13. INITIALISATION
    // ========================================

    apply();

})();
