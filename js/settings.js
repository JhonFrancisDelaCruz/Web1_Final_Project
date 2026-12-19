/* =====================================================
   Adili - Settings page
   1. Language dropdown (pick a language)
   2. Switches + Dashboard Layout (remembered in the browser)
   3. Profile form (Save Changes)
   ===================================================== */

(function () {
    'use strict';

    var LANGUAGES = [
        'English', 'Filipino', 'Spanish', 'Japanese', 'French',
        'Hindi', 'Cebuano', 'Korean', 'Chinese (Mandarin)', 'Arabic', 'German'
    ];

    // Unified settings store (adili.demo.settings) with legacy foodo.* fallback.
    function readShared() {
        try {
            var raw = localStorage.getItem('adili.demo.settings');
            if (raw) return JSON.parse(raw) || {};
        } catch (e) {}
        return {};
    }
    function writeShared(obj) {
        try { localStorage.setItem('adili.demo.settings', JSON.stringify(obj)); } catch (e) {}
    }
    function load(key, fallback) {
        try {
            var shared = readShared();
            if (shared && Object.prototype.hasOwnProperty.call(shared, key) && shared[key] !== undefined && shared[key] !== null) {
                return String(shared[key]);
            }
            var v = window.localStorage.getItem('foodo.' + key);
            return v === null ? fallback : v;
        } catch (e) { return fallback; }
    }
    function save(key, value) {
        try {
            window.localStorage.setItem('foodo.' + key, value);
            var shared = readShared();
            shared[key] = value;
            // keep boolean dark in sync when string form is used
            if (key === 'dark') shared.dark = value === true || value === 'true';
            if (key === 'layout') shared.layout = value;
            if (key === 'language') shared.language = value;
            writeShared(shared);
        } catch (e) { /* ignore */ }
    }

    /* ---------- 1. LANGUAGE ---------- */

    var btn = document.getElementById('langBtn');
    var menu = document.getElementById('langMenu');
    var list = document.getElementById('langList');
    var valueEl = document.getElementById('langValue');
    var selected = (window.AdiliI18n && window.AdiliI18n.getLanguage)
        ? window.AdiliI18n.getLanguage()
        : load('language', 'English');
    var focusIdx = -1;

    if (!selected || LANGUAGES.indexOf(selected) === -1) { selected = 'English'; }
    if (window.AdiliI18n && window.AdiliI18n.languages) {
        LANGUAGES = window.AdiliI18n.languages.slice();
    }

    LANGUAGES.forEach(function (name, i) {
        var li = document.createElement('li');
        li.className = 'lang__opt';
        li.id = 'lang-opt-' + i;
        li.setAttribute('role', 'option');
        li.setAttribute('data-value', name);
        li.textContent = name;
        list.appendChild(li);
    });

    function options() { return list.querySelectorAll('.lang__opt'); }

    function paint() {
        valueEl.textContent = selected;
        options().forEach(function (o) {
            o.setAttribute('aria-selected', o.getAttribute('data-value') === selected ? 'true' : 'false');
        });
    }

    function setFocus(i) {
        var opts = options();
        if (!opts.length) { return; }
        focusIdx = Math.max(0, Math.min(opts.length - 1, i));
        opts.forEach(function (o, n) { o.classList.toggle('is-focus', n === focusIdx); });
        list.setAttribute('aria-activedescendant', opts[focusIdx].id);
        opts[focusIdx].scrollIntoView({ block: 'nearest' });
    }

    function open() {
        menu.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        var cur = LANGUAGES.indexOf(selected);
        list.focus({ preventScroll: true });
        setFocus(cur < 0 ? 0 : cur);
    }

    function close(returnFocus) {
        if (menu.hidden) { return; }
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        list.removeAttribute('aria-activedescendant');
        if (returnFocus) { btn.focus(); }
    }

    function choose(name) {
        selected = name;
        save('language', name);
        paint();
        close(true);
        if (window.AdiliI18n && typeof window.AdiliI18n.applyLanguage === 'function') {
            window.AdiliI18n.applyLanguage(name);
        }
        if (window.adiliToast) window.adiliToast('Language set to ' + name + ' (saved in this browser).');
    }

    btn.addEventListener('click', function () {
        if (menu.hidden) { open(); } else { close(true); }
    });

    list.addEventListener('click', function (e) {
        var o = e.target.closest('.lang__opt');
        if (o) { choose(o.getAttribute('data-value')); }
    });

    list.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setFocus(focusIdx + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setFocus(focusIdx - 1); }
        else if (e.key === 'Home') { e.preventDefault(); setFocus(0); }
        else if (e.key === 'End') { e.preventDefault(); setFocus(LANGUAGES.length - 1); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(LANGUAGES[focusIdx]); }
        else if (e.key === 'Escape' || e.key === 'Tab') { close(e.key === 'Escape'); }
    });

    document.addEventListener('click', function (e) {
        if (!document.getElementById('lang').contains(e.target)) { close(false); }
    });

    paint();

    /* ---------- 2. SWITCHES + LAYOUT ---------- */

    var sharedPreferences = {};
    try { sharedPreferences = JSON.parse(window.localStorage.getItem('adili.demo.settings') || '{}'); } catch (e) { sharedPreferences = {}; }

    document.querySelectorAll('.switch').forEach(function (sw) {
        var key = sw.getAttribute('data-key');
        var saved = key === 'dark' && typeof sharedPreferences.dark === 'boolean'
            ? (sharedPreferences.dark ? 'true' : 'false')
            : load(key, null);
        if (saved !== null) { sw.setAttribute('aria-checked', saved); }

        sw.addEventListener('click', function () {
            var on = sw.getAttribute('aria-checked') !== 'true';
            sw.setAttribute('aria-checked', on ? 'true' : 'false');
            save(key, on ? 'true' : 'false');
            if (key === 'dark') {
                try {
                    sharedPreferences.dark = on;
                    window.localStorage.setItem('adili.demo.settings', JSON.stringify(sharedPreferences));
                    document.body.classList.toggle('theme-dark', on);
                    document.documentElement.classList.toggle('theme-dark', on);
                    document.documentElement.style.colorScheme = on ? 'dark' : 'light';
                    try { localStorage.setItem('foodo.dark', on ? 'true' : 'false'); } catch (e2) {}
                } catch (e) {}
            }
        });
    });

    var seg = document.getElementById('layoutSeg');
    var segBtns = seg.querySelectorAll('.seg__btn');

    function setLayout(value) {
        segBtns.forEach(function (b) {
            var on = b.getAttribute('data-value') === value;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
    }

    setLayout(typeof sharedPreferences.layout === 'string' ? sharedPreferences.layout : load('layout', 'default'));

    seg.addEventListener('click', function (e) {
        var b = e.target.closest('.seg__btn');
        if (!b) { return; }
        var value = b.getAttribute('data-value');
        setLayout(value);
        save('layout', value);
        document.body.classList.toggle('layout-compact', value === 'compact');
        if (window.adiliToast) window.adiliToast('Layout set to ' + value + '.');
    });

    /* ---------- 3. PROFILE DEMO ---------- */
    // Profile editing is intentionally disabled in this static demonstration.
    var addProfile = document.getElementById('addProfile');
    var profileName = document.getElementById('profileName');
    if (addProfile && profileName) {
        var sessionName = '';
        try {
            var raw = localStorage.getItem('adili_demo_session') || sessionStorage.getItem('adili_demo_session');
            var session = raw ? JSON.parse(raw) : null;
            if (session) sessionName = ((session.firstName || '') + ' ' + (session.lastName || '')).trim() || session.email || '';
        } catch (e) {}
        var savedName = load('profileName', sessionName || profileName.textContent);
        profileName.textContent = savedName;
        var avatar = document.querySelector('.profile-avatar');
        if (avatar && savedName) {
            avatar.textContent = savedName.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
        }
        addProfile.textContent = 'Edit demo profile name';
        addProfile.addEventListener('click', function (event) {
            event.preventDefault();
            var nextName = window.prompt('Demo profile name:', profileName.textContent);
            if (nextName && nextName.trim()) {
                profileName.textContent = nextName.trim();
                save('profileName', nextName.trim());
            }
        });
    }

    // Password changes and billing require real account/payment services.
    document.querySelectorAll('.row-line--btn').forEach(function (button) {
        if (button.id === 'logoutAll') return;
        button.addEventListener('click', function () {
            if (button.textContent.toLowerCase().indexOf('password') !== -1) {
                window.alert('Password changes are unavailable in this static demo. No passwords are stored.');
            }
        });
    });
    document.querySelectorAll('.billing button').forEach(function (button) {
        button.addEventListener('click', function () {
            window.alert('Plan upgrades and payments are not connected in this static demo.');
        });
    });
})();
