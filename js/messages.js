/* =====================================================
   foodo - Messages page
   1. Conversation list (tabs: All / Unsent / Archive)
   2. Chat (open a conversation, send a message, star, archive)
   3. Customer info on the right + Notes
   ===================================================== */

(function () {
    'use strict';

    var BASE_THREAD = [
        { from: 'them', text: 'Hi, I just want to give feedback about my order. The Takoyaki was really delicious and fresh, but it would be better if you add a bit more sauce next time.' },
        { from: 'me',   text: 'Thank you so much for your feedback! We’re happy you enjoyed the Takoyaki. We will definitely note your suggestion about adding more sauce.' },
        { from: 'them', text: 'Yes, but maybe add more sauce next time.' },
        { from: 'me',   text: 'Noted! We will improve that, thank you for your suggestion.' }
    ];

    // status: "inbox" | "unsent" (waiting for your reply) | "archive"
    var conversations = [
        { id: 1, name: 'John Cruz',       color: '#4b3bd1', status: 'inbox',   email: 'john.cruz@email.com',       phone: '+63 917 123 4567', city: 'Cebu City, Philippines',   orders: 9,  spent: '$312.00', last: 'May 29, 2024', thread: BASE_THREAD },
        { id: 2, name: 'Michael Santos',  color: '#2f7de1', status: 'unsent',  email: 'michael.santos@email.com',  phone: '+63 918 222 3344', city: 'Manila, Philippines',      orders: 18, spent: '$402.00', last: 'May 30, 2024', thread: [{ from: 'them', text: 'Your order has been received. Can you confirm the delivery time?' }] },
        { id: 3, name: 'Ethan Wilson',    color: '#e0457b', status: 'inbox',   email: 'ethan.wilson@email.com',    phone: '+63 920 555 7788', city: 'Davao City, Philippines',  orders: 5,  spent: '$128.00', last: 'May 27, 2024', thread: [{ from: 'them', text: 'Thank you for your order! It arrived hot and on time.' }, { from: 'me', text: 'Glad to hear that, Ethan! Enjoy your meal.' }] },
        { id: 4, name: 'Chloe Anderson',  color: '#ee8a55', status: 'unsent',  email: 'chloe.anderson@email.com',  phone: '+63 927 801 2299', city: 'Quezon City, Philippines', orders: 7,  spent: '$176.00', last: 'May 28, 2024', thread: [{ from: 'them', text: 'Your order is confirmed, right? I did not get an email yet.' }] },
        { id: 5, name: 'Mia Thompson',    color: '#2e9e44', status: 'inbox',   email: 'mia.thompson@email.com',    phone: '+63 905 441 1020', city: 'Iloilo City, Philippines', orders: 12, spent: '$265.00', last: 'May 31, 2024', thread: [{ from: 'them', text: 'Order successfully placed. Can I add one more Takoyaki?' }, { from: 'me', text: 'Of course, we added it to your order.' }] },
        { id: 6, name: 'Emma Johnson',    color: '#7b2fd9', status: 'inbox',   email: 'emma.johnson@email.com',    phone: '+63 936 700 9012', city: 'Cagayan de Oro, Philippines', orders: 3, spent: '$74.00', last: 'May 25, 2024', thread: [{ from: 'them', text: 'Your delicious meal is on the way — thank you for the update!' }] },
        { id: 7, name: 'Lucas White',     color: '#3a0ff0', status: 'archive', email: 'lucas.white@email.com',     phone: '+63 945 330 8765', city: 'Baguio City, Philippines', orders: 2,  spent: '$41.00',  last: 'May 12, 2024', thread: [{ from: 'them', text: 'Enjoy your meal! Your order is complete.' }] },
        { id: 8, name: 'Olivia Garcia',   color: '#d4572b', status: 'archive', email: 'olivia.garcia@email.com',   phone: '+63 956 118 4433', city: 'Bacolod City, Philippines', orders: 4, spent: '$96.00',  last: 'May 9, 2024',  thread: [{ from: 'them', text: 'Thanks, everything was great!' }] }
    ];

    // Restore conversations, notes, and starred state from this browser only.
    var savedState = null;
    try { savedState = JSON.parse(localStorage.getItem('adili.messages') || 'null'); } catch (error) {}
    if (savedState && Array.isArray(savedState.conversations)) {
        savedState.conversations.forEach(function (saved) {
            var existing = conversations.find(function (conversation) { return conversation.id === saved.id; });
            if (existing) {
                if (Array.isArray(saved.thread)) existing.thread = saved.thread;
                if (saved.status) existing.status = saved.status;
            } else if (saved && saved.id && saved.name && Array.isArray(saved.thread)) {
                conversations.push(saved);
            }
        });
    }

    var state = { tab: 'all', activeId: 1 };
    var notes = savedState && savedState.notes || {}; // id -> [text, ...]
    var starred = savedState && savedState.starred || {}; // id -> true

    function saveMessages() {
        try {
            localStorage.setItem('adili.messages', JSON.stringify({
                conversations: conversations.map(function (conversation) {
                    return {
                        id: conversation.id, name: conversation.name, color: conversation.color,
                        status: conversation.status, email: conversation.email, phone: conversation.phone,
                        city: conversation.city, orders: conversation.orders, spent: conversation.spent,
                        last: conversation.last, thread: conversation.thread
                    };
                }),
                notes: notes,
                starred: starred
            }));
        } catch (error) {
            // Keep the inbox usable even when browser storage is unavailable.
        }
    }

    var el = function (id) { return document.getElementById(id); };
    var listEl = el('convList');
    var countEl = el('convCount');
    var bodyEl = el('chatBody');
    var inputEl = el('chatInput');

    function initials(name) {
        return name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    }

    function find(id) {
        return conversations.filter(function (c) { return c.id === id; })[0];
    }

    function lastText(c) {
        return c.thread[c.thread.length - 1].text;
    }

    function setAvatar(node, c) {
        node.textContent = initials(c.name);
        node.style.setProperty('--bg', c.color);
    }

    /* ---------- 1. LIST ---------- */

    function visible() {
        return conversations.filter(function (c) {
            if (state.tab === 'archive') { return c.status === 'archive'; }
            if (state.tab === 'unsent') { return c.status === 'unsent'; }
            return true;   // "All" shows every conversation
        });
    }

    function renderList() {
        var items = visible();
        listEl.innerHTML = '';

        items.forEach(function (c) {
            var li = document.createElement('li');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'conv' + (c.id === state.activeId ? ' is-active' : '');
            btn.setAttribute('data-id', c.id);
            if (c.id === state.activeId) { btn.setAttribute('aria-current', 'true'); }

            var av = document.createElement('span');
            av.className = 'avatar';
            av.setAttribute('aria-hidden', 'true');
            setAvatar(av, c);

            var text = document.createElement('span');
            text.className = 'conv__text';
            var n = document.createElement('span');
            n.className = 'conv__name';
            n.textContent = c.name;
            var p = document.createElement('span');
            p.className = 'conv__preview';
            p.textContent = lastText(c);
            text.appendChild(n);
            text.appendChild(p);

            btn.appendChild(av);
            btn.appendChild(text);
            if (c.status === 'unsent') {
                var dot = document.createElement('span');
                dot.className = 'conv__dot';
                dot.title = 'Waiting for your reply';
                btn.appendChild(dot);
            }
            li.appendChild(btn);
            listEl.appendChild(li);
        });

        if (!items.length) {
            var empty = document.createElement('li');
            empty.className = 'conv-empty';
            empty.textContent = 'No conversations here.';
            listEl.appendChild(empty);
            countEl.textContent = 'Showing 0 conversations.';
        } else {
            // 24 conversations in total on the shop; this page shows the first few
            countEl.textContent = state.tab === 'all'
                ? 'Showing ' + items.length + ' of ' + conversations.length + ' conversations.'
                : 'Showing ' + items.length + ' conversation' + (items.length > 1 ? 's' : '') + '.';
        }
    }

    document.querySelectorAll('.msg-tab').forEach(function (tab) {
        tab.addEventListener('click', function () {
            state.tab = tab.getAttribute('data-tab');
            document.querySelectorAll('.msg-tab').forEach(function (t) {
                var on = t === tab;
                t.classList.toggle('is-active', on);
                t.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            renderList();
        });
    });

    listEl.addEventListener('click', function (e) {
        var btn = e.target.closest('.conv');
        if (!btn) { return; }
        state.activeId = Number(btn.getAttribute('data-id'));
        renderList();
        renderChat();
        renderCustomer();
    });

    /* ---------- 2. CHAT ---------- */

    function renderChat() {
        var c = find(state.activeId);
        setAvatar(el('chatAvatar'), c);
        el('chatName').textContent = c.name;

        var star = el('starBtn');
        star.setAttribute('aria-pressed', starred[c.id] ? 'true' : 'false');

        var arch = el('archiveBtn');
        var isArchived = c.status === 'archive';
        arch.setAttribute('aria-label', isArchived ? 'Move back to inbox' : 'Archive conversation');
        arch.title = isArchived ? 'Move back to inbox' : 'Archive conversation';

        bodyEl.innerHTML = '';
        c.thread.forEach(function (m) {
            var b = document.createElement('div');
            b.className = 'bubble bubble--' + m.from;
            b.textContent = m.text;
            bodyEl.appendChild(b);
        });
        bodyEl.scrollTop = bodyEl.scrollHeight;
    }

    el('chatForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var text = inputEl.value.trim();
        if (!text) { return; }
        var c = find(state.activeId);
        c.thread.push({ from: 'me', text: text });
        if (c.status === 'unsent') { c.status = 'inbox'; }   // you replied
        inputEl.value = '';
        renderChat();
        renderList();
        saveMessages();
    });

    // Enter sends, Shift+Enter makes a new line
    inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            el('chatForm').requestSubmit();
        }
    });

    el('composeBtn').addEventListener('click', function () {
        var name = prompt('New conversation - customer name:');
        if (!name || !name.trim()) return;
        var firstMessage = prompt('Write the first message:');
        if (!firstMessage || !firstMessage.trim()) return;
        var cleanName = name.trim();
        var id = Date.now();
        var emailName = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\\.|\\.$/g, '');
        var conversation = {
            id: id,
            name: cleanName,
            color: '#4778c8',
            status: 'inbox',
            email: emailName + '@example.local',
            phone: 'Not provided',
            city: 'Not provided',
            orders: 0,
            spent: '$0.00',
            last: new Date().toLocaleDateString(),
            thread: [{ from: 'me', text: firstMessage.trim() }]
        };
        conversations.unshift(conversation);
        state.activeId = id;
        state.tab = 'all';
        document.querySelectorAll('.msg-tab').forEach(function (tab) {
            var active = tab.getAttribute('data-tab') === 'all';
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderList();
        renderChat();
        renderCustomer();
        saveMessages();
        inputEl.focus();
    });

    el('starBtn').addEventListener('click', function () {
        starred[state.activeId] = !starred[state.activeId];
        this.setAttribute('aria-pressed', starred[state.activeId] ? 'true' : 'false');
        saveMessages();
    });

    el('archiveBtn').addEventListener('click', function () {
        var c = find(state.activeId);
        c.status = c.status === 'archive' ? 'inbox' : 'archive';
        // if it left the tab we are looking at, open the next conversation in that tab
        var items = visible();
        if (items.length && items.indexOf(c) === -1) { state.activeId = items[0].id; }
        renderList();
        renderChat();
        renderCustomer();
        saveMessages();
    });

    /* ---------- 3. CUSTOMER INFO + NOTES ---------- */

    function renderCustomer() {
        var c = find(state.activeId);
        setAvatar(el('custAvatar'), c);
        el('custName').textContent = c.name;
        el('custEmail').textContent = c.email;
        el('custPhone').textContent = c.phone;
        el('custCity').textContent = c.city;
        el('custOrders').textContent = c.orders;
        el('custSpent').textContent = c.spent;
        el('custLast').textContent = c.last;
        renderNotes();
    }

    function renderNotes() {
        var list = notes[state.activeId] || [];
        var ul = el('notesList');
        ul.innerHTML = '';
        list.forEach(function (t) {
            var li = document.createElement('li');
            li.textContent = t;
            ul.appendChild(li);
        });
        el('notesEmpty').hidden = list.length > 0;
    }

    var noteForm = el('noteForm');
    var noteInput = el('noteInput');
    var noteAdd = el('noteAdd');

    noteAdd.addEventListener('click', function () {
        var open = noteForm.hidden;
        noteForm.hidden = !open;
        noteAdd.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { noteInput.focus(); }
    });

    noteForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var t = noteInput.value.trim();
        if (!t) { return; }
        (notes[state.activeId] = notes[state.activeId] || []).unshift(t);
        noteInput.value = '';
        renderNotes();
        saveMessages();
    });

    /* ---------- START ---------- */

    renderList();
    renderChat();
    renderCustomer();
    saveMessages();
})();
