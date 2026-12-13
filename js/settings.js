/* =====================================================
   foodo - Settings page
   1. Language dropdown (pick a language)
   2. Switches + Dashboard Layout (remembered in the browser)
   3. Profile form (Save Changes)
   ===================================================== */

(function () {
    'use strict';

    var LANGUAGES = [
        'Filipino', 'English', 'Hindi', 'Cebuano', 'Spanish', 'Japanese',
        'Korean', 'Chinese (Mandarin)', 'Arabic', 'French', 'German'
    ];

    // localStorage can be blocked (private mode, file://) - never let it break the page
    function load(key, fallback) {
        try {
            var v = window.localStorage.getItem('foodo.' + key);
            return v === null ? fallback : v;
        } catch (e) { return fallback; }
    }
    function save(key, value) {
        try { window.localStorage.setItem('foodo.' + key, value); } catch (e) { /* ignore */ }
    }

    /* ---------- 1. LANGUAGE ---------- */

    var btn = document.getElementById('langBtn');
    var menu = document.getElementById('langMenu');
    var list = document.getElementById('langList');
    var valueEl = document.getElementById('langValue');
    var selected = load('language', 'English');
    var focusIdx = -1;

    if (LANGUAGES.indexOf(selected) === -1) { selected = 'English'; }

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

    document.querySelectorAll('.switch').forEach(function (sw) {
        var key = sw.getAttribute('data-key');
        var saved = load(key, null);
        if (saved !== null) { sw.setAttribute('aria-checked', saved); }

        sw.addEventListener('click', function () {
            var on = sw.getAttribute('aria-checked') !== 'true';
            sw.setAttribute('aria-checked', on ? 'true' : 'false');
            save(key, on ? 'true' : 'false');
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

    setLayout(load('layout', 'default'));

    seg.addEventListener('click', function (e) {
        var b = e.target.closest('.seg__btn');
        if (!b) { return; }
        setLayout(b.getAttribute('data-value'));
        save('layout', b.getAttribute('data-value'));
    });

    /* ---------- 3. PROFILE FORM ---------- */

    var form = document.getElementById('profileForm');
    var msg = document.getElementById('savedMsg');
    var nameEl = document.getElementById('profileName');
    var timer;

    ['name', 'email', 'business', 'phone'].forEach(function (k) {
        var v = load('profile.' + k, null);
        if (v !== null) { form.elements[k].value = v; }
    });
    nameEl.textContent = form.elements.name.value;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        ['name', 'email', 'business', 'phone'].forEach(function (k) {
            save('profile.' + k, form.elements[k].value.trim());
        });
        nameEl.textContent = form.elements.name.value.trim();
        msg.textContent = 'Changes saved';
        clearTimeout(timer);
        timer = setTimeout(function () { msg.textContent = ''; }, 2500);
    });

    document.getElementById('addProfile').addEventListener('click', function (e) { e.preventDefault(); });
})();
