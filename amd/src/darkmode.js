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
 * Dark mode toggle for theme Moon.
 *
 * Saves the preference as a cookie so PHP can read it server-side and
 * render the page with the correct class from the start (no FOUC).
 *
 * @module theme_moon/darkmode
 */

const COOKIE_NAME = 'moon_darkmode';
const DARK_CLASS = 'dark-mode';
const BTN_ID = 'moon-darkmode-toggle';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
let initialized = false;

const setCookie = (value) => {
    document.cookie = `${COOKIE_NAME}=${value}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
};

const updateButton = (dark) => {
    const btn = document.getElementById(BTN_ID);
    if (!btn) {
        return;
    }
    const icon = btn.querySelector('i');
    if (icon) {
        icon.className = dark ? 'fa fa-sun-o' : 'fa fa-moon-o';
    }
    btn.setAttribute('aria-label', dark ? 'Modo claro' : 'Modo oscuro');
};

export const init = () => {
    if (initialized) {
        return;
    }
    initialized = true;

    const btn = document.getElementById(BTN_ID);
    if (!btn) {
        return;
    }

    const isDark = document.documentElement.classList.contains(DARK_CLASS);

    // If no cookie exists yet, set one based on the current state
    // (which may have been determined by system preference on first visit).
    if (!document.cookie.includes(COOKIE_NAME)) {
        setCookie(isDark ? 'dark' : 'light');
    }

    updateButton(isDark);

    btn.addEventListener('click', () => {
        const dark = document.documentElement.classList.toggle(DARK_CLASS);
        setCookie(dark ? 'dark' : 'light');
        updateButton(dark);
    });
};
