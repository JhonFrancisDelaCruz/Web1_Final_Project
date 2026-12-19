/* Adili - Settings page: appearance, layout, and demo profile preferences. */
(function () {
  'use strict';
  function readShared() {
    try { return JSON.parse(localStorage.getItem('adili.demo.settings') || '{}') || {}; }
    catch (e) { return {}; }
  }
  function writeShared(value) {
    try { localStorage.setItem('adili.demo.settings', JSON.stringify(value)); } catch (e) {}
  }
  function load(key, fallback) {
    try {
      var shared = readShared();
      if (Object.prototype.hasOwnProperty.call(shared, key) && shared[key] != null) return String(shared[key]);
      var value = localStorage.getItem('foodo.' + key);
      return value === null ? fallback : value;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try {
      localStorage.setItem('foodo.' + key, value);
      var shared = readShared();
      shared[key] = value;
      if (key === 'dark') shared.dark = value === true || value === 'true';
      if (key === 'layout') shared.layout = value;
      shared.language = 'English';
      writeShared(shared);
    } catch (e) {}
  }

  // Keep the interface language fixed to English, including legacy browser preferences.
  var preferences = readShared();
  preferences.language = 'English';
  writeShared(preferences);
  try { localStorage.setItem('foodo.language', 'English'); } catch (e) {}

  document.querySelectorAll('.switch').forEach(function (sw) {
    var key = sw.getAttribute('data-key');
    var saved = key === 'dark' && typeof preferences.dark === 'boolean'
      ? (preferences.dark ? 'true' : 'false') : load(key, null);
    if (saved !== null) sw.setAttribute('aria-checked', saved);
    sw.addEventListener('click', function () {
      var on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      save(key, on ? 'true' : 'false');
      if (key === 'dark') {
        preferences.dark = on;
        writeShared(preferences);
        document.body.classList.toggle('theme-dark', on);
        document.documentElement.classList.toggle('theme-dark', on);
        document.documentElement.style.colorScheme = on ? 'dark' : 'light';
        try { localStorage.setItem('foodo.dark', on ? 'true' : 'false'); } catch (e) {}
      }
    });
  });

  var seg = document.getElementById('layoutSeg');
  if (seg) {
    var segBtns = seg.querySelectorAll('.seg__btn');
    function setLayout(value) {
      segBtns.forEach(function (button) {
        var active = button.getAttribute('data-value') === value;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-checked', active ? 'true' : 'false');
      });
    }
    var initialLayout = typeof preferences.layout === 'string' ? preferences.layout : load('layout', 'default');
    setLayout(initialLayout);
    document.body.classList.toggle('layout-compact', initialLayout === 'compact');
    seg.addEventListener('click', function (event) {
      var button = event.target.closest('.seg__btn');
      if (!button) return;
      var value = button.getAttribute('data-value');
      setLayout(value);
      save('layout', value);
      document.body.classList.toggle('layout-compact', value === 'compact');
      if (window.adiliToast) window.adiliToast('Layout set to ' + value + '.');
    });
  }

  // Profile editing is intentionally limited to the local demonstration profile.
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
    if (avatar && savedName) avatar.textContent = savedName.split(' ').map(function (word) { return word.charAt(0); }).join('').slice(0, 2).toUpperCase();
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