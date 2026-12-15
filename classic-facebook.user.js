// ==UserScript==
// @name         Good Old Facebook (2010)
// @namespace    https://github.com/xavmamp/classic-facebook
// @version      0.5.0-alpha.3.1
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
    const buttons = 'button,[role="button"]';
    const dialogs = '[role="dialog"],[aria-modal="true"]';
    const comments = '[aria-label^="Comment on " i]';
    const shares = '[aria-label^="Share " i]';

    let enabled = true;
    let timer;
    let lastURL = location.href;
    let profile = { name: '', photo: '' };

    const css = `
        html[data-gof-active] {
            color-scheme: light !important;
            --wash: #fff !important;
            --web-wash: #fff !important;
            --card-background: #fff !important;
            --surface-background: #fff !important;
            --popover-background: #fff !important;
            --primary-text: #333 !important;
            --secondary-text: #666 !important;
            --primary-icon: #333 !important;
            --secondary-icon: #666 !important;
            --divider: #d8dfea !important;
            --comment-background: #eceff5 !important;
            --input-background: #fff !important;
            --blue-link: #3b5998 !important;
            --card-corner-radius: 0px !important;
            --media-corner-radius: 0px !important;
            --secondary-button-background: #eceff5 !important;
        }

        html[data-gof-active] body {
            background: #fff !important;
        }

        html[data-gof-active] [role="main"],
        html[data-gof-active] [data-gof-dialog] {
            font-family: Tahoma, Arial, sans-serif !important;
            color: #333 !important;
            --primary-text: #333 !important;
            --secondary-text: #666 !important;
            --card-background: #fff !important;
            --comment-background: #eceff5 !important;
            --blue-link: #3b5998 !important;
            --font-family-default: Tahoma, Arial, sans-serif !important;
        }

        html[data-gof-active] [data-gof-banner],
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

        #gof-header,
        #gof-left,
        #gof-right,
        #gof-publisher,
        #gof-feed-heading,
        #gof-profile-identity,
        #gof-profile-tabs {
            box-sizing: border-box;
            font: 11px Tahoma, Arial, sans-serif;
            color: #333;
        }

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
            color: #fff;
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
            color: #fff;
        }

        .gof-notification svg {
            width: 19px;
            height: 19px;
            fill: currentColor;
        }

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
            background: #fff;
            color: #333;
            font: 11px Tahoma, Arial, sans-serif;
        }

        #gof-header form button {
            background: #eceff5;
            color: #333;
            border: 1px solid #29447e;
            border-radius: 0;
            cursor: pointer;
            font: 11px Tahoma, Arial, sans-serif;
        }

        .gof-spacer {
            flex: 1;
        }

        #gof-left,
        #gof-right {
            position: fixed;
            top: 66px;
            background: #fff;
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

        #gof-feed-heading {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid #d8dfea;
            padding: 5px 0;
            margin-bottom: 5px;
            background: #fff;
        }

        #gof-feed-heading strong {
            font-size: 16px;
        }

        #gof-feed-heading a {
            color: #3b5998;
            font-weight: bold;
            text-decoration: none;
        }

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
            color: #666;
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
            background: #fff;
            color: #777;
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
            color: #fff;
            font: bold 11px Tahoma, Arial, sans-serif;
            cursor: pointer;
        }

        .gof-share-button:hover {
            background: #3b5998;
        }

        html[data-gof-active] [data-gof-composer],
        html[data-gof-profile] [data-gof-native-control] {
            position: absolute !important;
            width: 1px !important;
            height: 1px !important;
            min-width: 0 !important;
            min-height: 0 !important;
            overflow: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
            clip-path: inset(50%) !important;
        }

        html[data-gof-active] [data-gof-post] {
            background: #fff !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            border-bottom: 1px solid #d8dfea !important;
            padding-bottom: 6px !important;
            margin-bottom: 6px !important;
            --primary-text: #333 !important;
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

        html[data-gof-active] [data-gof-post] a[href],
        html[data-gof-active] [data-gof-post] a[href] span,
        html[data-gof-active] [data-gof-post] a[href] strong,
        html[data-gof-active] [data-gof-post] [role="link"] {
            color: #3b5998 !important;
        }

        html[data-gof-active] [data-gof-post] a:hover {
            text-decoration: underline !important;
        }

        html[data-gof-active] [data-gof-post-author],
        html[data-gof-active] [data-gof-post-author] * {
            color: #3b5998 !important;
            font: bold 12px Tahoma, Arial, sans-serif !important;
        }

        html[data-gof-active] [data-gof-timestamp],
        html[data-gof-active] [data-gof-timestamp] * {
            color: #808080 !important;
            font: 11px Tahoma, Arial, sans-serif !important;
            text-decoration: none !important;
        }

        html[data-gof-active] [data-gof-post] img,
        html[data-gof-active] [data-gof-post] video,
        html[data-gof-active] [data-gof-media],
        html[data-gof-active] [data-gof-avatar] {
            border-radius: 0 !important;
        }

        html[data-gof-active] [data-gof-avatar] {
            overflow: hidden !important;
        }

        html[data-gof-active] [data-gof-avatar] image,
        html[data-gof-active] [data-gof-avatar] g {
            clip-path: none !important;
            mask: none !important;
        }

        html[data-gof-active] svg[data-gof-avatar] circle {
            visibility: hidden !important;
        }

        html[data-gof-active] [data-gof-actions] {
            background: #fff !important;
            border-top: 1px solid #eee !important;
            box-shadow: none !important;
        }

        html[data-gof-active] [data-gof-action] {
            position: relative !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            min-height: 24px !important;
            min-width: 0 !important;
            padding: 2px 4px !important;
            background: transparent !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            color: transparent !important;
            cursor: pointer !important;
        }

        html[data-gof-active] [data-gof-action] > * {
            opacity: 0 !important;
        }

        html[data-gof-active] [data-gof-action]::after {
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

        html[data-gof-active] [data-gof-action]:hover::after {
            text-decoration: underline;
        }

        html[data-gof-active] [data-gof-action]:focus-visible {
            outline: 1px solid #3b5998 !important;
        }

        html[data-gof-active] [data-gof-action="comment"]::before,
        html[data-gof-active] [data-gof-action="share"]::before {
            content: "·";
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            color: #808080;
            font-size: 11px;
            pointer-events: none;
        }

        html[data-gof-active] [data-gof-action="like"] {
            min-width: 34px !important;
        }

        html[data-gof-active] [data-gof-action="comment"] {
            min-width: 58px !important;
        }

        html[data-gof-active] [data-gof-action="share"] {
            min-width: 40px !important;
        }

        html[data-gof-active]
        [data-gof-action][data-gof-reacted]::after {
            font-weight: bold !important;
        }

        html[data-gof-active] [data-gof-comment] {
            background: #eceff5 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            padding: 5px !important;
        }

        html[data-gof-active] [data-gof-comment] * {
            font-family: Tahoma, Arial, sans-serif !important;
        }

        html[data-gof-active] [data-gof-comment] a[href],
        html[data-gof-active] [data-gof-comment] [role="button"] {
            color: #3b5998 !important;
        }

        html[data-gof-active] [data-gof-comment-input] {
            background: #fff !important;
            border: 1px solid #bdc7d8 !important;
            border-radius: 0 !important;
            color: #333 !important;
            font: 11px Tahoma, Arial, sans-serif !important;
            min-height: 22px !important;
            padding: 4px !important;
            box-sizing: border-box !important;
        }

        html[data-gof-modal] #gof-header,
        html[data-gof-modal] #gof-left,
        html[data-gof-modal] #gof-right {
            visibility: hidden !important;
            pointer-events: none !important;
        }

        html[data-gof-active] [data-gof-dialog],
        html[data-gof-active] [data-gof-popup] {
            color-scheme: light !important;
            background-color: #fff !important;
            color: #333 !important;
            border-radius: 0 !important;
            font-family: Tahoma, Arial, sans-serif !important;
            --card-background: #fff !important;
            --surface-background: #fff !important;
            --popover-background: #fff !important;
            --primary-text: #333 !important;
            --secondary-text: #666 !important;
            --primary-icon: #333 !important;
            --secondary-icon: #666 !important;
            --divider: #d8dfea !important;
            --input-background: #fff !important;
            --comment-background: #eceff5 !important;
            --secondary-button-background: #eceff5 !important;
        }

        html[data-gof-active]
        [data-gof-dialog] [contenteditable="true"] {
            background: #fff !important;
            color: #333 !important;
        }

        html[data-gof-active] [data-gof-popup="share"] {
            border: 1px solid #bdc7d8 !important;
            box-shadow: 0 2px 8px #00000033 !important;
            --hover-overlay: #eceff5 !important;
        }

        html[data-gof-active] [data-gof-popup="share"] span {
            color: #333 !important;
            font: 12px Tahoma, Arial, sans-serif !important;
        }

        html[data-gof-active] [data-gof-popup="share"] svg {
            color: #3b5998 !important;
        }

        /* CLASSIC PROFILE */

        html[data-gof-profile] [data-gof-profile-surface] {
            background-color: #fff !important;
            background-image: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
        }

        html[data-gof-profile]
        [data-gof-profile-surface]::before,
        html[data-gof-profile]
        [data-gof-profile-surface]::after {
            background-image: none !important;
        }

        html[data-gof-profile] [data-gof-cover-frame] {
            height: 260px !important;
            min-height: 260px !important;
            max-height: 260px !important;
            overflow: hidden !important;
            border-radius: 0 !important;
        }

        html[data-gof-profile] [data-gof-cover] {
            width: 100% !important;
            height: 260px !important;
            object-fit: cover !important;
            object-position: center 30% !important;
            border-radius: 0 !important;
        }

        html[data-gof-profile] [data-gof-decoration] {
            display: none !important;
        }

        #gof-profile-identity {
            max-width: 940px;
            margin: auto;
            padding: 12px 0 8px;
            background: #fff;
            display: grid;
            grid-template-columns: 180px minmax(0, 1fr);
            gap: 14px;
        }

        .gof-profile-picture {
            width: 180px;
            height: 180px;
            padding: 0;
            border: 0;
            background: #fff;
            cursor: pointer;
        }

        .gof-profile-picture img {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 0;
        }

        .gof-identity-details {
            display: flex;
            flex-direction: column;
            min-width: 0;
            gap: 8px;
        }

        .gof-identity-name-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
        }

        .gof-identity-name {
            margin: 0;
            color: #333;
            font: bold 21px Tahoma, Arial, sans-serif;
        }

        .gof-identity-friends {
            color: #666;
            font-size: 11px;
        }

        .gof-identity-bio {
            color: #333;
            font-size: 12px;
            white-space: pre-line;
        }

        .gof-identity-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
        }

        .gof-profile-action {
            padding: 4px 9px;
            border: 1px solid #999;
            border-radius: 0;
            background: #eceff5;
            color: #333;
            font: bold 11px Tahoma, Arial, sans-serif;
            cursor: pointer;
        }

        #gof-profile-tabs {
            display: flex;
            flex-wrap: wrap;
            gap: 3px;
            border-bottom: 1px solid #898f9c;
            margin-top: auto;
            padding-top: 8px;
        }

        .gof-profile-tab {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 65px;
            height: 27px;
            box-sizing: border-box;
            padding: 0 8px;
            border: 1px solid #898f9c;
            border-bottom: 0;
            border-radius: 0;
            background: #f2f2f2;
            color: #3b5998;
            text-decoration: none;
            font: bold 11px Tahoma, Arial, sans-serif;
            cursor: pointer;
        }

        .gof-profile-tab:hover,
        .gof-profile-tab[data-selected] {
            background: #d8dfea;
        }

        html[data-gof-profile] [data-gof-profile-section] {
            background: #fff !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            border: 1px solid #d8dfea !important;
        }

        html[data-gof-profile]
        [data-gof-profile-section] h2 {
            font: bold 12px Tahoma, Arial, sans-serif !important;
            color: #333 !important;
        }

        @media (max-width: 1049px) {
            #gof-left, #gof-right {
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

            #gof-profile-identity {
                grid-template-columns: 110px minmax(0, 1fr);
            }

            .gof-profile-picture {
                width: 110px;
                height: 110px;
            }
        }
    `;

    const style = document.createElement('style');
    style.id = 'gof-styles';
    style.textContent = css;
    document.head.append(style);

    const icons = {
        friends:
            'M7 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z ' +
            'M15 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z ' +
            'M1 17v-3c0-3 3-5 6-5s6 2 6 5v3z ' +
            'M14 17v-3c0-2-1-3-2-4 4-2 9 1 9 4v3z',
        messages: 'M2 3h18v13H9l-5 4v-4H2z',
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
        video: 'M2 4h13v14H2z M15 8l6-4v14l-6-4z',
        event:
            'M2 4h18v16H2z M5 1h2v5H5z ' +
            'M15 1h2v5h-2z M4 9v9h14V9z',
        status: 'M2 3h18v13H8l-5 4v-4H2z',
        link:
            'M8 3h9a4 4 0 0 1 0 8h-4V9h4a2 2 0 0 0 0-4H8z ' +
            'M14 19H5a4 4 0 0 1 0-8h4v2H5a2 2 0 0 0 0 4h9z ' +
            'M7 10h8v2H7z',
        poke: 'M2 9h11V4l8 7-8 7v-5H2z'
    };

    // DOM UTILITIES

    function make(tag, text = '', attrs = {}) {
        const el = document.createElement(tag);

        if (text) el.textContent = text;

        for (const [key, value] of Object.entries(attrs)) {
            el.setAttribute(key, value);
        }

        return el;
    }

    function icon(name) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        const path = document.createElementNS(ns, 'path');

        svg.setAttribute('viewBox', '0 0 22 22');
        svg.setAttribute('aria-hidden', 'true');
        path.setAttribute('d', icons[name] || icons.feed);
        path.setAttribute('fill-rule', 'evenodd');

        svg.append(path);
        return svg;
    }

    function link(text, href, className = '') {
        return make('a', text, { href, class: className });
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

    function removeOwned(id) {
        const el = document.getElementById(id);

        if (el) {
            owned.delete(el);
            el.remove();
        }
    }

    function isOwned(el) {
        return Boolean(el?.closest?.('[id^="gof-"]'));
    }

    function rect(el) {
        return el.getBoundingClientRect();
    }

    function text(el) {
        return (el?.textContent || '').replace(/\s+/g, ' ').trim();
    }

    function label(el) {
        return (el?.getAttribute('aria-label') || '').trim();
    }

    function buttonLabel(el) {
        return [
            label(el),
            el.getAttribute('title'),
            text(el)
        ].filter(Boolean).join(' ').trim();
    }

    function visible(el) {
        if (!el?.isConnected) return false;

        const r = rect(el);
        const s = getComputedStyle(el);

        return r.width > 0 &&
            r.height > 0 &&
            s.display !== 'none' &&
            s.visibility !== 'hidden';
    }

    function imageSource(el) {
        if (!el) return '';

        return el.currentSrc ||
            el.src ||
            el.getAttribute('href') ||
            el.getAttribute('xlink:href') ||
            '';
    }

    function getImage(el) {
        return imageSource(el?.querySelector('img,svg image'));
    }

    function nativeElements(scope, selector) {
        return [...scope.querySelectorAll(selector)]
            .filter(el => !isOwned(el));
    }

    function clearAll() {
        for (const el of owned) el.remove();

        owned.clear();

        const elements = [
            root,
            ...document.querySelectorAll('*')
        ];

        for (const el of elements) {
            for (const attr of [...el.attributes]) {
                if (attr.name.startsWith('data-gof-')) {
                    el.removeAttribute(attr.name);
                }
            }
        }
    }

    function isHomepage() {
        return ['/', '/home.php'].includes(location.pathname);
    }

    // CLASSIC NAVIGATION

    function notificationLink(title, href, name) {
        const el = make('a', '', {
            href,
            class: 'gof-notification',
            title,
            'aria-label': title
        });

        el.append(icon(name));
        return el;
    }

    function createHeader() {
        if (document.getElementById('gof-header')) return;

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
            make('span', '', { class: 'gof-spacer' }),
            link('Home', '/'),
            link('Profile', '/me/', 'gof-secondary-link'),
            link('Account', '/settings/', 'gof-secondary-link')
        );

        bar.append(inner);
        mount(bar);
    }

    function hideNativeNavigation(main) {
        const navs = nativeElements(
            document,
            '[role="banner"],nav[aria-label="Facebook"],' +
            '[role="navigation"][aria-label^="Account" i]'
        );

        for (const nav of navs) {
            if (nav.contains(main)) continue;

            mark(nav, 'data-gof-banner');

            let parent = nav.parentElement;

            for (let i = 0; parent && i < 5; i++) {
                if (parent.contains(main)) break;

                const r = rect(parent);

                if (
                    r.width >= innerWidth * 0.9 &&
                    r.height >= 30 &&
                    r.height <= 100
                ) {
                    mark(parent, 'data-gof-banner');
                }

                parent = parent.parentElement;
            }
        }
    }

    // PERSONAL SIDEBAR PROFILE

    function detectProfile() {
        const sidebar = document.querySelector(
            '[role="navigation"][aria-label^="Shortcut" i]'
        );

        const composer = document.querySelector(
            '[role="region"][aria-label^="Create" i]'
        );

        const firstName = text(composer).match(
            /what.s on your mind,\s*([^?]+)\?/i
        )?.[1]?.trim() || '';

        let name = '';
        let photo = '';

        if (sidebar) {
            const candidate = [...sidebar.querySelectorAll('a[href]')]
                .find(el =>
                    firstName &&
                    text(el).toLowerCase().startsWith(
                        firstName.toLowerCase()
                    ) &&
                    text(el).length < 80 &&
                    getImage(el)
                );

            if (candidate) {
                name = text(candidate);
                photo = getImage(candidate);
            }
        }

        return {
            name: name || profile.name || firstName || 'My Profile',
            photo: photo || profile.photo || getImage(composer)
        };
    }

    function updateProfile() {
        const container = document.getElementById('gof-profile');
        if (!container) return;

        profile = detectProfile();

        const signature = JSON.stringify(profile);

        if (container.dataset.profile === signature) return;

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

    // CLASSIC SIDEBARS AND POKES

    function section(parent, title, entries) {
        parent.append(
            make('div', title, { class: 'gof-heading' })
        );

        for (const [name, url, symbol] of entries) {
            const item = link('', url, 'gof-sidebar-link');

            const image = make('span', '', {
                class: 'gof-sidebar-icon'
            });

            image.append(icon(symbol));
            item.append(image, make('span', name));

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

    // SHARED CLASSIC PUBLISHER

    function findComposerButton(composer, type) {
        const list = nativeElements(composer, buttons)
            .filter(el =>
                !el.hasAttribute('disabled') &&
                el.getAttribute('aria-disabled') !== 'true'
            );

        const status = list.find(el =>
            /what.s on your mind|create a post|write something/i
                .test(buttonLabel(el))
        );

        if (type === 'photo') {
            return list.find(el =>
                /photo|image/i.test(buttonLabel(el))
            ) || status;
        }

        if (type === 'video') {
            return list.find(el =>
                /video/i.test(buttonLabel(el))
            ) || status;
        }

        return status;
    }

    function findComposer(main, header = null) {
        const marked = main.querySelector('[data-gof-composer]');

        if (marked) return marked;

        const region = nativeElements(
            main,
            '[role="region"][aria-label^="Create" i]'
        ).find(el =>
            !header?.contains(el) &&
            findComposerButton(el, 'status')
        );

        if (region) return region;

        const status = nativeElements(main, buttons).find(el =>
            !header?.contains(el) &&
            !el.closest(dialogs) &&
            /^what.s on your mind|^write something/i.test(
                buttonLabel(el)
            )
        );

        if (!status) return null;

        let el = status.parentElement;

        for (let i = 0; el && el !== main && i < 12; i++) {
            const r = rect(el);
            const t = text(el);

            if (
                r.width >= 250 &&
                r.height <= 250 &&
                /photo|video/i.test(t) &&
                /live video|feeling|activity/i.test(t)
            ) {
                return el;
            }

            el = el.parentElement;
        }

        return null;
    }

    function createPublisher(composer, home) {
        if (!composer?.parentElement) return;

        if (composer.hasAttribute('data-gof-composer-fallback')) {
            return;
        }

        if (!findComposerButton(composer, 'status')) return;

        const existing = document.getElementById('gof-publisher');

        if (existing?.nextElementSibling === composer) {
            mark(composer, 'data-gof-composer');
            return;
        }

        removeOwned('gof-publisher');
        removeOwned('gof-feed-heading');

        function openComposer(type) {
            const native = findComposerButton(composer, type);

            if (native?.isConnected) {
                native.click();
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

        const container = make('div', '', {
            id: 'gof-publisher'
        });

        const tabs = make('div', '', {
            class: 'gof-publisher-tabs'
        });

        tabs.append(
            make('span', 'Share:', {
                class: 'gof-publisher-label'
            })
        );

        for (const [name, type] of [
            ['Status', 'status'],
            ['Photo', 'photo'],
            ['Link', 'link'],
            ['Video', 'video']
        ]) {
            const button = make('button', '', {
                type: 'button',
                class: 'gof-publisher-tab'
            });

            button.append(icon(type), make('span', name));

            button.addEventListener('click', () => {
                openComposer(type);
            });

            tabs.append(button);
        }

        const status = make(
            'button',
            "What's on your mind?",
            {
                type: 'button',
                class: 'gof-status-field'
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

        if (home) {
            const heading = make('div', '', {
                id: 'gof-feed-heading'
            });

            heading.append(
                make('strong', 'News Feed'),
                link('Most Recent', '/?sk=h_chr')
            );

            mount(heading, composer.parentElement, composer);
        }

        mount(container, composer.parentElement, composer);
        mark(composer, 'data-gof-composer');
    }

    // NATIVE POST ACTIONS

    function isReactionButton(el) {
        const t = label(el);

        return (
            /^React with (Like|Love|Care|Haha|Wow|Sad|Angry)\b/i.test(t) ||
            /^Remove (your )?(Like|Love|Care|Haha|Wow|Sad|Angry|reaction)\b/i.test(t) ||
            /^Unlike\b/i.test(t) ||
            (
                el.getAttribute('data-gof-action') === 'like' &&
                /^(Like|Love|Care|Haha|Wow|Sad|Angry)$/i.test(t)
            )
        );
    }

    function findLikeButton(scope) {
        return nativeElements(scope, buttons).find(el =>
            isReactionButton(el) && visible(el)
        );
    }

    function authorName(comment) {
        return label(comment).match(
            /^Comment on\s+(.+?)\s*['’]s\s+post/i
        )?.[1]?.trim() || '';
    }

    function findActionRow(comment, scope) {
        let el = comment.parentElement;

        for (let i = 0; el && i < 24; i++) {
            if (!scope.contains(el)) break;

            const count = el.querySelectorAll(comments).length;

            if (count > 1) break;

            const like = findLikeButton(el);

            const share = nativeElements(el, shares)
                .filter(visible);

            const r = rect(el);

            if (
                count === 1 &&
                share.length <= 1 &&
                like &&
                r.width >= 70 &&
                (
                    r.height <= 120 ||
                    el.hasAttribute('data-gof-actions')
                )
            ) {
                return {
                    row: el,
                    like,
                    comment,
                    share: share[0] || null
                };
            }

            if (el === scope) break;
            el = el.parentElement;
        }

        return null;
    }

    function findPost(actions, scope) {
        const name = authorName(actions.comment);
        let el = actions.row.parentElement;
        let fallback = null;

        for (let i = 0; el && i < 26; i++) {
            if (!scope.contains(el)) break;

            const count = el.querySelectorAll(comments).length;

            if (count > 1) break;

            if (el.querySelector(
                '[role="region"][aria-label^="Create" i],' +
                '[data-gof-composer]'
            )) break;

            const r = rect(el);
            const links = nativeElements(el, 'a[href],[role="link"]');

            const hasAuthor = name && links.some(a =>
                text(a).toLowerCase() === name.toLowerCase()
            );

            const media = el.querySelector('img,video,svg image');

            const hasContent =
                links.length >= 2 ||
                media ||
                text(el).length >= 40;

            if (
                count === 1 &&
                r.width >= 200 &&
                r.height >= 90 &&
                hasContent &&
                el !== scope
            ) {
                fallback ||= el;

                if (hasAuthor) return el;

                if (
                    media &&
                    el.querySelector('h2,h3,h4,[role="heading"]')
                ) {
                    return el;
                }
            }

            if (el === scope) break;
            el = el.parentElement;
        }

        return fallback;
    }

    function setAction(el, type, value) {
        if (!el) return;

        mark(el, 'data-gof-action', type);
        mark(el, 'data-gof-action-text', value);
    }

    function styleActions(actions) {
        mark(actions.row, 'data-gof-actions');

        const t = label(actions.like);

        const removed = t.match(
            /^Remove (?:your )?(Like|Love|Care|Haha|Wow|Sad|Angry)\b/i
        );

        const reacted = Boolean(
            removed ||
            /^Unlike\b/i.test(t) ||
            /^Remove (your )?reaction\b/i.test(t) ||
            actions.like.getAttribute('aria-pressed') === 'true'
        );

        const reactionText = removed &&
            removed[1].toLowerCase() !== 'like'
                ? removed[1]
                : reacted ? 'Unlike' : 'Like';

        setAction(actions.like, 'like', reactionText);

        actions.like.toggleAttribute(
            'data-gof-reacted',
            reacted
        );

        setAction(actions.comment, 'comment', 'Comment');
        setAction(actions.share, 'share', 'Share');
    }

    function isTimestamp(t) {
        return (
            /^\d+\s*(s|m|h|d|w)$/i.test(t) ||
            /^\d+\s*(seconds?|minutes?|hours?|days?|weeks?)(\s+ago)?$/i.test(t) ||
            /^(yesterday|just now|today)$/i.test(t) ||
            /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d+/i.test(t) ||
            /^(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d+/i.test(t)
        );
    }

    function styleAuthors(post, actions) {
        const name = authorName(actions.comment);

        for (const el of nativeElements(post, 'a[href],[role="link"]')) {
            const t = text(el);

            if (!t || t.length > 120) continue;

            if (isTimestamp(t)) {
                el.removeAttribute('data-gof-post-author');
                mark(el, 'data-gof-timestamp');
            } else if (
                name &&
                t.toLowerCase() === name.toLowerCase()
            ) {
                el.removeAttribute('data-gof-timestamp');
                mark(el, 'data-gof-post-author');
            }
        }

        for (const heading of post.querySelectorAll(
            'h2,h3,h4,[role="heading"]'
        )) {
            const author = heading.querySelector(
                'a[href],[role="link"]'
            );

            if (
                author &&
                !author.hasAttribute('data-gof-timestamp')
            ) {
                mark(author, 'data-gof-post-author');
            }
        }

        for (const span of post.querySelectorAll('span')) {
            if (span.children.length) continue;

            const t = text(span);

            if (t && t.length <= 60 && isTimestamp(t)) {
                const a = span.closest('a[href],[role="link"]');

                mark(
                    a && post.contains(a) ? a : span,
                    'data-gof-timestamp'
                );
            }
        }
    }

    function styleMedia(post) {
        for (const el of post.querySelectorAll(
            'svg:has(image),img'
        )) {
            const r = rect(el);

            if (
                r.width >= 20 &&
                r.width <= 65 &&
                Math.abs(r.width - r.height) <= 5
            ) {
                mark(el, 'data-gof-avatar');
            }
        }

        for (const el of post.querySelectorAll('img,video')) {
            const r = rect(el);

            if (r.width < 100 || r.height < 80) continue;

            mark(el, 'data-gof-media');

            const parent = el.parentElement;

            if (!parent || parent === post) continue;

            const p = rect(parent);

            if (
                Math.abs(p.width - r.width) <= 4 &&
                Math.abs(p.height - r.height) <= 4
            ) {
                mark(parent, 'data-gof-media');
            }
        }
    }

    function styleComments(scope) {
        const list = scope.querySelectorAll(
            '[role="article"][aria-label^="Comment" i],' +
            '[role="group"][aria-label^="Comment by" i]'
        );

        for (const comment of list) {
            if (!text(comment)) continue;

            mark(comment, 'data-gof-comment');
            styleMedia(comment);
        }

        for (const input of scope.querySelectorAll(
            '[contenteditable="true"]'
        )) {
            const t = [
                label(input),
                input.getAttribute('aria-placeholder'),
                input.getAttribute('data-placeholder')
            ].filter(Boolean).join(' ');

            if (/comment|reply/i.test(t)) {
                mark(input, 'data-gof-comment-input');
            }
        }
    }

    function stylePosts(scope) {
        if (!scope?.isConnected) return;

        const seen = new Set();

        for (const comment of nativeElements(scope, comments)) {
            if (!visible(comment)) continue;

            const dialog = comment.closest(dialogs);

            if (dialog && !dialog.contains(scope)) continue;

            const actions = findActionRow(comment, scope);
            if (!actions) continue;

            const post = findPost(actions, scope);

            if (!post || seen.has(post)) continue;

            seen.add(post);

            mark(post, 'data-gof-post');
            styleActions(actions);
            styleAuthors(post, actions);
            styleMedia(post);
            styleComments(post);
        }

        for (const el of scope.querySelectorAll('[data-gof-action]')) {
            const type = el.getAttribute('data-gof-action');

            const valid =
                (type === 'like' && isReactionButton(el)) ||
                (type === 'comment' && /^Comment on /i.test(label(el))) ||
                (type === 'share' && /^Share /i.test(label(el)));

            if (!valid) {
                el.removeAttribute('data-gof-action');
                el.removeAttribute('data-gof-action-text');
                el.removeAttribute('data-gof-reacted');
            }
        }

        styleComments(scope);
    }

    // DIALOGS AND POPUPS

    function updateDialogs() {
        let modal = false;

        for (const dialog of nativeElements(document, dialogs)) {
            if (!visible(dialog)) continue;

            const t = text(dialog);

            const sharePopup =
                /share to|send in messenger|copy link|share now/i.test(t) &&
                dialog.getAttribute('aria-modal') !== 'true';

            if (sharePopup) {
                mark(dialog, 'data-gof-popup', 'share');
                continue;
            }

            mark(dialog, 'data-gof-dialog');

            if (dialog.getAttribute('aria-modal') === 'true') {
                modal = true;
            }

            stylePosts(dialog);
        }

        root.toggleAttribute('data-gof-modal', modal);
    }

    // CLASSIC PROFILE DETECTION

    function findProfileTabs(main) {
        return nativeElements(main, '[role="tablist"]').find(el => {
            const t = text(el);

            return (
                /about/i.test(t) &&
                /friends/i.test(t) &&
                /photos/i.test(t)
            );
        });
    }

    function findProfileHeader(main, tabs) {
        let el = tabs.parentElement;

        for (let i = 0; el && el !== main && i < 18; i++) {
            const cover = nativeElements(el, 'img').find(img => {
                if (img.hasAttribute('data-gof-cover')) return true;

                const r = rect(img);

                return (
                    r.width >= 450 &&
                    r.height >= 100 &&
                    r.width / r.height >= 1.5
                );
            });

            if (cover) return el;

            el = el.parentElement;
        }

        return null;
    }

    function findCover(header) {
        const marked = header.querySelector('[data-gof-cover]');

        if (marked) return marked;

        return nativeElements(header, 'img')
            .filter(img => {
                const r = rect(img);

                return (
                    r.width >= 450 &&
                    r.height >= 100 &&
                    r.width / r.height >= 1.5
                );
            })
            .sort((a, b) => rect(a).width - rect(b).width)[0];
    }

    function styleProfileBackground(header, main, cover) {
        let el = header;

        while (el && el !== main) {
            mark(el, 'data-gof-profile-surface');
            el = el.parentElement;
        }

        for (const div of nativeElements(header, 'div')) {
            if (
                div.closest(dialogs) ||
                div.closest(buttons) ||
                div === cover ||
                div.contains(cover)
            ) continue;

            const r = rect(div);

            if (r.width < 300 || r.height < 25) continue;

            const s = getComputedStyle(div);

            const rgb = s.backgroundColor.match(
                /rgba?\((\d+),\s*(\d+),\s*(\d+)/
            );

            const dark = rgb &&
                Number(rgb[1]) < 100 &&
                Number(rgb[2]) < 100 &&
                Number(rgb[3]) < 100 &&
                s.backgroundColor !== 'rgba(0, 0, 0, 0)';

            if (dark || /gradient\(/i.test(s.backgroundImage)) {
                mark(div, 'data-gof-profile-surface');
            }
        }
    }

    function styleCover(header, cover, tabs) {
        if (!cover) return;

        const r = rect(cover);
        let frame = cover.parentElement;
        let parent = frame;

        for (let i = 0; parent && i < 8; i++) {
            if (
                parent === header ||
                parent.contains(tabs) ||
                parent.matches('svg:has(image)')
            ) break;

            const p = rect(parent);

            if (
                Math.abs(p.width - r.width) <= 35 &&
                p.height >= 150 &&
                p.height <= 500
            ) {
                frame = parent;
            }

            parent = parent.parentElement;
        }

        mark(cover, 'data-gof-cover');
        mark(frame, 'data-gof-cover-frame');

        for (const img of nativeElements(header, 'img')) {
            if (img === cover) continue;

            const p = rect(img);

            if (
                p.width >= r.width * 1.2 &&
                p.width >= innerWidth * 0.9
            ) {
                mark(img, 'data-gof-decoration');
            }
        }
    }

    function commonAncestor(a, b, limit) {
        let el = a;

        while (el && el !== limit) {
            if (el.contains(b)) return el;
            el = el.parentElement;
        }

        return null;
    }

    function findIdentity(header, tabs, cover) {
        const source = header.querySelector(
            '[data-gof-native-identity]'
        ) || header;

        const avatars = nativeElements(source, 'svg image,img');

        const avatar = avatars.find(el => {
            if (el.hasAttribute('data-gof-profile-avatar')) return true;

            const r = rect(el);

            return (
                el !== cover &&
                r.width >= 100 &&
                r.width <= 250 &&
                Math.abs(r.width - r.height) <= 15
            );
        });

        if (!avatar) return null;

        const photo = imageSource(avatar);
        if (!photo) return null;

        const headings = nativeElements(
            source,
            'h1,h2,[role="heading"]'
        ).filter(el =>
            !tabs.contains(el) &&
            text(el) &&
            text(el).length <= 120
        );

        let nameEl = headings.find(el => el.tagName === 'H1') ||
            headings[0];

        if (!nameEl) {
            nameEl = nativeElements(source, 'span').find(el =>
                !el.children.length &&
                text(el) &&
                text(el).length <= 120 &&
                parseFloat(getComputedStyle(el).fontSize) >= 24
            );
        }

        if (!nameEl) return null;

        let identity = source !== header
            ? source
            : commonAncestor(avatar, nameEl, header);

        if (
            !identity ||
            identity === header ||
            identity.contains(tabs) ||
            identity.contains(cover)
        ) {
            return null;
        }

        let parent = identity.parentElement;

        for (let i = 0; parent && i < 4; i++) {
            if (
                parent === header ||
                parent.contains(tabs) ||
                parent.contains(cover)
            ) break;

            if (
                /edit profile|add to story|add friend|message/i.test(
                    text(parent)
                )
            ) {
                identity = parent;
            }

            parent = parent.parentElement;
        }

        mark(avatar, 'data-gof-profile-avatar');

        const name = text(nameEl);

        const friendCount = nativeElements(identity, 'a,span')
            .map(text)
            .find(t => /^[\d,.]+\s+friends?$/i.test(t)) || '';

        const bio = nativeElements(identity, '[dir="auto"]')
            .map(text)
            .find(t =>
                t &&
                t !== name &&
                t !== friendCount &&
                t.length <= 300 &&
                !/edit profile|add to story|share a thought|friends|message/i.test(t)
            ) || '';

        const avatarControl = avatar.closest(
            'button,[role="button"],a[href]'
        );

        const nativeButtons = nativeElements(identity, buttons);

        return {
            identity,
            avatarControl,
            photo,
            name,
            friendCount,
            bio,
            nativeButtons
        };
    }

    // CLASSIC PROFILE TABS

    function getNativeTabs(tabs) {
        const list = nativeElements(
            tabs,
            '[role="tab"],a[href],[role="button"]'
        );

        const definitions = [
            ['Wall', /^(posts|all|wall)$/i],
            ['Info', /^about$/i],
            ['Photos', /^photos$/i],
            ['Friends', /^friends$/i],
            ['More', /^more$/i]
        ];

        return definitions.map(([name, pattern]) => ({
            name,
            native: list.find(el =>
                pattern.test(text(el)) ||
                pattern.test(label(el))
            )
        })).filter(item => item.native);
    }

    function updateActiveTabs(tabs) {
        const list = getNativeTabs(tabs);

        for (const item of list) {
            const custom = document.querySelector(
                '#gof-profile-tabs [data-tab="' + item.name + '"]'
            );

            if (!custom) continue;

            const selected =
                item.native.getAttribute('aria-selected') === 'true' ||
                item.native.getAttribute('aria-current') === 'page';

            custom.toggleAttribute('data-selected', selected);
        }
    }

    function buildTabs(tabs) {
        const nav = make('nav', '', {
            id: 'gof-profile-tabs',
            'aria-label': 'Classic profile navigation'
        });

        for (const item of getNativeTabs(tabs)) {
            const href = item.native.getAttribute('href');

            const tab = make(
                href ? 'a' : 'button',
                item.name,
                href
                    ? { href, class: 'gof-profile-tab' }
                    : {
                        type: 'button',
                        class: 'gof-profile-tab'
                    }
            );

            tab.dataset.tab = item.name;

            tab.addEventListener('click', event => {
                if (
                    href &&
                    (event.ctrlKey || event.metaKey || event.shiftKey)
                ) return;

                const current = getNativeTabs(tabs)
                    .find(entry => entry.name === item.name);

                if (current?.native.isConnected) {
                    event.preventDefault();
                    current.native.click();
                }
            });

            nav.append(tab);
        }

        return nav;
    }

    function createIdentity(data, tabs) {
        const existing = document.getElementById(
            'gof-profile-identity'
        );

        const signature = JSON.stringify([
            data.name,
            data.photo,
            data.friendCount,
            data.bio,
            data.nativeButtons.map(buttonLabel)
        ]);

        if (
            existing?.dataset.signature === signature &&
            existing.nextElementSibling === data.identity
        ) {
            mark(data.identity, 'data-gof-native-control');
            mark(tabs, 'data-gof-native-control');
            updateActiveTabs(tabs);
            return;
        }

        removeOwned('gof-profile-identity');
        removeOwned('gof-profile-tabs');

        const identity = make('section', '', {
            id: 'gof-profile-identity'
        });

        identity.dataset.signature = signature;

        const picture = make('button', '', {
            type: 'button',
            class: 'gof-profile-picture',
            'aria-label': 'View profile picture'
        });

        picture.append(
            make('img', '', {
                src: data.photo,
                alt: data.name
            })
        );

        picture.addEventListener('click', () => {
            if (data.avatarControl?.isConnected) {
                data.avatarControl.click();
            }
        });

        const details = make('div', '', {
            class: 'gof-identity-details'
        });

        const nameRow = make('div', '', {
            class: 'gof-identity-name-row'
        });

        nameRow.append(
            make('h1', data.name, {
                class: 'gof-identity-name'
            })
        );

        const actions = make('div', '', {
            class: 'gof-identity-actions'
        });

        const allowed = [
            'Edit Profile',
            'Add Friend',
            'Friends',
            'Message',
            'Follow',
            'Following'
        ];

        for (const title of allowed) {
            const native = data.nativeButtons.find(el =>
                label(el).toLowerCase() === title.toLowerCase() ||
                text(el).toLowerCase() === title.toLowerCase()
            );

            if (!native) continue;

            const button = make('button', title, {
                type: 'button',
                class: 'gof-profile-action'
            });

            button.addEventListener('click', () => {
                if (native.isConnected) native.click();
            });

            actions.append(button);
        }

        nameRow.append(actions);
        details.append(nameRow);

        if (data.friendCount) {
            details.append(
                make('div', data.friendCount, {
                    class: 'gof-identity-friends'
                })
            );
        }

        if (data.bio) {
            details.append(
                make('div', data.bio, {
                    class: 'gof-identity-bio'
                })
            );
        }

        details.append(buildTabs(tabs));
        identity.append(picture, details);

        mount(
            identity,
            data.identity.parentElement,
            data.identity
        );

        mark(data.identity, 'data-gof-native-identity');
        mark(data.identity, 'data-gof-native-control');
        mark(tabs, 'data-gof-native-control');

        updateActiveTabs(tabs);
    }

    function fallbackTabs(tabs) {
        if (document.getElementById('gof-profile-tabs')) {
            updateActiveTabs(tabs);
            return;
        }

        mount(buildTabs(tabs), tabs.parentElement, tabs);
        mark(tabs, 'data-gof-native-control');
        updateActiveTabs(tabs);
    }

    function styleProfileSections(main, header) {
        const headings = nativeElements(
            main,
            'h2,h3,[role="heading"]'
        );

        for (const heading of headings) {
            if (header?.contains(heading)) continue;

            if (
                !/^(intro|personal details|contact info|highlights|friends|photos|posts)$/i.test(
                    text(heading)
                )
            ) continue;

            let el = heading.parentElement;

            for (let i = 0; el && el !== main && i < 7; i++) {
                const r = rect(el);

                if (
                    r.width >= 150 &&
                    r.width <= 500 &&
                    r.height >= 40 &&
                    el.querySelectorAll('h2').length <= 2
                ) {
                    mark(el, 'data-gof-profile-section');
                    break;
                }

                el = el.parentElement;
            }
        }
    }

    function hideProfileDecorations(header, main) {
        if (header) {
            for (const el of nativeElements(header, buttons)) {
                const t = buttonLabel(el);

                if (
                    /^add to story\b/i.test(t) ||
                    /^share a thought/i.test(t)
                ) {
                    mark(el, 'data-gof-decoration');
                }
            }
        }

        for (const el of nativeElements(main, buttons)) {
            if (
                !/create.*post|new post|write.*post/i.test(
                    buttonLabel(el)
                )
            ) continue;

            const r = rect(el);

            if (
                r.width < 30 ||
                r.width > 80 ||
                r.height < 30 ||
                r.height > 80 ||
                innerWidth - r.right > 100 ||
                innerHeight - r.bottom > 100
            ) continue;

            let parent = el;

            for (let i = 0; parent && i < 6; i++) {
                if (getComputedStyle(parent).position === 'fixed') {
                    mark(el, 'data-gof-decoration');
                    break;
                }

                parent = parent.parentElement;
            }
        }
    }

    // PROFILE ENGINE

    function applyProfile(main, tabs) {
        mark(root, 'data-gof-profile');

        createHeader();
        hideNativeNavigation(main);

        const header = findProfileHeader(main, tabs);

        if (!header) {
            fallbackTabs(tabs);
            return;
        }

        const cover = findCover(header);
        const identity = findIdentity(header, tabs, cover);

        styleProfileBackground(header, main, cover);
        styleCover(header, cover, tabs);

        if (identity) {
            createIdentity(identity, tabs);
        } else {
            fallbackTabs(tabs);
        }

        const composer = findComposer(main, header);

        if (composer) {
            createPublisher(composer, false);
        }

        styleProfileSections(main, header);
        hideProfileDecorations(header, main);
        updateActiveTabs(tabs);
    }

    // NEWS FEED ENGINE

    function applyHomepage(main) {
        mark(root, 'data-gof-home');

        createHeader();
        hideNativeNavigation(main);
        createSidebars();

        const rails = nativeElements(
            document,
            '[role="navigation"][aria-label^="Shortcut" i],' +
            '[role="complementary"]'
        );

        for (const rail of rails) {
            if (
                !rail.contains(main) &&
                !main.contains(rail) &&
                !rail.closest(dialogs)
            ) {
                mark(rail, 'data-gof-native-rail');
            }
        }

        const feed = main.querySelector('[role="feed"]');

        if (feed) {
            mark(feed, 'data-gof-feed');
        }

        const composer = findComposer(main);

        if (composer) {
            createPublisher(composer, true);
        }
    }

    // MAIN ENGINE

    let previousMain = null;
    let previousMode = '';

    function apply() {
        if (!enabled) return;

        const main = document.querySelector('[role="main"]');

        if (!main) return;

        const home = isHomepage();
        const tabs = home ? null : findProfileTabs(main);

        const mode = home
            ? 'home'
            : tabs ? 'profile' : 'other';

        if (
            previousMain &&
            (
                previousMain !== main ||
                previousMode !== mode
            )
        ) {
            clearAll();
        }

        previousMain = main;
        previousMode = mode;

        mark(root, 'data-gof-active');

        if (home) {
            applyHomepage(main);
        } else if (tabs) {
            applyProfile(main, tabs);
        }

        stylePosts(main);
        updateDialogs();
    }

    function schedule(delay = 200) {
        clearTimeout(timer);

        if (!enabled) return;

        timer = setTimeout(() => {
            try {
                apply();
            } catch (error) {
                console.warn('[Good Old Facebook]', error);
            }
        }, delay);
    }

    // FACEBOOK SPA NAVIGATION

    function checkURL() {
        if (location.href === lastURL) return;

        lastURL = location.href;

        clearAll();

        previousMain = null;
        previousMode = '';

        schedule(50);
    }

    const observer = new MutationObserver(records => {
        if (!enabled) return;

        const relevant = records.some(record => {
            const target = record.target.nodeType === 1
                ? record.target
                : record.target.parentElement;

            if (!target || isOwned(target)) return false;

            if (record.type === 'childList') {
                const changed = [
                    ...record.addedNodes,
                    ...record.removedNodes
                ];

                if (
                    changed.length &&
                    changed.every(node =>
                        node.nodeType === 1 &&
                        isOwned(node)
                    )
                ) {
                    return false;
                }
            }

            return true;
        });

        if (relevant) schedule();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
            'aria-label',
            'aria-selected',
            'aria-current',
            'aria-pressed',
            'aria-modal',
            'role'
        ]
    });

    setInterval(checkURL, 350);

    setInterval(() => {
        if (enabled && !document.hidden) {
            schedule(50);
        }
    }, 1500);

    window.addEventListener('popstate', checkURL);

    window.addEventListener('resize', () => {
        schedule();
    });

    // CLASSIC / MODERN VIEW TOGGLE

    document.addEventListener('keydown', event => {
        if (
            event.altKey &&
            event.shiftKey &&
            event.code === 'KeyF'
        ) {
            event.preventDefault();

            enabled = !enabled;

            if (enabled) {
                previousMain = null;
                previousMode = '';
                schedule(0);
            } else {
                clearTimeout(timer);
                clearAll();
            }
        }
    });

    schedule(0);

    console.info(
        '[Good Old Facebook] v0.5.0-alpha.3 loaded'
    );
})();

// Alpha 3.1 - News Feed layout correction
(() => {
    'use strict';

    const style = document.createElement('style');

    style.textContent = `
        html[data-gof-home] [role="main"] {
            width: 100% !important;
            max-width: 540px !important;
            min-width: 0 !important;
            margin-left: auto !important;
            margin-right: auto !important;
            box-sizing: border-box !important;
        }

        html[data-gof-home] [role="feed"],
        html[data-gof-home] [data-gof-feed],
        html[data-gof-home] #gof-publisher,
        html[data-gof-home] #gof-feed-heading {
            width: 100% !important;
            max-width: 540px !important;
            min-width: 0 !important;
            margin-left: auto !important;
            margin-right: auto !important;
            box-sizing: border-box !important;
        }
    `;

    document.head.appendChild(style);
})();
