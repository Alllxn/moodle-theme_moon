// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * SPA router for theme Moon.
 *
 * Intercepts same-origin navigation (links and GET forms), fetches the new
 * page, swaps the content zones, and re-initialises page-specific AMD modules
 * without reloading the whole page.
 *
 * Global AMD modules (drawers, navbar, router itself) are captured on first
 * page load and skipped on subsequent navigations to avoid duplicate listeners.
 *
 * @module theme_moon/router
 */

// Zones replaced on every navigation.
const SWAPPABLE = ['#region-main-settings-menu', '#region-main', '#page-header'];

// Only skip auth and CSRF-signed URLs — everything else navigates via SPA.
const SKIP_PATTERNS = [
    /^\/login\//,
    /[?&]sesskey=/,
];

const parser = new DOMParser();
let navigating = false;
let initialized = false;

// Inline scripts present on the first full page load (global initialisers).
// These are skipped on subsequent SPA navigations to avoid duplicate listeners.
let initialScripts = null;

const captureInitialScripts = () => {
    initialScripts = new Set();
    document.querySelectorAll('script:not([src])').forEach((s) => {
        const text = s.textContent.trim();
        if (text) {
            initialScripts.add(text);
        }
    });
};

/**
 * Re-run AMD require() calls that are new to the incoming page.
 * @param {Document} doc
 */
const reinitAmd = (doc) => {
    doc.body.querySelectorAll('script:not([src])').forEach((script) => {
        const text = script.textContent.trim();
        if (!text || !text.includes('require(') || initialScripts.has(text)) {
            return;
        }
        const el = document.createElement('script');
        el.textContent = text;
        document.body.appendChild(el);
        el.remove();
    });
};

/**
 * @param {HTMLAnchorElement} anchor
 * @returns {boolean}
 */
const shouldIntercept = (anchor) => {
    if (!anchor || !anchor.href) {
        return false;
    }
    if (anchor.target === '_blank') {
        return false;
    }
    if (anchor.getAttribute('download') !== null) {
        return false;
    }
    if (typeof anchor.dataset.noSpa !== 'undefined') {
        return false;
    }

    let url;
    try {
        url = new URL(anchor.href);
    } catch (e) {
        return false;
    }

    if (url.origin !== window.location.origin) {
        return false;
    }
    // Pure hash change — let the browser handle it.
    if (url.pathname === window.location.pathname &&
        url.search === window.location.search) {
        return false;
    }
    if (SKIP_PATTERNS.some(p => p.test(url.pathname + url.search))) {
        return false;
    }

    return true;
};

/**
 * @param {string} url
 * @returns {Promise<Document>}
 */
const fetchPage = async(url) => {
    const res = await fetch(url, {
        headers: {'X-Moon-SPA': '1'},
        credentials: 'same-origin',
    });
    if (!res.ok) {
        throw new Error('HTTP ' + res.status);
    }
    // Non-HTML responses (file downloads, redirects to binary) must not be swapped.
    const contentType = res.headers.get('Content-Type') || '';
    if (!contentType.includes('text/html')) {
        throw new Error('not-html');
    }
    return parser.parseFromString(await res.text(), 'text/html');
};

const showBar = () => {
    let bar = document.getElementById('moon-spa-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'moon-spa-bar';
        document.body.appendChild(bar);
    }
    bar.classList.remove('moon-spa-bar-done');
    // Reflow to restart the CSS animation.
    void bar.offsetWidth;
    bar.classList.add('moon-spa-bar-active');
};

const hideBar = () => {
    const bar = document.getElementById('moon-spa-bar');
    if (!bar) {
        return;
    }
    bar.classList.remove('moon-spa-bar-active');
    bar.classList.add('moon-spa-bar-done');
};

/**
 * @param {string} url
 */
