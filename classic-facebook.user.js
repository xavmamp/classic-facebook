
// ==UserScript==
// @name         Good Old Facebook (2010)
// @namespace    https://github.com/xavmamp/classic-facebook
// @version      0.3.1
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
    let timer = null;
    let profile = null;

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
            composer: '[role="region"][aria-label^="Create" i]',
            dialog: '[role="dialog"], [aria-modal="true"]'
        }
    };

    // ========================================
    // 2. CLASSIC STYLES
    // ========================================

    const css = `

        /* Classic theme */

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
            --primary-icon: #333333;
            --secondary-icon: #666666;
            --card-background: #ffffff;
            --blue-link: #3b5998;
            --font-family-default: Tahoma, Arial, sans-serif;
        }

        /* Hide redundant modern elements */

        html[data-gof-home] [data-gof-banner],
        html[data-gof-home] [data-gof-native-rail] {
            visibility: hidden !important;
        }

        html[data-gof-home]
        [role="region"][aria-label^="Stories" i] {
            display: none !important;
        }

        html[data-gof-home] [data-gof-floating] {
            display: none !important;
        }

        /* Shared classic components */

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
            max-width: 940px;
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

        /* Search */

        #gof-header form {
            display: flex;
            flex: 1;
            max-width: 300px;
            min-width: 80px;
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

        /* Three-column layout */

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
            left: calc(50% - 435px);
            width: 175px;
        }

        #gof-right {
            left: calc(50% + 250px);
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
            padding: 3px 6px;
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
            padding: 4px 6px;
            font-weight: bold;
            margin: 8px 0 3px;
        }

        .gof-active-link {
            background: #d8dfea;
            font-weight: bold;
        }

        /* Personal profile */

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
            padding: 5px 0;
            margin-bottom: 5px;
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
            padding: 7px;
            margin-bottom: 10px;
        }

        .gof-publisher-tabs {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 7px;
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

        .gof-status-field {
            display: block;
            width: 100%;
            min-height: 40px;
            box-sizing: border-box;
            padding: 8px;
            border: 1px solid #bdc7d8;
            border-radius: 0;
            background: #ffffff;
            color: #777777;
            text-align: left;
            font: 12px Tahoma, Arial, sans-serif;
            cursor: text;
        }

        .gof-status-field:focus {
            outline: 1px solid #3b5998;
        }

        .gof-publisher-footer {
            display: flex;
            justify-content: flex-end;
            margin-top: 6px;
        }

        .gof-share-button {
            background: #5b74a8;
            border: 1px solid #29447e;
            border-radius: 0;
            padding: 3px 12px;
            color: #ffffff;
            font: bold 11px Tahoma, Arial, sans-serif;
            cursor: pointer;
        }

        .gof-share-button:hover {
            background: #3b5998;
        }

        /*
         * Keep the native composer mounted.
         * Only hide it visually after the replacement
         * controls have been created successfully.
         */

        html[data-gof-home] [data-gof-composer] {
            position: absolute !important;
            width: 1px !important;
            height: 1px !important;
            overflow: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
            clip-path: inset(50%) !important;
        }

        /* News Feed posts */

        html[data-gof-home]
        [data-gof-feed] [role="article"] {
            background: #ffffff !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            border-bottom: 1px solid #d8dfea !important;
            margin-bottom: 5px !important;
            padding-bottom: 5px !important;
        }

        html[data-gof-home]
        [role="article"] [dir="auto"] {
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 12px !important;
            line-height: 1.35 !important;
        }

        /* Classic blue usernames */

        html[data-gof-home]
        [data-gof-post-author],

        html[data-gof-home]
        [data-gof-post-author] *,

        html[data-gof-home]
        [role="article"] a[href],

        html[data-gof-home]
        [role="article"] a[href] span,

        html[data-gof-home]
        [role="article"] a[href] strong {
            color: #3b5998 !important;
        }

        html[data-gof-home]
        [data-gof-post-author] {
            font-weight: bold !important;
        }

        html[data-gof-home]
        [role="article"] a[href]:hover {
            text-decoration: underline !important;
        }

        /* Post timestamps */

        html[data-gof-home]
        [data-gof-timestamp],

        html[data-gof-home]
        [data-gof-timestamp] * {
            color: #808080 !important;
            font-size: 11px !important;
            font-weight: normal !important;
        }

        /* Square avatars and media */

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

        html[data-gof-home]
        [data-gof-feed] button,

        html[data-gof-home]
        [data-gof-feed] [role="button"] {
            border-radius: 0 !important;
        }

        /* Native dialog compatibility */

        html[data-gof-home][data-gof-modal]
        #gof-header,

        html[data-gof-home][data-gof-modal]
        #gof-left,

        html[data-gof-home][data-gof-modal]
        #gof-right,

        html[data-gof-home][data-gof-modal]
        #gof-modern-toggle {
            visibility: hidden !important;
            pointer-events: none !important;
        }

        html[data-gof-home] [data-gof-dialog] {
            color-scheme: light !important;

            --card-background: #ffffff !important;
            --surface-background: #ffffff !important;
            --popover-background: #ffffff !important;
            --primary-text: #333333 !important;
            --secondary-text: #666666 !important;
            --primary-icon: #333333 !important;
            --secondary-icon: #666666 !important;
            --divider: #d8dfea !important;
            --input-background: #ffffff !important;
            --secondary-button-background: #eceff5 !important;
            --comment-background: #eceff5 !important;

            background-color: #ffffff !important;
            color: #333333 !important;
            border-radius: 0 !important;
            font-family: Tahoma, Arial, sans-serif !important;
        }

        html[data-gof-home]
        [data-gof-dialog] [contenteditable="true"] {
            background: #ffffff !important;
            color: #333333 !important;
            font-family: Tahoma, Arial, sans-serif !important;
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

            #gof-header .gof-secondary-link,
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

    function isVisible(el) {
        if (!el || !el.isConnected) {
            return false;
        }

        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);

        return (
            rect.width > 0 &&
            rect.height > 0 &&
            style.display !== 'none' &&
            style.visibility !== 'hidden'
        );
    }

    function clear() {
        root.removeAttribute('data-gof-home');
        root.removeAttribute('data-gof-modal');

        for (const el of owned) {
            el.remove();
        }

        owned.clear();

        const attributes = [
            'data-gof-feed',
            'data-gof-banner',
            'data-gof-native-rail',
            'data-gof-composer',
            'data-gof-post-author',
            'data-gof-timestamp',
            'data-gof-dialog',
            'data-gof-floating'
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
    // 5. CLASSIC NAVIGATION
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
    // 6. PROFILE DETECTION
    // ========================================

    function getImage(container) {
        if (!container) {
            return '';
        }

        const image = container.querySelector('img');
        const svgImage = container.querySelector('svg image');

        return (
            image?.currentSrc ||
            image?.src ||
            svgImage?.getAttribute('href') ||
            svgImage?.getAttribute('xlink:href') ||
            ''
        );
    }

    function detectProfile() {
        const sidebar = document.querySelector(
            config.selectors.sidebar
        );

        const composer = document.querySelector(
            config.selectors.composer
        );

        let name = '';
        let photo = '';

        const composerText = composer?.textContent || '';

        const firstName = composerText.match(
            /what.s on your mind,\s*([^?]+)\?/i
        )?.[1]?.trim() || '';

        if (sidebar) {
            const links = [
                ...sidebar.querySelectorAll('a[href]')
            ];

            const candidate = links.find(el => {
                const text = el.textContent.trim();

                return (
                    firstName &&
                    text.toLowerCase().startsWith(
                        firstName.toLowerCase()
                    ) &&
                    text.length < 80 &&
                    getImage(el)
                );
            });

            if (candidate) {
                name = candidate.textContent.trim();
                photo = getImage(candidate);
            }
        }

        if (!photo && composer) {
            photo = getImage(composer);
        }

        if (!name && firstName) {
            name = firstName;
        }

        return {
            name: name || profile?.name || 'My Profile',
            photo: photo || profile?.photo || ''
        };
    }

    function profileShortcut(parent) {
        const container = make('div', '', {
            id: 'gof-profile',
            class: 'gof-profile'
        });

        parent.append(container);
        updateProfile();
    }

    function updateProfile() {
        const container = document.getElementById(
            'gof-profile'
        );

        if (!container) {
            return;
        }

        const next = detectProfile();

        const signature = JSON.stringify(next);

        if (container.dataset.profile === signature) {
            return;
        }

        profile = next;

        container.dataset.profile = signature;
        container.replaceChildren();

        if (profile.photo) {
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
                profile.name,
                '/me/',
                'gof-profile-name'
            ),

            link(
                'View My Profile',
                '/me/'
            )
        );

        container.append(info);
    }

    // ========================================
    // 7. CLASSIC SIDEBARS AND POKES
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

        updateProfile();
    }

    // ========================================
    // 8. NATIVE COMPOSER INTEGRATION
    // ========================================

    function findComposerButton(composer, type) {
        const buttons = [
            ...composer.querySelectorAll(
                'button, [role="button"]'
            )
        ].filter(el => {
            return (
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

    function restoreNativeComposer(composer) {
        composer.removeAttribute('data-gof-composer');
        composer.setAttribute('data-gof-composer-fallback', '');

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

        composer.scrollIntoView({
            block: 'center',
            behavior: 'smooth'
        });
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
            restoreNativeComposer(composer);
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
        if (
            composer.hasAttribute(
                'data-gof-composer-fallback'
            )
        ) {
            return;
        }

        const statusButton = findComposerButton(
            composer,
            'status'
        );

        if (!statusButton) {
            return;
        }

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

        const status = make(
            'button',
            "What's on your mind?",
            {
                type: 'button',
                class: 'gof-status-field',
                'aria-label': 'Create a status post'
            }
        );

        status.addEventListener('click', () => {
            openComposer('status');
        });

        const footer = make('div', '', {
            class: 'gof-publisher-footer'
        });

        const share = make('button', 'Share', {
            type: 'button',
            class: 'gof-share-button'
        });

        share.addEventListener('click', () => {
            openComposer('status');
        });

        footer.append(share);
        container.append(tabs, status, footer);

        mount(heading, parent, composer);
        mount(container, parent, composer);

        composer.setAttribute('data-gof-composer', '');
    }

    // ========================================
    // 9. CLASSIC POST STYLING
    // ========================================

    function stylePosts(feed) {
        const articles = feed.querySelectorAll(
            config.selectors.article
        );

        for (const article of articles) {
            const headings = article.querySelectorAll(
                'h2, h3, h4, [role="heading"]'
            );

            for (const heading of headings) {
                const author = heading.querySelector(
                    'a[href], [role="link"]'
                );

                if (author) {
                    author.setAttribute(
                        'data-gof-post-author',
                        ''
                    );
                }
            }

            const links = article.querySelectorAll(
                'a[href], [role="link"]'
            );

            for (const el of links) {
                const text = el.textContent.trim();

                const timestamp =
                    /^\d+\s*(s|m|h|d|w)$/i.test(text) ||
                    /^\d+\s*(minutes?|hours?|days?)\s+ago$/i
                        .test(text) ||
                    /^(yesterday|just now)$/i.test(text) ||
                    /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d+/i
                        .test(text);

                if (timestamp) {
                    el.setAttribute(
                        'data-gof-timestamp',
                        ''
                    );
                }
            }
        }
    }

    // ========================================
    // 10. DIALOG MANAGEMENT
    // ========================================

    function updateDialogs() {
        const dialogs = [
            ...document.querySelectorAll(
                config.selectors.dialog
            )
        ].filter(isVisible);

        root.toggleAttribute(
            'data-gof-modal',
            dialogs.length > 0
        );

        for (const dialog of dialogs) {
            const text = dialog.textContent || '';

            const isPostDialog =
                /create post|create a post|add to your post/i
                    .test(text);

            if (isPostDialog) {
                dialog.setAttribute(
                    'data-gof-dialog',
                    ''
                );
            }
        }
    }

    // ========================================
    // 11. NATIVE ELEMENT DETECTION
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

            if (el.closest(config.selectors.dialog)) {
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

    function hideFloatingComposer() {
        const buttons = document.querySelectorAll(
            'button[aria-label], [role="button"][aria-label]'
        );

        for (const button of buttons) {
            if (
                button.closest('[id^="gof-"]') ||
                button.closest(config.selectors.dialog) ||
                button.closest(config.selectors.composer)
            ) {
                continue;
            }

            const label = button.getAttribute(
                'aria-label'
            ) || '';

            if (
                !/^(create post|create a post|new post|write post)$/i
                    .test(label.trim())
            ) {
                continue;
            }

            const rect = button.getBoundingClientRect();

            const bottomRight =
                rect.width >= 30 &&
                rect.width <= 80 &&
                rect.height >= 30 &&
                rect.height <= 80 &&
                rect.right >= window.innerWidth - 100 &&
                rect.bottom >= window.innerHeight - 100;

            if (bottomRight) {
                button.setAttribute(
                    'data-gof-floating',
                    ''
                );
            }
        }
    }

    // ========================================
    // 12. MODERN VIEW FALLBACK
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
    // 13. APPLY CLASSIC INTERFACE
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

            profile = detectProfile();

            header();
            rails();
            modernToggle();
        }

        root.setAttribute('data-gof-home', '');

        feed.setAttribute('data-gof-feed', '');
        banner.setAttribute('data-gof-banner', '');

        updateProfile();
        hideNativeRails(main, feed, banner);
        updateDialogs();

        const composer = main.querySelector(
            config.selectors.composer
        );

        if (composer) {
            publisher(composer);
        }

        stylePosts(feed);
        hideFloatingComposer();

        for (const el of owned) {
            if (!el.isConnected) {
                owned.delete(el);
            }
        }
    }

    // ========================================
    // 14. DYNAMIC PAGE MANAGEMENT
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

        if (enabled && root.hasAttribute('data-gof-home')) {
            updateDialogs();
        }
    }, config.navigationInterval);

    window.addEventListener('popstate', schedule);
    window.addEventListener('resize', schedule);

    // ========================================
    // 15. CLASSIC / MODERN VIEW TOGGLE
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
                document.querySelectorAll(
                    '[data-gof-composer-fallback]'
                ).forEach(el => {
                    el.removeAttribute(
                        'data-gof-composer-fallback'
                    );
                });

                apply();
            } else {
                clear();
            }
        }
    });

    // ========================================
    // 16. INITIALISATION
    // ========================================

    apply();

})();
