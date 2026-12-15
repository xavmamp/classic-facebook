// ==UserScript==
// @name         Good Old Facebook (2010)
// @namespace    https://github.com/xavmamp/classic-facebook
// @version      0.4.0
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

    // ========================================
    // 1. CONFIGURATION
    // ========================================

    const root = document.documentElement;
    const owned = new Set();

    let enabled = true;
    let timer = null;
    let lastURL = location.href;
    let profile = { name: '', photo: '' };

    const buttonSelector = 'button, [role="button"]';

    const selectors = {
        main: '[role="main"]',
        feed: '[role="feed"]',
        banner: '[role="banner"]',

        sidebar:
            '[role="navigation"][aria-label^="Shortcut" i]',

        composer:
            '[role="region"][aria-label^="Create" i]',

        dialog:
            '[role="dialog"], [aria-modal="true"]',

        comment:
            '[role="button"][aria-label^="Comment on " i], ' +
            'button[aria-label^="Comment on " i]',

        share:
            '[role="button"][aria-label^="Share " i], ' +
            'button[aria-label^="Share " i]'
    };

    // ========================================
    // 2. CLASSIC STYLES
    // ========================================

    const css = `

        /* Persistent classic theme */

        html[data-gof-active] {
            color-scheme: light !important;

            --wash: #ffffff !important;
            --web-wash: #ffffff !important;
            --card-background: #ffffff !important;
            --surface-background: #ffffff !important;
            --popover-background: #ffffff !important;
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
            --secondary-button-background: #eceff5 !important;
        }

        html[data-gof-active] body {
            background: #ffffff !important;
        }

        html[data-gof-active] [role="main"],
        html[data-gof-active] [data-gof-dialog] {
            font-family: Tahoma, Arial, sans-serif !important;
            color: #333333 !important;

            --primary-text: #333333 !important;
            --secondary-text: #666666 !important;
            --card-background: #ffffff !important;
            --comment-background: #eceff5 !important;
            --blue-link: #3b5998 !important;
            --font-family-default: Tahoma, Arial, sans-serif !important;
        }

        /* Homepage layout */

        html[data-gof-home] [data-gof-banner],
        html[data-gof-home] [data-gof-native-rail] {
            visibility: hidden !important;
        }

        html[data-gof-home]
        [role="region"][aria-label^="Stories" i] {
            display: none !important;
        }

        html[data-gof-home] [data-gof-feed] {
            width: 100% !important;
            max-width: 540px !important;
            min-width: 0 !important;
            margin-inline: auto !important;
        }

        /* Shared classic components */

        #gof-header,
        #gof-left,
        #gof-right,
        #gof-publisher,
        #gof-feed-heading {
            box-sizing: border-box;
            font: 11px Tahoma, Arial, sans-serif;
            color: #333333;
        }

        /* Classic navigation */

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

        .gof-spacer {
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

        html[data-gof-home] [data-gof-composer] {
            position: absolute !important;
            width: 1px !important;
            height: 1px !important;
            overflow: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
            clip-path: inset(50%) !important;
        }

        /* ====================================
           CLASSIC NEWS FEED
           ==================================== */

        html[data-gof-active] [data-gof-post] {
            background: #ffffff !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            border-bottom: 1px solid #d8dfea !important;
            padding-bottom: 6px !important;
            margin-bottom: 6px !important;

            --primary-text: #333333 !important;
            --secondary-text: #808080 !important;
            --blue-link: #3b5998 !important;
            --comment-background: #eceff5 !important;
            --card-corner-radius: 0px !important;
            --media-corner-radius: 0px !important;
        }

        html[data-gof-active]
        [data-gof-post] [dir="auto"]:not([contenteditable]) {
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 12px !important;
            line-height: 1.4 !important;
        }

        /* Classic blue links */

        html[data-gof-active] [data-gof-post] a[href],
        html[data-gof-active] [data-gof-post] a[href] span,
        html[data-gof-active] [data-gof-post] a[href] strong,
        html[data-gof-active] [data-gof-post] [role="link"] {
            color: #3b5998 !important;
        }

        html[data-gof-active] [data-gof-post] a:hover {
            text-decoration: underline !important;
        }

        /* Author names */

        html[data-gof-active]
        [data-gof-post] [data-gof-post-author],

        html[data-gof-active]
        [data-gof-post] [data-gof-post-author] * {
            color: #3b5998 !important;
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 12px !important;
            font-weight: bold !important;
        }

        /* Timestamps */

        html[data-gof-active]
        [data-gof-post] [data-gof-timestamp],

        html[data-gof-active]
        [data-gof-post] [data-gof-timestamp] * {
            color: #808080 !important;
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 11px !important;
            font-weight: normal !important;
            text-decoration: none !important;
        }

        /* Square avatars and media */

        html[data-gof-active] [data-gof-post] img,
        html[data-gof-active] [data-gof-post] video,
        html[data-gof-active] [data-gof-media] {
            border-radius: 0 !important;
        }

        html[data-gof-active] [data-gof-avatar] {
            border-radius: 0 !important;
            overflow: hidden !important;
        }

        html[data-gof-active] [data-gof-avatar] image,
        html[data-gof-active] [data-gof-avatar] g {
            clip-path: none !important;
            mask: none !important;
        }

        html[data-gof-active]
        svg[data-gof-avatar] circle {
            visibility: hidden !important;
        }

        /* ====================================
           CLASSIC ACTION TOOLBAR
           ==================================== */

        html[data-gof-active] [data-gof-actions] {
            background: #ffffff !important;
            border-top: 1px solid #eeeeee !important;
            box-shadow: none !important;
        }

        /*
         * Keep the original Facebook button.
         * Its native event handlers remain attached.
         *
         * The existing icon and count are made
         * visually transparent, not removed.
         */

        html[data-gof-active] [data-gof-action] {
            position: relative !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            min-height: 26px !important;
            min-width: 0 !important;
            padding: 3px 6px !important;
            background: transparent !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            color: transparent !important;
            cursor: pointer !important;
        }

        html[data-gof-active]
        [data-gof-action] > * {
            opacity: 0 !important;
        }

        html[data-gof-active]
        [data-gof-action]::after {
            content: attr(data-gof-action-text);
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #3b5998 !important;
            font: 11px Tahoma, Arial, sans-serif !important;
            white-space: nowrap;
            pointer-events: none;
        }

        html[data-gof-active]
        [data-gof-action]:hover::after {
            text-decoration: underline;
        }

        html[data-gof-active]
        [data-gof-action]:focus-visible {
            outline: 1px solid #3b5998 !important;
        }

        html[data-gof-active]
        [data-gof-action="comment"]::before,

        html[data-gof-active]
        [data-gof-action="share"]::before {
            content: "·";
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            color: #808080;
            font-size: 11px;
            pointer-events: none;
        }

        html[data-gof-active]
        [data-gof-action="like"] {
            min-width: 40px !important;
        }

        html[data-gof-active]
        [data-gof-action="comment"] {
            min-width: 68px !important;
        }

        html[data-gof-active]
        [data-gof-action="share"] {
            min-width: 48px !important;
        }

        html[data-gof-active]
        [data-gof-action][data-gof-reacted]::after {
            font-weight: bold !important;
        }

        /* Classic comments */

        html[data-gof-active] [data-gof-comment] {
            background: #eceff5 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            padding: 5px !important;
        }

        html[data-gof-active] [data-gof-comment] * {
            font-family: Tahoma, Arial, sans-serif !important;
        }

        html[data-gof-active]
        [data-gof-comment] a[href] {
            color: #3b5998 !important;
        }

        html[data-gof-active] [data-gof-comment-input] {
            background: #ffffff !important;
            border: 1px solid #bdc7d8 !important;
            border-radius: 0 !important;
            color: #333333 !important;
            font: 11px Tahoma, Arial, sans-serif !important;
            min-height: 22px !important;
            padding: 4px !important;
            box-sizing: border-box !important;
        }

        /* Persistent classic dialogs */

        html[data-gof-modal] #gof-header,
        html[data-gof-modal] #gof-left,
        html[data-gof-modal] #gof-right {
            visibility: hidden !important;
            pointer-events: none !important;
        }

        html[data-gof-active] [data-gof-dialog] {
            color-scheme: light !important;
            background-color: #ffffff !important;
            color: #333333 !important;
            border-radius: 0 !important;
            font-family: Tahoma, Arial, sans-serif !important;

            --card-background: #ffffff !important;
            --surface-background: #ffffff !important;
            --popover-background: #ffffff !important;
            --primary-text: #333333 !important;
            --secondary-text: #666666 !important;
            --primary-icon: #333333 !important;
            --secondary-icon: #666666 !important;
            --divider: #d8dfea !important;
            --input-background: #ffffff !important;
            --comment-background: #eceff5 !important;
            --secondary-button-background: #eceff5 !important;
        }

        html[data-gof-active]
        [data-gof-dialog] [contenteditable="true"] {
            background: #ffffff !important;
            color: #333333 !important;
        }

        html[data-gof-active]
        [data-gof-dialog] [aria-disabled="true"] {
            --disabled-button-background: #e5e5e5 !important;
            --disabled-text: #999999 !important;
        }

        /* ====================================
           CLASSIC POPUP REFINEMENTS
           ==================================== */

        html[data-gof-active]
        [data-gof-popup="share"] {
            color-scheme: light !important;
            background: #ffffff !important;
            color: #333333 !important;
            border: 1px solid #bdc7d8 !important;
            border-radius: 0 !important;
            box-shadow: 0 2px 8px #00000033 !important;

            --card-background: #ffffff !important;
            --surface-background: #ffffff !important;
            --popover-background: #ffffff !important;
            --primary-text: #333333 !important;
            --secondary-text: #666666 !important;
            --primary-icon: #3b5998 !important;
            --secondary-icon: #3b5998 !important;
            --hover-overlay: #eceff5 !important;
        }

        html[data-gof-active]
        [data-gof-popup="share"] span {
            color: #333333 !important;
            font-family: Tahoma, Arial, sans-serif !important;
            font-size: 12px !important;
        }

        html[data-gof-active]
        [data-gof-popup="share"] svg {
            color: #3b5998 !important;
        }

        html[data-gof-active]
        [data-gof-popup="share"] [role="button"]:hover {
            background: #eceff5 !important;
        }

        /* Compact action toolbar */

        html[data-gof-active] [data-gof-action] {
            min-height: 24px !important;
            padding: 2px 4px !important;
        }

        html[data-gof-active]
        [data-gof-action="like"] {
            min-width: 34px !important;
        }

        html[data-gof-active]
        [data-gof-action="comment"] {
            min-width: 58px !important;
        }

        html[data-gof-active]
        [data-gof-action="share"] {
            min-width: 40px !important;
        }

        /* Classic comment timestamps */

        html[data-gof-active]
        [data-gof-comment] [data-gof-timestamp],

        html[data-gof-active]
        [data-gof-comment] [data-gof-timestamp] * {
            color: #808080 !important;
            font-size: 11px !important;
            font-weight: normal !important;
        }

        /* Classic comment links */

        html[data-gof-active]
        [data-gof-comment] [role="button"] {
            color: #3b5998 !important;
            font-size: 11px !important;
        }

        /* Responsive layout */

        @media (max-width: 1049px) {
            #gof-left,
            #gof-right {
                display: none !important;
            }

            html[data-gof-home] [data-gof-native-rail] {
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
            'M3 9h5l2 4-2 6-4-4z M13 3l5 4-3 4-4-2z',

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
        return make('a', text, {
            href,
            class: className
        });
    }

    function mount(el, parent = document.body, before = null) {
        parent.insertBefore(el, before);
        owned.add(el);

        return el;
    }

    function mark(el, name, value = '') {
        if (el && el.getAttribute(name) !== value) {
            el.setAttribute(name, value);
        }
    }

    function visible(el) {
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

    function isOwned(el) {
        return Boolean(el?.closest?.('[id^="gof-"]'));
    }

    function removeOwned(id) {
        const el = document.getElementById(id);

        if (el) {
            owned.delete(el);
            el.remove();
        }
    }

    function clearAttributes(names) {
        const query = names
            .map(name => '[' + name + ']')
            .join(',');

        document.querySelectorAll(query).forEach(el => {
            names.forEach(name => el.removeAttribute(name));
        });
    }

    function isHomepage() {
        return ['/', '/home.php'].includes(location.pathname);
    }

    function clearHomepage() {
        root.removeAttribute('data-gof-home');

        for (const el of owned) {
            el.remove();
        }

        owned.clear();

        clearAttributes([
            'data-gof-feed',
            'data-gof-banner',
            'data-gof-native-rail',
            'data-gof-composer',
            'data-gof-composer-fallback'
        ]);
    }

    function clearAll() {
        clearHomepage();

        root.removeAttribute('data-gof-active');
        root.removeAttribute('data-gof-modal');

        clearAttributes([
            'data-gof-post',
            'data-gof-post-author',
            'data-gof-timestamp',
            'data-gof-actions',
            'data-gof-action',
            'data-gof-action-text',
            'data-gof-reacted',
            'data-gof-comment',
            'data-gof-comment-input',
            'data-gof-avatar',
            'data-gof-media',
            'data-gof-dialog',
            'data-gof-popup'
        ]);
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

    function createHeader() {
        if (document.getElementById('gof-header')) {
            return;
        }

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
            link('Profile', '/me/', 'gof-secondary-link'),
            link('Account', '/settings/', 'gof-secondary-link')
        );

        bar.append(inner);
        mount(bar);
    }

    // ========================================
    // 6. PERSONAL PROFILE
    // ========================================

    function getImage(container) {
        if (!container) {
            return '';
        }

        const img = container.querySelector('img');
        const svgImage = container.querySelector('svg image');

        return (
            img?.currentSrc ||
            img?.src ||
            svgImage?.getAttribute('href') ||
            svgImage?.getAttribute('xlink:href') ||
            ''
        );
    }

    function detectProfile() {
        const sidebar = document.querySelector(selectors.sidebar);
        const composer = document.querySelector(selectors.composer);

        let name = '';
        let photo = '';

        const firstName = (composer?.textContent || '').match(
            /what.s on your mind,\s*([^?]+)\?/i
        )?.[1]?.trim() || '';

        if (sidebar) {
            const candidates = [
                ...sidebar.querySelectorAll('a[href]')
            ];

            const candidate = candidates.find(el => {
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

        return {
            name: name || profile.name || firstName || 'My Profile',
            photo: photo || profile.photo || ''
        };
    }

    function updateProfile() {
        const container = document.getElementById('gof-profile');

        if (!container) {
            return;
        }

        profile = detectProfile();

        const signature = JSON.stringify(profile);

        if (container.dataset.profile === signature) {
            return;
        }

        container.dataset.profile = signature;
        container.replaceChildren();

        if (profile.photo) {
            const picture = link('', '/me/');

            picture.append(
                make('img', '', {
                    src: profile.photo,
                    alt: ''
                })
            );

            container.append(picture);
        }

        const info = make('div', '', {
            class: 'gof-profile-info'
        });

        info.append(
            link(profile.name, '/me/', 'gof-profile-name'),
            link('View My Profile', '/me/')
        );

        container.append(info);
    }

    // ========================================
    // 7. SIDEBARS AND POKES
    // ========================================

    function section(parent, title, entries) {
        parent.append(
            make('div', title, {
                class: 'gof-heading'
            })
        );

        for (const [label, url, iconName] of entries) {
            const item = link('', url, 'gof-sidebar-link');

            const symbol = make('span', '', {
                class: 'gof-sidebar-icon'
            });

            symbol.append(icon(iconName));

            item.append(
                symbol,
                make('span', label)
            );

            if (url === '/') {
                item.classList.add('gof-active-link');
            }

            parent.append(item);
        }
    }

    function createSidebars() {
        if (!document.getElementById('gof-left')) {
            const left = make('aside', '', {
                id: 'gof-left',
                'aria-label': 'Classic navigation'
            });

            left.append(
                make('div', '', {
                    id: 'gof-profile',
                    class: 'gof-profile'
                })
            );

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

            mount(left);
        }

        if (!document.getElementById('gof-right')) {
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

            mount(right);
        }

        updateProfile();
    }

    // ========================================
    // 8. NATIVE PUBLISHER INTEGRATION
    // ========================================

    function buttonLabel(el) {
        return [
            el.getAttribute('aria-label'),
            el.getAttribute('title'),
            el.textContent
        ].filter(Boolean).join(' ').trim();
    }

    function findComposerButton(composer, type) {
        const buttons = [
            ...composer.querySelectorAll(buttonSelector)
        ].filter(el => (
            !isOwned(el) &&
            !el.hasAttribute('disabled') &&
            el.getAttribute('aria-disabled') !== 'true'
        ));

        const status = buttons.find(el =>
            /what.s on your mind|create a post|write something/i
                .test(buttonLabel(el))
        );

        if (type === 'photo') {
            return buttons.find(el =>
                /photo|image/i.test(buttonLabel(el))
            ) || status;
        }

        if (type === 'video') {
            return buttons.find(el =>
                /video/i.test(buttonLabel(el))
            ) || status;
        }

        return status;
    }

    function openComposer(type) {
        const composer = document.querySelector(selectors.composer);

        if (!composer) {
            return;
        }

        const button = findComposerButton(composer, type);

        if (button) {
            button.click();
            return;
        }

        composer.removeAttribute('data-gof-composer');

        mark(composer, 'data-gof-composer-fallback');

        removeOwned('gof-publisher');
        removeOwned('gof-feed-heading');

        composer.scrollIntoView({
            block: 'center',
            behavior: 'smooth'
        });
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

    function createPublisher(composer) {
        if (!composer?.parentElement) {
            return;
        }

        if (composer.hasAttribute('data-gof-composer-fallback')) {
            return;
        }

        if (!findComposerButton(composer, 'status')) {
            return;
        }

        const existing = document.getElementById('gof-publisher');

        if (existing?.nextElementSibling === composer) {
            mark(composer, 'data-gof-composer');
            return;
        }

        removeOwned('gof-publisher');
        removeOwned('gof-feed-heading');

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

        mount(heading, composer.parentElement, composer);
        mount(container, composer.parentElement, composer);

        mark(composer, 'data-gof-composer');
    }

    // ========================================
    // 9. NATIVE ACTION DETECTION
    // ========================================

    function getLabel(el) {
        return (el?.getAttribute('aria-label') || '').trim();
    }

    function isReactionButton(el) {
        const label = getLabel(el);

        /*
         * Confirmed native labels:
         *
         * React with Like to ...
         *
         * A plain "Like" label may belong to
         * the reaction summary, so it is not
         * used as a new detection candidate.
         */

        return (
            /^React with (Like|Love|Care|Haha|Wow|Sad|Angry)\b/i
                .test(label) ||

            /^Remove (your )?(Like|Love|Care|Haha|Wow|Sad|Angry|reaction)\b/i
                .test(label) ||

            /^Unlike\b/i.test(label) ||

            (
                el.getAttribute('data-gof-action') === 'like' &&
                /^(Like|Love|Care|Haha|Wow|Sad|Angry)$/i
                    .test(label)
            )
        );
    }

    function findLikeButton(container) {
        const buttons = [
            ...container.querySelectorAll(buttonSelector)
        ];

        return buttons.find(el =>
            !isOwned(el) &&
            isReactionButton(el) &&
            visible(el)
        ) || null;
    }

    function getAuthorName(commentButton) {
        const label = getLabel(commentButton);

        return label.match(
            /^Comment on\s+(.+?)\s*['’]s\s+post/i
        )?.[1]?.trim() || '';
    }

    function findActionRow(comment, scope) {
        let el = comment.parentElement;

        for (
            let level = 0;
            el && level < 24;
            level++, el = el.parentElement
        ) {
            if (!scope.contains(el)) {
                break;
            }

            const comments = el.querySelectorAll(
                selectors.comment
            );

            if (comments.length > 1) {
                break;
            }

            const like = findLikeButton(el);

            const shares = [
                ...el.querySelectorAll(selectors.share)
            ].filter(visible);

            const rect = el.getBoundingClientRect();

            /*
             * Share is optional.
             *
             * Like and Comment are sufficient
             * to identify the native toolbar.
             */

            if (
                comments.length === 1 &&
                shares.length <= 1 &&
                like &&
                rect.width >= 70 &&
                (
                    rect.height <= 120 ||
                    el.hasAttribute('data-gof-actions')
                )
            ) {
                return {
                    row: el,
                    like,
                    comment,
                    share: shares[0] || null
                };
            }

            if (el === scope) {
                break;
            }
        }

        return null;
    }

    // ========================================
    // 10. STRUCTURAL POST DETECTION
    // ========================================

    function findPostContainer(actions, scope) {
        const authorName = getAuthorName(actions.comment);

        let el = actions.row.parentElement;
        let fallback = null;

        for (
            let level = 0;
            el && level < 26;
            level++, el = el.parentElement
        ) {
            if (!scope.contains(el)) {
                break;
            }

            const comments = el.querySelectorAll(
                selectors.comment
            );

            if (comments.length > 1) {
                break;
            }

            if (el.querySelector(selectors.composer)) {
                break;
            }

            const rect = el.getBoundingClientRect();

            const links = [
                ...el.querySelectorAll(
                    'a[href], [role="link"]'
                )
            ];

            const headings = el.querySelectorAll(
                'h2, h3, h4, [role="heading"]'
            );

            const hasAuthor = authorName && links.some(link =>
                link.textContent.trim().toLowerCase() ===
                authorName.toLowerCase()
            );

            const hasMedia = Boolean(
                el.querySelector('img, video, svg image')
            );

            const hasContent =
                links.length >= 2 ||
                hasMedia ||
                el.textContent.trim().length >= 40;

            const valid =
                comments.length === 1 &&
                rect.width >= 200 &&
                rect.height >= 90 &&
                hasContent;

            if (valid) {
                if (!fallback && el !== scope) {
                    fallback = el;
                }

                /*
                 * Prefer a container that contains
                 * both the toolbar and post author.
                 */

                if (hasAuthor && el !== scope) {
                    return el;
                }

                if (
                    headings.length &&
                    hasMedia &&
                    el !== scope
                ) {
                    return el;
                }
            }

            if (el === scope) {
                break;
            }
        }

        return fallback;
    }

    function detectPosts(scope) {
        const results = [];
        const seen = new Set();

        const comments = scope.querySelectorAll(
            selectors.comment
        );

        for (const comment of comments) {
            if (isOwned(comment) || !visible(comment)) {
                continue;
            }

            const dialog = comment.closest(selectors.dialog);

            if (dialog && !dialog.contains(scope)) {
                continue;
            }

            const actions = findActionRow(comment, scope);

            if (!actions) {
                continue;
            }

            const post = findPostContainer(actions, scope);

            if (!post || seen.has(post)) {
                continue;
            }

            seen.add(post);

            results.push({
                post,
                actions
            });
        }

        return results;
    }

    // ========================================
    // 11. CLASSIC ACTION LABELS
    // ========================================

    function getReactionState(button) {
        const label = getLabel(button);

        const pressed =
            button.getAttribute('aria-pressed') === 'true';

        const removed = label.match(
            /^Remove (?:your )?(Like|Love|Care|Haha|Wow|Sad|Angry)\b/i
        );

        if (removed) {
            return {
                text: removed[1].toLowerCase() === 'like'
                    ? 'Unlike'
                    : removed[1],

                reacted: true
            };
        }

        if (/^Unlike\b/i.test(label)) {
            return {
                text: 'Unlike',
                reacted: true
            };
        }

        if (/^Remove (your )?reaction\b/i.test(label)) {
            return {
                text: 'Unlike',
                reacted: true
            };
        }

        return {
            text: pressed ? 'Unlike' : 'Like',
            reacted: pressed
        };
    }

    function setAction(button, type, text) {
        if (!button) {
            return;
        }

        mark(button, 'data-gof-action', type);
        mark(button, 'data-gof-action-text', text);
    }

    function styleActions(actions) {
        mark(actions.row, 'data-gof-actions');

        const reaction = getReactionState(actions.like);

        setAction(
            actions.like,
            'like',
            reaction.text
        );

        actions.like.toggleAttribute(
            'data-gof-reacted',
            reaction.reacted
        );

        setAction(
            actions.comment,
            'comment',
            'Comment'
        );

        if (actions.share) {
            setAction(
                actions.share,
                'share',
                'Share'
            );
        }

        /*
         * Do not replace native buttons.
         * Do not modify their aria-labels.
         * Do not attach synthetic click handlers.
         *
         * The reaction summary remains untouched.
         */
    }

    // ========================================
    // 12. AUTHORS AND TIMESTAMPS
    // ========================================

    function isTimestamp(text) {
        return (
            /^\d+\s*(s|m|h|d|w)$/i.test(text) ||

            /^\d+\s*(seconds?|minutes?|hours?|days?|weeks?)(\s+ago)?$/i
                .test(text) ||

            /^(yesterday|just now|today)$/i.test(text) ||

            /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d+/i
                .test(text) ||

            /^(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d+/i
                .test(text)
        );
    }

    function styleAuthors(post, actions) {
        const authorName = getAuthorName(actions.comment);

        const links = post.querySelectorAll(
            'a[href], [role="link"]'
        );

        for (const el of links) {
            const text = el.textContent.trim();

            if (!text || text.length > 120) {
                continue;
            }

            if (isTimestamp(text)) {
                el.removeAttribute('data-gof-post-author');
                mark(el, 'data-gof-timestamp');
                continue;
            }

            if (
                authorName &&
                text.toLowerCase() === authorName.toLowerCase()
            ) {
                el.removeAttribute('data-gof-timestamp');
                mark(el, 'data-gof-post-author');
            }
        }

        const headings = post.querySelectorAll(
            'h2, h3, h4, [role="heading"]'
        );

        for (const heading of headings) {
            const author = heading.querySelector(
                'a[href], [role="link"]'
            );

            if (
                author &&
                !author.hasAttribute('data-gof-timestamp')
            ) {
                mark(author, 'data-gof-post-author');
            }
        }

        /*
         * Some timestamps are spans rather
         * than conventional hyperlinks.
         */

        const spans = post.querySelectorAll('span');

        for (const span of spans) {
            if (span.children.length) {
                continue;
            }

            const text = span.textContent.trim();

            if (
                text &&
                text.length <= 60 &&
                isTimestamp(text)
            ) {
                const timeLink = span.closest(
                    'a[href], [role="link"]'
                );

                if (timeLink && post.contains(timeLink)) {
                    mark(timeLink, 'data-gof-timestamp');
                } else {
                    mark(span, 'data-gof-timestamp');
                }
            }
        }
    }

    // ========================================
    // 13. AVATARS AND MEDIA
    // ========================================

    function styleMedia(post) {
        const avatars = post.querySelectorAll(
            'svg:has(image), img'
        );

        for (const el of avatars) {
            const rect = el.getBoundingClientRect();

            const smallSquare =
                rect.width >= 20 &&
                rect.width <= 65 &&
                Math.abs(rect.width - rect.height) <= 5;

            if (smallSquare) {
                mark(el, 'data-gof-avatar');
            }
        }

        const media = post.querySelectorAll(
            'img, video'
        );

        for (const el of media) {
            const rect = el.getBoundingClientRect();

            if (rect.width < 100 || rect.height < 80) {
                continue;
            }

            mark(el, 'data-gof-media');

            const parent = el.parentElement;

            if (!parent || parent === post) {
                continue;
            }

            const parentRect = parent.getBoundingClientRect();

            if (
                Math.abs(parentRect.width - rect.width) <= 4 &&
                Math.abs(parentRect.height - rect.height) <= 4
            ) {
                mark(parent, 'data-gof-media');
            }
        }
    }

    // ========================================
    // 14. CLASSIC COMMENTS
    // ========================================

    function styleComments(scope) {
        const comments = scope.querySelectorAll(
            '[role="article"][aria-label^="Comment" i], ' +
            '[role="group"][aria-label^="Comment by" i]'
        );

        for (const comment of comments) {
            if (comment.textContent.trim()) {
                mark(comment, 'data-gof-comment');
                styleMedia(comment);
            }
        }

        const inputs = scope.querySelectorAll(
            '[contenteditable="true"]'
        );

        for (const input of inputs) {
            const label = [
                input.getAttribute('aria-label'),
                input.getAttribute('aria-placeholder'),
                input.getAttribute('data-placeholder')
            ].filter(Boolean).join(' ');

            if (/comment|reply/i.test(label)) {
                mark(input, 'data-gof-comment-input');
            }
        }
    }

    // ========================================
    // 15. APPLY POST STYLING
    // ========================================

    function stylePosts(scope) {
        if (!scope || !scope.isConnected) {
            return;
        }

        const detected = detectPosts(scope);

        for (const { post, actions } of detected) {
            mark(post, 'data-gof-post');

            styleActions(actions);
            styleAuthors(post, actions);
            styleMedia(post);
            styleComments(post);
        }

        /*
         * Remove action styling if Facebook
         * reuses an existing button for a
         * different purpose.
         */

        const markedButtons = scope.querySelectorAll(
            '[data-gof-action]'
        );

        for (const button of markedButtons) {
            const type = button.getAttribute('data-gof-action');
            const label = getLabel(button);

            const valid =
                (
                    type === 'like' &&
                    isReactionButton(button)
                ) ||

                (
                    type === 'comment' &&
                    /^Comment on /i.test(label)
                ) ||

                (
                    type === 'share' &&
                    /^Share /i.test(label)
                );

            if (!valid) {
                button.removeAttribute('data-gof-action');
                button.removeAttribute('data-gof-action-text');
                button.removeAttribute('data-gof-reacted');
            }
        }
    }

    // ========================================
    // 16. PERSISTENT DIALOG MANAGEMENT
    // ========================================

    function updateDialogs() {
        const dialogs = [
            ...document.querySelectorAll(selectors.dialog)
        ].filter(el => visible(el) && !isOwned(el));

        const modals = dialogs.filter(el =>
            el.getAttribute('aria-modal') === 'true'
        );

        root.toggleAttribute(
            'data-gof-modal',
            modals.length > 0
        );

        document.querySelectorAll(
            '[data-gof-dialog], [data-gof-popup]'
        ).forEach(el => {
            if (!dialogs.includes(el)) {
                el.removeAttribute('data-gof-dialog');
                el.removeAttribute('data-gof-popup');
            }
        });

        for (const dialog of dialogs) {
            const text = dialog.textContent.trim();

            const isModal =
                dialog.getAttribute('aria-modal') === 'true';

            const containsModal = Boolean(
                dialog.querySelector('[aria-modal="true"]')
            );

            const isShare =
                !isModal &&
                !containsModal &&
                /Share to Feed/i.test(text);

            if (isShare) {
                mark(dialog, 'data-gof-popup', 'share');
                dialog.removeAttribute('data-gof-dialog');
                continue;
            }

            dialog.removeAttribute('data-gof-popup');

            if (isModal) {
                mark(dialog, 'data-gof-dialog');

                styleComments(dialog);
                stylePosts(dialog);
            } else {
                dialog.removeAttribute('data-gof-dialog');
            }
        }

        return modals;
    }

    // ========================================
    // 17. NATIVE SIDEBARS
    // ========================================

    function hideNativeRails(main, feed, banner) {
        const candidates = document.querySelectorAll(
            selectors.sidebar + ', [role="complementary"]'
        );

        for (const el of candidates) {
            if (
                isOwned(el) ||
                el.closest(selectors.dialog)
            ) {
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

            const rect = el.getBoundingClientRect();

            const shortcut = el.matches(selectors.sidebar);

            const sideRail =
                rect.width >= 150 &&
                rect.width <= 450 &&
                rect.height >= 100 &&
                (
                    rect.right <= window.innerWidth / 2 ||
                    rect.left >= window.innerWidth / 2
                );

            if (shortcut || sideRail) {
                mark(el, 'data-gof-native-rail');
            }
        }
    }

    // ========================================
    // 18. HOMEPAGE LAYOUT
    // ========================================

    function applyHomepage() {
        const main = document.querySelector(selectors.main);
        const banner = document.querySelector(selectors.banner);

        if (!main || !banner) {
            return;
        }

        const feed =
            main.querySelector(selectors.feed) ||
            document.querySelector(selectors.feed) ||
            main;

        const composer = main.querySelector(selectors.composer);

        const hasContent =
            composer ||
            main.querySelector(selectors.comment) ||
            main.querySelector('[role="article"]');

        if (!hasContent) {
            return;
        }

        profile = detectProfile();

        createHeader();
        createSidebars();

        mark(root, 'data-gof-home');
        mark(feed, 'data-gof-feed');
        mark(banner, 'data-gof-banner');

        hideNativeRails(main, feed, banner);

        if (composer) {
            createPublisher(composer);
        }

        stylePosts(main);
    }

    // ========================================
    // 19. GLOBAL THEME ENGINE
    // ========================================

    function apply() {
        if (!enabled) {
            return;
        }

        mark(root, 'data-gof-active');

        const dialogs = updateDialogs();

        if (isHomepage()) {
            applyHomepage();
        } else {
            /*
             * Facebook may change the URL while
             * displaying comments over the homepage.
             *
             * Preserve the classic theme and
             * existing layout during the dialog.
             */

            if (
                dialogs.length === 0 &&
                root.hasAttribute('data-gof-home')
            ) {
                clearHomepage();
            }

            const main = document.querySelector(selectors.main);

            if (main) {
                stylePosts(main);
                styleComments(main);
            }
        }

        for (const el of owned) {
            if (!el.isConnected) {
                owned.delete(el);
            }
        }
    }

    // ========================================
    // 20. DYNAMIC PAGE MANAGEMENT
    // ========================================

    function schedule(delay = 200) {
        if (!enabled || timer !== null) {
            return;
        }

        timer = setTimeout(() => {
            timer = null;

            try {
                apply();
            } catch (error) {
                console.warn(
                    '[Good Old Facebook] Update failed:',
                    error
                );
            }
        }, delay);
    }

    const style = make('style', css, {
        id: 'gof-style'
    });

    document.getElementById('gof-style')?.remove();
    document.head.append(style);

    const observer = new MutationObserver(records => {
        if (!enabled) {
            return;
        }

        const relevant = records.some(record => {
            const target = record.target.nodeType === 1
                ? record.target
                : record.target.parentElement;

            return !isOwned(target);
        });

        if (relevant) {
            schedule();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,

        attributeFilter: [
            'aria-label',
            'aria-pressed',
            'aria-expanded',
            'aria-hidden',
            'aria-modal',
            'role'
        ]
    });

    /* Navigation recovery */

    setInterval(() => {
        if (!enabled) {
            return;
        }

        if (lastURL !== location.href) {
            lastURL = location.href;
            schedule(50);
        }
    }, 350);

    /* Recovery for dynamically loaded posts */

    setInterval(() => {
        if (enabled && !document.hidden) {
            schedule();
        }
    }, 1500);

    window.addEventListener('popstate', () => {
        schedule(50);
    });

    window.addEventListener('resize', () => {
        schedule();
    });

    window.addEventListener('scroll', () => {
        schedule();
    }, {
        passive: true
    });

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            schedule(50);
        }
    });

    // ========================================
    // 21. HIDDEN MODERN VIEW FALLBACK
    // ========================================

    window.addEventListener('keydown', event => {
        if (
            event.altKey &&
            event.shiftKey &&
            event.code === 'KeyF'
        ) {
            event.preventDefault();

            enabled = !enabled;

            if (enabled) {
                schedule(0);
            } else {
                if (timer !== null) {
                    clearTimeout(timer);
                    timer = null;
                }

                clearAll();
            }

            console.info(
                '[Good Old Facebook] ' +
                (enabled ? 'Classic view' : 'Modern view')
            );
        }
    });

    // ========================================
    // 22. INITIALISATION
    // ========================================

    schedule(0);

    console.info(
        '[Good Old Facebook] v0.4.0 loaded'
    );

})();