const swap = async(url) => {
    if (navigating) {
        return;
    }
    navigating = true;
    showBar();

    const main = document.querySelector('#region-main');
    if (main) {
        main.classList.add('moon-spa-exit');
    }

    try {
        const doc = await fetchPage(url);

        if (!doc.querySelector('#region-main')) {
            // Layout without a swappable content zone — fall back to full load.
            window.location.href = url;
            return;
        }

        SWAPPABLE.forEach(sel => {
            const current = document.querySelector(sel);
            const incoming = doc.querySelector(sel);
            if (current && incoming) {
                current.innerHTML = incoming.innerHTML;
                current.className = incoming.className;
            }
        });

        // Sync body classes (pagelayout-*, path-*, etc.) for page-specific CSS.
        document.body.className = doc.body.className;

        document.title = doc.title;
        window.scrollTo({top: 0, behavior: 'instant'});

        // Re-initialise page-specific AMD modules on the new content.
        reinitAmd(doc);

        if (main) {
            main.classList.remove('moon-spa-exit');
            main.classList.add('moon-spa-enter');
            main.addEventListener('animationend', () => {
                main.classList.remove('moon-spa-enter');
            }, {once: true});
        }
    } catch (e) {
        // Network error, non-HTML response, or missing layout — fall back.
        window.location.href = url;
    } finally {
        hideBar();
        navigating = false;
    }
};

/**
 * Build a URL from a GET form's action and field values.
 * @param {HTMLFormElement} form
 * @returns {string}
 */
const formUrl = (form) => {
    const base = form.action || window.location.href;
    const params = new URLSearchParams(new FormData(form)).toString();
    return params ? base + '?' + params : base;
};

/**
 * Returns true when a form is navigation-only: it only has hidden inputs and
 * submit/button elements (no text, textarea, select, etc.).
 * Moodle's single_button() renders this pattern for navigation actions even
 * with method="post" + sesskey.
 * @param {HTMLFormElement} form
 * @returns {boolean}
 */
const isNavigationForm = (form) => {
    return Array.from(form.elements).every((el) => {
        return el.type === 'hidden' || el.type === 'submit' || el.type === 'button';
    });
};

/**
 * Build a SPA-navigable GET URL from a POST navigation form, stripping
 * the sesskey (not required for read access to the destination page).
 * @param {HTMLFormElement} form
 * @returns {string}
 */
const postNavUrl = (form) => {
    const base = form.action || window.location.href;
    const params = new URLSearchParams();
    new FormData(form).forEach((value, key) => {
        if (key !== 'sesskey') {
            params.append(key, value.toString());
        }
    });
    const qs = params.toString();
    return qs ? base + '?' + qs : base;
};

export const init = () => {
    if (initialized) {
        return;
    }
    initialized = true;

    // Snapshot global scripts before any SPA navigation happens.
    captureInitialScripts();

    // Intercept link clicks.
    document.addEventListener('click', (e) => {
        const anchor = e.target.closest('a');
        if (!shouldIntercept(anchor)) {
            return;
        }
        e.preventDefault();
        history.pushState({spa: true}, '', anchor.href);
        swap(anchor.href);
    });

    // Intercept form submissions:
    //  - GET forms: standard query-string navigation.
    //  - POST forms with only hidden+submit fields: navigation-only actions
    //    (Moodle's single_button() uses POST+sesskey even for page navigation).
    //    Convert to GET SPA navigation, dropping the sesskey.
    //  - POST forms with real inputs: leave to the browser.
    document.addEventListener('submit', (e) => {
        const form = e.target;
        if (!form) {
            return;
        }

        let url;
        const method = form.method.toLowerCase();

        if (method === 'get') {
            url = formUrl(form);
        } else if (method === 'post' && isNavigationForm(form)) {
            url = postNavUrl(form);
        } else {
            return;
        }

        let urlObj;
        try {
            urlObj = new URL(url);
        } catch (err) {
            return;
        }
        if (urlObj.origin !== window.location.origin) {
            return;
        }
        if (SKIP_PATTERNS.some(p => p.test(urlObj.pathname + urlObj.search))) {
            return;
        }
        e.preventDefault();
        history.pushState({spa: true}, '', url);
        swap(url);
    });

    // Handle browser back/forward navigation.
    window.addEventListener('popstate', () => {
        swap(window.location.href);
    });
};
