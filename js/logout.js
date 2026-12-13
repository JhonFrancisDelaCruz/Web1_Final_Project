/* =====================================================
   foodo - Logout confirmation (used by every page)
   Click "Logout" in the sidebar -> "Are you sure you want to logout?"
   Confirm / Cancel. Styles are added here so no page needs another CSS file.
   ===================================================== */

(function () {
    'use strict';

    var css = [
        '.logout-overlay{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.45)}',
        '.logout-overlay[hidden]{display:none}',
        '.logout-box{width:min(100%,340px);padding:46px 28px 28px;border:1px solid rgba(255,255,255,.55);border-radius:22px;',
        'background:linear-gradient(135deg,rgba(150,150,155,.92),rgba(190,195,175,.9));',
        '-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 18px 50px rgba(0,0,0,.45);color:#fff;text-align:center}',
        '.logout-box h2{margin:0 0 56px;font-size:17px;font-weight:700;line-height:1.3}',
        '.logout-box p{margin:0 0 40px;font-size:13px}',
        '.logout-actions{display:flex;gap:16px}',
        '.logout-actions button{flex:1;height:42px;border:0;border-radius:10px;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 3px 8px rgba(0,0,0,.3)}',
        '.logout-confirm{background:#22cc22}.logout-confirm:hover{background:#1bb01b}',
        '.logout-cancel{background:#0f0fc8}.logout-cancel:hover{background:#0b0b9e}',
        '.logout-actions button:focus-visible{outline:3px solid #fff;outline-offset:2px}'
    ].join('');

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var overlay = document.createElement('div');
    overlay.className = 'logout-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
        '<div class="logout-box" role="dialog" aria-modal="true" aria-labelledby="logoutTitle">' +
            '<h2 id="logoutTitle">Are you sure you want to logout?</h2>' +
            '<div class="logout-actions">' +
                '<button type="button" class="logout-confirm">Confirm</button>' +
                '<button type="button" class="logout-cancel">Cancel</button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(overlay);

    var box = overlay.querySelector('.logout-box');
    var confirmBtn = overlay.querySelector('.logout-confirm');
    var cancelBtn = overlay.querySelector('.logout-cancel');
    var opener = null;

    function open(trigger) {
        opener = trigger;
        overlay.hidden = false;
        cancelBtn.focus();           // safest default
    }

    function close() {
        overlay.hidden = true;
        if (opener) { opener.focus(); }
    }

    // There is no login page in this project, so Confirm shows a "logged out" message
    function loggedOut() {
        box.innerHTML =
            '<h2 id="logoutTitle" style="margin-bottom:18px">You have been logged out</h2>' +
            '<p>See you again soon!</p>' +
            '<div class="logout-actions"><button type="button" class="logout-confirm" id="loginAgain">Log in again</button></div>';
        var again = document.getElementById('loginAgain');
        again.focus();
        again.addEventListener('click', function () {
            overlay.hidden = true;
            window.location.href = 'dashboard.html';
        });
    }

    document.querySelectorAll('.nav--bottom a').forEach(function (a) {
        if (a.textContent.trim().toLowerCase() === 'logout') {
            a.addEventListener('click', function (e) {
                e.preventDefault();
                open(a);
            });
        }
    });

    confirmBtn.addEventListener('click', loggedOut);
    cancelBtn.addEventListener('click', close);

    overlay.addEventListener('click', function (e) {
        if (e.target === overlay && box.querySelector('.logout-cancel')) { close(); }   // click outside = cancel
    });

    document.addEventListener('keydown', function (e) {
        if (overlay.hidden) { return; }
        if (e.key === 'Escape' && box.querySelector('.logout-cancel')) { close(); }
        if (e.key === 'Tab') {                                   // keep Tab inside the dialog
            var btns = box.querySelectorAll('button');
            var first = btns[0], last = btns[btns.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });
})();
