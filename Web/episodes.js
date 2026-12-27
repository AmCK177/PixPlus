/* PixPlus: panel de episodios dentro del reproductor (código propio). */
(function () {
    'use strict';
    if (window.__nfxEpisodes) { return; }
    window.__nfxEpisodes = true;

    var es = (navigator.language || 'en').toLowerCase().indexOf('es') === 0;
    var T = es
        ? { season: 'Temporada', ends: 'Termina a las', episodes: 'Episodios', play: 'Reproducir', seen: 'Marcar como visto', fav: 'Favorito', close: 'Cerrar' }
        : { season: 'Season', ends: 'Ends at', episodes: 'Episodes', play: 'Play', seen: 'Mark as watched', fav: 'Favorite', close: 'Close' };

    // Iconos Material Design (Apache 2.0)
    var ICONS = {
        play: 'M8 5v14l11-7z',
        check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
        heart: 'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z',
        heartOn: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
        back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
        list: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z'
    };

    var state = { session: null, lastFetch: 0, panel: null, backdrop: null, episodes: [], expanded: null, shownFor: null };

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text) { n.textContent = text; }
        return n;
    }

    function icon(name) {
        var NS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', ICONS[name]);
        p.setAttribute('fill', 'currentColor');
        svg.appendChild(p);
        return svg;
    }

    function api() { return window.ApiClient; }

    function ready() {
        var a = api();
        return !!(a && a.getCurrentUserId && a.getCurrentUserId());
    }

    function osdPage() {
        var p = document.getElementById('videoOsdPage');
        return p && p.getClientRects().length ? p : null;
    }

    function fmt(ticks) {
        var m = Math.floor(ticks / 600000000);
        var h = Math.floor(m / 60);
        return h ? h + 'h ' + (m % 60) + 'm' : m + 'm';
    }

    function endsAt(ticks) {
        var d = new Date(Date.now() + ticks / 10000);
        return d.toLocaleTimeString(navigator.language, { hour: '2-digit', minute: '2-digit' });
    }

    function nowPlaying() { return state.session && state.session.NowPlayingItem; }
    function position() { return (state.session && state.session.PlayState && state.session.PlayState.PositionTicks) || 0; }

    function refreshSession() {
        var a = api();
        return Promise.resolve(a.ajax({
            type: 'GET',
            url: a.getUrl('Sessions', { DeviceId: a.deviceId() }),
            dataType: 'json'
        })).then(function (list) {
            var s = (list || []).filter(function (x) { return x.NowPlayingItem; })[0];
            state.session = s || null;
        }).catch(function () { /* se reintenta en el siguiente ciclo */ });
    }

    // ---- Botón dentro de los controles del reproductor ----
    function ensureButton(page) {
        var btn = page.querySelector('#nfx-ep-btn');
        if (btn) { return btn; }
        btn = el('button', 'paper-icon-button-light nfx-ep-btn');
        btn.id = 'nfx-ep-btn';
        btn.type = 'button';
        btn.title = T.episodes;
        btn.setAttribute('aria-label', T.episodes);
        btn.appendChild(icon('list'));
        btn.addEventListener('click', function (e) { e.stopPropagation(); togglePanel(); });
        var anchor = page.querySelector('.btnVideoOsdSettings');
        if (anchor && anchor.parentNode) {
            anchor.parentNode.insertBefore(btn, anchor);
        } else {
            var row = page.querySelector('.osdControls .buttons, .videoOsdBottom .buttons');
            if (row) {
                row.appendChild(btn);
            } else {
                btn.classList.add('nfx-ep-floating');
                page.appendChild(btn);
            }
        }
        return btn;
    }

    function syncButton(page) {
        var item = nowPlaying();
        var btn = ensureButton(page);
        btn.style.display = item && item.Type === 'Episode' ? '' : 'none';
    }

    // ---- Panel ----
    function closePanel() {
        if (state.panel) { state.panel.remove(); }
        if (state.backdrop) { state.backdrop.remove(); }
        state.panel = null;
        state.backdrop = null;
        state.shownFor = null;
        document.removeEventListener('keydown', onKey, true);
    }

    function onKey(e) {
        if (e.key === 'Escape') {
            e.stopPropagation();
            e.preventDefault();
            closePanel();
        }
    }

    function togglePanel() {
        if (state.panel) { closePanel(); } else { openPanel(); }
    }

    function updateTime() {
        var t = state.panel && state.panel.querySelector('.nfx-ep-time');
        var item = nowPlaying();
        if (t && item && item.RunTimeTicks) { t.textContent = fmt(position()) + ' / ' + fmt(item.RunTimeTicks); }
    }

    function loadEpisodes(ep) {
        var a = api();
        var parent = ep.SeasonId || ep.ParentId;
        if (!parent) { return Promise.resolve([ep]); }
        return a.getItems(a.getCurrentUserId(), {
            ParentId: parent,
            IncludeItemTypes: 'Episode',
            SortBy: 'ParentIndexNumber,IndexNumber',
            SortOrder: 'Ascending',
            Fields: 'Overview,PrimaryImageAspectRatio',
            EnableUserData: true,
            EnableImageTypes: 'Primary'
        }).then(function (r) { return r.Items || []; });
    }

    function openPanel() {
        var ep = nowPlaying();
        if (!ep || ep.Type !== 'Episode') { return; }
        closePanel();

        var backdrop = el('div', 'nfx-ep-backdrop');
        backdrop.addEventListener('click', closePanel);
        var panel = el('div', 'nfx-ep-panel');
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', T.episodes);
        panel.tabIndex = -1;
        panel.addEventListener('keydown', function (e) { e.stopPropagation(); });

        var head = el('div', 'nfx-ep-header');
        var back = el('button', 'nfx-ep-icon nfx-ep-back');
        back.type = 'button';
        back.title = T.close;
        back.setAttribute('aria-label', T.close);
        back.appendChild(icon('back'));
        back.addEventListener('click', closePanel);
        head.appendChild(back);
        head.appendChild(el('h3', 'nfx-ep-title', ep.SeasonName || (T.season + ' ' + (ep.ParentIndexNumber || ''))));
        head.appendChild(el('span', 'nfx-ep-time'));
        panel.appendChild(head);
        panel.appendChild(el('div', 'nfx-ep-list'));

        document.body.appendChild(backdrop);
        document.body.appendChild(panel);
        state.panel = panel;
        state.backdrop = backdrop;
        state.expanded = ep.Id;
        state.shownFor = ep.Id;
        document.addEventListener('keydown', onKey, true);
        updateTime();
        panel.focus();

        loadEpisodes(ep).then(function (items) {
            state.episodes = items;
            renderList();
        });
    }

    function call(type, path) {
        var a = api();
        return Promise.resolve(a.ajax({ type: type, url: a.getUrl(path), dataType: 'json' }));
    }

    function playEpisode(item) {
        var a = api();
        var s = state.session;
        if (!s) { return; }
        Promise.resolve(a.ajax({
            type: 'POST',
            url: a.getUrl('Sessions/' + s.Id + '/Playing', { playCommand: 'PlayNow', itemIds: item.Id })
        })).then(closePanel).catch(function () {
            closePanel();
            location.hash = '#/details?id=' + encodeURIComponent(item.Id) + '&serverId=' + encodeURIComponent(item.ServerId);
        });
    }

    function toggleButton(btn, item, key, onPath, iconOn, iconOff, label) {
        item.UserData = item.UserData || {};
        var paint = function () {
            var on = !!item.UserData[key];
            btn.classList.toggle('nfx-on', on);
            btn.replaceChildren(icon(on ? iconOn : iconOff));
        };
        btn.title = label;
        btn.setAttribute('aria-label', label);
        paint();
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var on = !item.UserData[key];
            item.UserData[key] = on;
            paint();
            call(on ? 'POST' : 'DELETE', 'Users/' + api().getCurrentUserId() + '/' + onPath + '/' + item.Id).catch(function () {
                item.UserData[key] = !on;
                paint();
            });
        });
    }

    function buildRow(item) {
        var cur = nowPlaying();
        var isCurrent = cur && item.Id === cur.Id;
        var row = el('div', 'nfx-ep-row' + (isCurrent ? ' nfx-current' : '') + (state.expanded === item.Id ? ' nfx-open' : ''));

        var head = el('div', 'nfx-ep-head');
        head.appendChild(el('span', 'nfx-ep-num', item.IndexNumber != null ? String(item.IndexNumber) : ''));
        var name = el('button', 'nfx-ep-name', item.Name);
        name.type = 'button';
        name.addEventListener('click', function () {
            var open = row.classList.contains('nfx-open');
            state.panel.querySelectorAll('.nfx-open').forEach(function (n) { n.classList.remove('nfx-open'); });
            if (!open) { row.classList.add('nfx-open'); state.expanded = item.Id; } else { state.expanded = null; }
        });
        head.appendChild(name);

        var actions = el('div', 'nfx-ep-actions');
        var play = el('button', 'nfx-ep-icon');
        play.type = 'button';
        play.title = T.play;
        play.setAttribute('aria-label', T.play);
        play.appendChild(icon('play'));
        play.addEventListener('click', function (e) { e.stopPropagation(); playEpisode(item); });
        var seen = el('button', 'nfx-ep-icon nfx-ep-seen');
        seen.type = 'button';
        var fav = el('button', 'nfx-ep-icon nfx-ep-fav');
        fav.type = 'button';
        toggleButton(seen, item, 'Played', 'PlayedItems', 'check', 'check', T.seen);
        toggleButton(fav, item, 'IsFavorite', 'FavoriteItems', 'heartOn', 'heart', T.fav);
        actions.appendChild(play);
        actions.appendChild(seen);
        actions.appendChild(fav);
        head.appendChild(actions);
        row.appendChild(head);

        var detail = el('div', 'nfx-ep-detail');
        var meta = el('div', 'nfx-ep-meta');
        if (item.PremiereDate) { meta.appendChild(el('span', '', new Date(item.PremiereDate).toLocaleDateString(navigator.language))); }
        if (item.RunTimeTicks) { meta.appendChild(el('span', '', fmt(item.RunTimeTicks))); }
        if (item.CommunityRating) { meta.appendChild(el('span', 'nfx-ep-star', '\u2605 ' + item.CommunityRating.toFixed(1))); }
        var remaining = item.RunTimeTicks ? (isCurrent ? item.RunTimeTicks - position() : item.RunTimeTicks) : 0;
        if (remaining > 0) { meta.appendChild(el('span', '', T.ends + ' ' + endsAt(remaining))); }
        detail.appendChild(meta);

        var body = el('div', 'nfx-ep-body');
        if (item.ImageTags && item.ImageTags.Primary) {
            var img = el('img', 'nfx-ep-thumb');
            img.loading = 'lazy';
            img.alt = '';
            img.src = api().getImageUrl(item.Id, { type: 'Primary', maxWidth: 480, tag: item.ImageTags.Primary });
            body.appendChild(img);
        }
        body.appendChild(el('p', 'nfx-ep-overview', item.Overview || ''));
        detail.appendChild(body);
        row.appendChild(detail);
        return row;
    }

    function renderList() {
        if (!state.panel) { return; }
        var list = state.panel.querySelector('.nfx-ep-list');
        list.replaceChildren();
        state.episodes.forEach(function (item) { list.appendChild(buildRow(item)); });
        var open = list.querySelector('.nfx-open');
        if (open) { open.scrollIntoView({ block: 'nearest' }); }
    }

    // ---- Ciclo: detecta el reproductor y mantiene la sesión al día ----
    function tick() {
        var page = osdPage();
        if (!page || !ready()) {
            if (state.panel) { closePanel(); }
            return;
        }
        if (Date.now() - state.lastFetch > 5000) {
            state.lastFetch = Date.now();
            refreshSession().then(function () {
                syncButton(page);
                updateTime();
                var cur = nowPlaying();
                if (state.panel && cur && state.shownFor && cur.Id !== state.shownFor) { openPanel(); }
            });
        } else {
            syncButton(page);
        }
    }

    setInterval(tick, 1000);
})();
