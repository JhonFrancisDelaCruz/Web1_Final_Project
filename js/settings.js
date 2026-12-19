/* Adili workspace settings and local account preferences. */
(function () {
  'use strict';
  function readShared() {
    try { return JSON.parse(localStorage.getItem('adili.settings') || '{}') || {}; }
    catch (e) { return {}; }
  }
  function writeShared(value) {
    try { localStorage.setItem('adili.settings', JSON.stringify(value)); } catch (e) {}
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
    var saved = key === 'dark'
      ? (document.documentElement.dataset.theme === 'dark' ? 'true' : 'false') : load(key, null);
    if (saved !== null) sw.setAttribute('aria-checked', saved);
    sw.addEventListener('click', function () {
      var on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      save(key, on ? 'true' : 'false');
      if (key === 'dark') {
        preferences.dark = on;
        writeShared(preferences);
        if (window.AdiliTheme && typeof window.AdiliTheme.set === 'function') {
          window.AdiliTheme.set(on ? 'dark' : 'light');
        } else {
          document.documentElement.dataset.theme = on ? 'dark' : 'light';
          document.documentElement.style.colorScheme = on ? 'dark' : 'light';
        }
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

  // Profile details are read from the signed-in browser session.
  var addProfile = document.getElementById('addProfile');
  var profileName = document.getElementById('profileName');
  if (addProfile && profileName) {
    var sessionName = '';
    try {
      var raw = localStorage.getItem('adili.session') || sessionStorage.getItem('adili.session');
      var session = raw ? JSON.parse(raw) : null;
      if (session) sessionName = session.name || ((session.firstName || '') + ' ' + (session.lastName || '')).trim() || session.email || '';
    } catch (e) {}
    var savedName = load('profileName', sessionName || profileName.textContent);
    profileName.textContent = savedName;
    var avatar = document.querySelector('.profile-avatar');
    if (avatar && savedName) avatar.textContent = savedName.split(' ').map(function (word) { return word.charAt(0); }).join('').slice(0, 2).toUpperCase();
    addProfile.textContent = 'Edit profile name';
    addProfile.addEventListener('click', function (event) {
      event.preventDefault();
      var nextName = window.prompt('Profile name:', profileName.textContent);
      if (nextName && nextName.trim()) {
        profileName.textContent = nextName.trim();
        save('profileName', nextName.trim());
      }
    });
  }

  var changePasswordButton = document.getElementById('changePasswordButton');
  if (changePasswordButton) {
    changePasswordButton.addEventListener('click', function () {
      document.getElementById('passwordEditor') && document.getElementById('passwordEditor').remove();
      var dialog = document.createElement('dialog');
      dialog.id = 'passwordEditor';
      dialog.className = 'product-editor';
      dialog.innerHTML = '<form method="dialog"><button type="button" class="product-editor-close" aria-label="Close">×</button><p class="eyebrow">ACCOUNT SECURITY</p><h2>Change password</h2><label>Current password<input name="current" type="password" autocomplete="current-password" required></label><label>New password<input name="next" type="password" minlength="6" autocomplete="new-password" required></label><label>Confirm new password<input name="confirm" type="password" minlength="6" autocomplete="new-password" required></label><button class="btn btn-primary btn-block" type="submit">Save new password</button></form>';
      document.body.appendChild(dialog);
      dialog.showModal();
      dialog.querySelector('.product-editor-close').onclick = function () { dialog.close(); };
      dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
      dialog.addEventListener('close', function () { dialog.remove(); });
      dialog.querySelector('form').addEventListener('submit', function (event) {
        event.preventDefault();
        var form = event.currentTarget;
        var current = form.elements.current.value;
        var next = form.elements.next.value;
        var confirm = form.elements.confirm.value;
        var session = null, users = [];
        try {
          session = JSON.parse(localStorage.getItem('adili.session') || sessionStorage.getItem('adili.session') || 'null');
          users = JSON.parse(localStorage.getItem('adili.users') || '[]');
        } catch (error) {}
        if (!session || !session.email || !Array.isArray(users)) { window.alert('The signed-in account could not be found.'); return; }
        if (next.length < 6 || next !== confirm) { window.alert('Enter matching passwords with at least six characters.'); return; }
        var account = users.find(function (item) { return String(item.email || '').toLowerCase() === String(session.email).toLowerCase(); });
        if (!account || account.password !== current) { window.alert('Your current password is incorrect.'); return; }
        account.password = next;
        try { localStorage.setItem('adili.users', JSON.stringify(users)); } catch (error) { window.alert('The new password could not be saved.'); return; }
        dialog.close();
        if (window.adiliToast) window.adiliToast('Your password has been updated.');
        else window.alert('Your password has been updated.');
      });
    });
  }
})();