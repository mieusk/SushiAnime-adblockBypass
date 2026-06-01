// ==UserScript==
// @name         SushiAnimes anti-anti-adblock :)
// @namespace    local.sushianimes
// @version      1.0
// @description  Anti-Anti-Adblock, remove o modal antiAdBlock
// @match        https://sushianimes.com.br/*
// @run-at       document-start
// @grant        GM_addStyle
// ==/UserScript==

(function () {
    'use strict';

    const DETECTOR_SCRIPT = /\/oksua-v3\.js(?:[?#]|$)/i;
    const MODAL_SELECTOR = '#antiAdBlock';


    GM_addStyle(`
        #antiAdBlock,
        .anti-adblock,
        .antiadblock,
        [id*="antiAdBlock"],
        [class*="antiAdBlock"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
        }

        html, body {
            overflow: auto !important;
        }
    `);

    function unlockPage() {
        document.documentElement.style.setProperty('overflow', 'auto', 'important');

        if (document.body) {
            document.body.style.setProperty('overflow', 'auto', 'important');
        }

        const modal = document.querySelector(MODAL_SELECTOR);

        if (modal) {
            modal.classList.add('hidden', 'antiadblock-hidden');
            modal.style.setProperty('display', 'none', 'important');
            modal.style.setProperty('visibility', 'hidden', 'important');
            modal.style.setProperty('pointer-events', 'none', 'important');
            modal.remove();
        }
    }


    document.addEventListener('beforescriptexecute', function (event) {
        const script = event.target;

        if (script && script.src && DETECTOR_SCRIPT.test(script.src)) {
            event.preventDefault();
            event.stopPropagation();
            script.remove();
            console.log('[Tampermonkey] oksua-v3.js bloqueado antes da execução.');
        }
    }, true);


    function removeDetectorScripts(root) {
        if (!root || !root.querySelectorAll) return;

        root.querySelectorAll('script[src]').forEach(function (script) {
            if (DETECTOR_SCRIPT.test(script.src)) {
                script.remove();
                console.log('[Tampermonkey] tag do oksua-v3.js removida.');
            }
        });
    }

    const originalSetTimeout = window.setTimeout.bind(window);
    const originalSetInterval = window.setInterval.bind(window);
    const originalAddEventListener = EventTarget.prototype.addEventListener;

    function functionText(callback) {
        if (typeof callback !== 'function') return '';

        try {
            return `${callback.name}\n${Function.prototype.toString.call(callback)}`;
        } catch (_) {
            return callback.name || '';
        }
    }

    window.setTimeout = function (callback, delay, ...args) {
        const text = functionText(callback);

        if (
            /runFullCheck|runDomCheck|runExternalCheck|runLazyExternalCheck/.test(text)
        ) {
            console.log('[Tampermonkey] timeout anti-adblock bloqueado.');
            return 0;
        }

        return originalSetTimeout(callback, delay, ...args);
    };

    window.setInterval = function (callback, delay, ...args) {
        const text = functionText(callback);

        if (
            /runFullCheck|runDomCheck|runExternalCheck|runLazyExternalCheck/.test(text)
        ) {
            console.log('[Tampermonkey] interval anti-adblock bloqueado.');
            return 0;
        }

        return originalSetInterval(callback, delay, ...args);
    };

    EventTarget.prototype.addEventListener = function (type, listener, options) {
        const text = functionText(listener);

        if (
            this === window &&
            type === 'scroll' &&
            /runLazyExternalCheck/.test(text)
        ) {
            console.log('[Tampermonkey] listener lazy anti-adblock bloqueado.');
            return;
        }

        return originalAddEventListener.call(this, type, listener, options);
    };


    document.addEventListener('fusionAdReportReady', function (event) {
        event.stopImmediatePropagation();
        unlockPage();

        try {
            delete window.__fusionAdReport;
        } catch (_) {
            window.__fusionAdReport = null;
        }
    }, true);


    const observer = new MutationObserver(function () {
        removeDetectorScripts(document);
        unlockPage();
    });

    function startProtection() {
        removeDetectorScripts(document);
        unlockPage();

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });

        originalSetInterval(unlockPage, 500);
    }

    if (document.documentElement) {
        startProtection();
    } else {
        originalAddEventListener.call(
            document,
            'DOMContentLoaded',
            startProtection,
            { once: true }
        );
    }
})();
