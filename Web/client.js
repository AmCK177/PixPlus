/* PixPlus: loader + Media Bar (código propio). */
(function () {
    'use strict';
    if (window.__nfxPlus) { return; }
    window.__nfxPlus = true;

    var script = document.currentScript;
    var base = script && script.src ? script.src.replace(/client\.js(\?.*)?$/, '') : '../NetflixPlus/';
    // Idioma de la interfaz de Jellyfin (se guarda en localStorage como 'language'); si no hay, el del navegador.
    function uiLang() {
        var l = '';
        try { l = localStorage.getItem('language') || ''; } catch (e) { /* sin acceso */ }
        if (!l) { l = document.documentElement.lang || navigator.language || 'en'; }
        return String(l).toLowerCase();
    }
    var es = uiLang().indexOf('es') === 0;
    var T = es
        ? { play: 'Reproducir', info: 'Más información', fav: 'Favoritos', prev: 'Anterior', next: 'Siguiente', go: 'Ir a ', seasons: 'temporadas', season: 'temporada' }
        : { play: 'Play', info: 'More info', fav: 'Favorite', prev: 'Previous', next: 'Next', go: 'Go to ', seasons: 'seasons', season: 'season' };

    T.genres = es ? 'Géneros' : 'Genres';
    T.all = es ? 'Todos' : 'All';
    T.movies = es ? 'Películas' : 'Movies';
    T.series = 'Series';
    T.sortAz = es ? 'A\u2013Z' : 'A\u2013Z';
    T.sortAdded = es ? 'Recién añadidos' : 'Recently added';
    T.sortRating = es ? 'Mejor valoradas' : 'Top rated';
    T.sortRecent = es ? 'Más recientes' : 'Newest releases';
    T.sortRandom = es ? 'Aleatorio' : 'Random';
    T.titles = es ? 'títulos' : 'titles';
    T.title1 = es ? 'título' : 'title';
    T.empty = es ? 'No hay contenido para este género.' : 'Nothing in this genre.';
    T.more = es ? 'Ver más\u2026' : 'Show more\u2026';
    T.less = es ? 'Ver menos' : 'Show less';
    T.top = es ? 'Top' : 'Top';
    T.today = es ? 'de hoy' : 'today';
    T.news = es ? 'Novedades' : 'New';
    T.newWeek = es ? 'Esta semana' : 'This week';
    T.newMonth = es ? 'Este mes' : 'This month';
    T.newEmpty = es ? 'No hay novedades recientes.' : 'Nothing new lately.';
    T.badgeNew = es ? 'Nuevo' : 'New';
    T.badgeNewEp = es ? 'Nuevo episodio' : 'New episode';
    T.skipIntro = es ? 'Saltar intro' : 'Skip intro';
    T.skipRecap = es ? 'Saltar resumen' : 'Skip recap';
    T.skipPreview = es ? 'Saltar avance' : 'Skip preview';
    T.skipAd = es ? 'Saltar anuncio' : 'Skip ad';
    T.skipCredits = es ? 'Saltar créditos' : 'Skip credits';
    T.nextEp = es ? 'Siguiente episodio' : 'Next episode';
    T.who = es ? '¿Quién está viendo?' : "Who's watching?";

    // Iconos Material Design (Apache 2.0)
    var ICONS = {
        play: 'M8 5v14l11-7z',
        info: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
        heart: 'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z',
        apps: 'M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z',
        close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
        star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
        skip: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
        chevL: 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
        chevR: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
        heartOn: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
    };

    var SELECTORS = ['#homeTab .sections', '.homePage .homeSectionsContainer', '.homePage .sections', '#indexPage .pageTabContent'];
    var cfg = null;
    var gSel = null;             // ID del género elegido en el panel (null = todos)
    var gSelName = null;
    var gType = 'Movie,Series';
    var gSort = 'random';   // por defecto, orden al azar cada vez que se elige un género
    var genreList = null;        // promesa con la lista de géneros
    var ui = null;               // panel de géneros (integrado en la página de inicio)
    var pillsOpen = false;       // lista de géneros desplegada (Ver más)
    var gridToken = 0;
    var gridObserver = null;
    var mounting = false;
    var debounce = null;

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) { node.className = cls; }
        if (text) { node.textContent = text; }
        return node;
    }

    function icon(name) {
        var NS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '24');
        svg.setAttribute('height', '24');
        svg.setAttribute('aria-hidden', 'true');
        var path = document.createElementNS(NS, 'path');
        path.setAttribute('d', ICONS[name]);
        path.setAttribute('fill', 'currentColor');
        svg.appendChild(path);
        return svg;
    }

    // Inicio y Favoritos comparten la misma dirección (#/home.html). Antes, el plugin tomaba Favoritos como Inicio
    // y le metía sus secciones (Top 10, "Porque viste", etc.) dentro de su contenido, lo que dejaba la lista vacía.
    // Ahora solo cuenta como inicio cuando la pestaña activa es la de índice 0 (Inicio).
    function isHome() {
        return /^#\/(home(\.html)?)?(\?|$)/.test(location.hash);
    }

    function visible(node) {
        return node && node.getClientRects().length > 0;
    }

    function findHost() {
        for (var i = 0; i < SELECTORS.length; i++) {
            var nodes = document.querySelectorAll(SELECTORS[i]);
            for (var j = 0; j < nodes.length; j++) {
                if (visible(nodes[j])) { return nodes[j]; }
            }
        }
        return null;
    }

    // Historial de títulos ya mostrados (persistente) para que no se repitan hasta agotar la biblioteca.
    var SEEN_KEY = 'nfx-seen-v1';
    var seen = (function () {
        try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch (e) { return new Set(); }
    })();
    var saveTimer = null;

    function persistSeen() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
            try { localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(seen).slice(-6000))); } catch (e) { /* sin almacenamiento */ }
        }, 500);
    }

    function markSeen(id) {
        if (!seen.has(id)) { seen.add(id); persistSeen(); }
    }

    function resetSeen(keep) {
        seen.clear();
        keep.forEach(function (id) { seen.add(id); });
        persistSeen();
    }

    function fetchBatch(want, exclude, attempt) {
        attempt = attempt || 0;
        var api = window.ApiClient;
        return api.getItems(api.getCurrentUserId(), {
            IncludeItemTypes: 'Movie,Series',
            Recursive: true,
            SortBy: 'Random',
            Limit: 60,
            ImageTypes: 'Backdrop',
            HasOverview: true,
            Fields: 'Overview,Genres,ChildCount',
            EnableUserData: true,
            EnableImageTypes: 'Backdrop,Logo'
        }).then(function (res) {
            var items = (res.Items || []).filter(function (i) {
                return i.BackdropImageTags && i.BackdropImageTags.length;
            });
            var fresh = items.filter(function (i) { return !seen.has(i.Id) && !exclude.has(i.Id); });
            if (!fresh.length && items.length) {
                if (attempt < 2) { return fetchBatch(want, exclude, attempt + 1); }
                // Se acabó el contenido nuevo: se reinicia el historial y se vuelve a empezar.
                resetSeen(Array.from(exclude));
                fresh = items.filter(function (i) { return !exclude.has(i.Id); });
                if (!fresh.length) { fresh = items; }
            }
            return fresh.slice(0, want);
        });
    }

    function durationOf(item) {
        if (item.Type === 'Series' && item.ChildCount) {
            return item.ChildCount + ' ' + (item.ChildCount === 1 ? T.season : T.seasons);
        }
        if (item.RunTimeTicks) {
            var m = Math.round(item.RunTimeTicks / 600000000);
            var h = Math.floor(m / 60);
            return h ? h + 'h ' + (m % 60) + 'm' : m + 'm';
        }
        return '';
    }

    function buildMeta(item) {
        var box = el('div', 'nfx-meta');
        if (item.ProductionYear) { box.appendChild(el('span', '', String(item.ProductionYear))); }
        if (item.CommunityRating) { box.appendChild(el('span', 'nfx-star', '\u2605 ' + item.CommunityRating.toFixed(1))); }
        if (typeof item.CriticRating === 'number') {
            var rt = el('span', 'nfx-rt');
            rt.appendChild(el('i', 'nfx-rt-dot ' + (item.CriticRating >= 60 ? 'nfx-fresh' : 'nfx-rotten')));
            rt.appendChild(document.createTextNode(Math.round(item.CriticRating) + '%'));
            box.appendChild(rt);
        }
        var dur = durationOf(item);
        if (dur) { box.appendChild(el('span', '', dur)); }
        if (item.Genres && item.Genres.length) { box.appendChild(el('span', '', item.Genres.slice(0, 2).join(' \u00B7 '))); }
        if (item.OfficialRating) { box.appendChild(el('span', 'nfx-badge', item.OfficialRating)); }
        return box;
    }

    function openDetails(item) {
        location.hash = '#/details?id=' + encodeURIComponent(item.Id) + '&serverId=' + encodeURIComponent(item.ServerId);
    }

    // Abre la ficha y pulsa su botón de reproducir cuando ya es la del título elegido.
    function playItem(item) {
        openDetails(item);
        var tries = 0;
        var poll = setInterval(function () {
            tries++;
            var page = document.querySelector('#itemDetailPage:not(.hide)');
            var btn = page && page.querySelector('.btnPlay:not(.hide)');
            var ready = btn && !btn.disabled && location.hash.indexOf(item.Id) !== -1 &&
                page.textContent.indexOf(item.Name) !== -1;
            if (ready) {
                clearInterval(poll);
                btn.click();
            } else if (tries > 60) {
                clearInterval(poll);
            }
        }, 150);
    }

    function setFavorite(item, on) {
        var api = window.ApiClient;
        var uid = api.getCurrentUserId();
        if (typeof api.updateFavoriteStatus === 'function') {
            return api.updateFavoriteStatus(uid, item.Id, on);
        }
        return api.ajax({
            type: on ? 'POST' : 'DELETE',
            url: api.getUrl('Users/' + uid + '/FavoriteItems/' + item.Id),
            dataType: 'json'
        });
    }

    function build(firstItems) {
        var api = window.ApiClient;
        var DOTS = 5;
        var bar = el('div', 'nfx-mediabar');
        bar.id = 'nfx-mediabar';
        var track = el('div', 'nfx-slides');
        bar.appendChild(track);

        var slides = [];
        var ids = new Set();
        var dots = [];
        var current = 0;
        var paused = false;
        var timer = null;
        var loading = null;

        function imageOf(item, type, width) {
            var tag = type === 'Logo' ? (item.ImageTags || {}).Logo : item.BackdropImageTags[0];
            if (!tag) { return null; }
            return api.getImageUrl(item.Id, { type: type, maxWidth: width, tag: tag, quality: 80 });
        }

        function makeSlide(item) {
            item.UserData = item.UserData || {};
            var node = el('div', 'nfx-slide');
            var bg = el('div', 'nfx-bg');
            bg.dataset.bg = imageOf(item, 'Backdrop', 1920);
            node.appendChild(bg);
            var info = el('div', 'nfx-info');

            var logo = imageOf(item, 'Logo', 700);
            if (logo) {
                var img = el('img', 'nfx-logo');
                img.src = logo;
                img.alt = item.Name;
                info.appendChild(img);
            } else {
                info.appendChild(el('h2', 'nfx-title', item.Name));
            }
            info.appendChild(el('div', 'nfx-rule'));
            info.appendChild(buildMeta(item));
            info.appendChild(el('p', 'nfx-overview', item.Overview));

            var actions = el('div', 'nfx-actions');

            var play = el('button', 'nfx-btn-play');
            play.type = 'button';
            play.appendChild(icon('play'));
            play.appendChild(el('span', '', T.play));
            play.addEventListener('click', function () { playItem(item); });

            var more = el('button', 'nfx-btn-icon');
            more.type = 'button';
            more.title = T.info;
            more.setAttribute('aria-label', T.info);
            more.appendChild(icon('info'));
            more.addEventListener('click', function () { openDetails(item); });

            var fav = el('button', 'nfx-btn-icon nfx-fav');
            fav.type = 'button';
            fav.title = T.fav;
            fav.setAttribute('aria-label', T.fav);
            var paintFav = function () {
                var on = !!item.UserData.IsFavorite;
                fav.classList.toggle('nfx-on', on);
                fav.replaceChildren(icon(on ? 'heartOn' : 'heart'));
            };
            paintFav();
            fav.addEventListener('click', function () {
                var on = !item.UserData.IsFavorite;
                item.UserData.IsFavorite = on;
                paintFav();
                Promise.resolve(setFavorite(item, on)).catch(function () {
                    item.UserData.IsFavorite = !on;
                    paintFav();
                });
            });

            actions.appendChild(play);
            actions.appendChild(more);
            actions.appendChild(fav);
            info.appendChild(actions);
            node.appendChild(info);
            return { item: item, node: node, bg: bg };
        }

        function append(list) {
            list.forEach(function (item) {
                if (ids.has(item.Id)) { return; }
                ids.add(item.Id);
                var s = makeSlide(item);
                track.appendChild(s.node);
                slides.push(s);
            });
        }

        function ensureImage(i) {
            var s = slides[i];
            if (s && !s.bg.style.backgroundImage) {
                s.bg.style.backgroundImage = 'url("' + s.bg.dataset.bg + '")';
            }
        }

        function more() {
            if (loading) { return loading; }
            loading = fetchBatch(8, ids).then(append).catch(function () { /* se reintenta luego */ }).then(function () {
                loading = null;
            });
            return loading;
        }

        function trim() {
            if (current > 30) {
                slides.splice(0, 10).forEach(function (s) { s.node.remove(); });
                current -= 10;
            }
        }

        function show(i) {
            current = i;
            ensureImage(i);
            ensureImage(i + 1);
            slides.forEach(function (s, k) { s.node.classList.toggle('nfx-active', k === i); });
            dots.forEach(function (d, k) { d.classList.toggle('nfx-active', k === i % DOTS); });
            markSeen(slides[i].item.Id);
            trim();
            if (slides.length - current <= 3) { more(); }
        }

        function go(delta) {
            var target = current + delta;
            if (target < 0) { return; }
            if (target < slides.length) { show(target); return; }
            more().then(function () { show(target < slides.length ? target : 0); });
        }

        function schedule() {
            clearTimeout(timer);
            timer = setTimeout(function () {
                if (!bar.isConnected) { return; }
                if (!paused && !document.hidden && visible(bar)) { go(1); }
                schedule();
            }, (cfg.mediaBarIntervalSeconds || 9) * 1000);
        }

        var prev = el('button', 'nfx-nav nfx-prev', '\u2039');
        prev.type = 'button';
        prev.setAttribute('aria-label', T.prev);
        prev.addEventListener('click', function () { go(-1); schedule(); });
        var next = el('button', 'nfx-nav nfx-next', '\u203A');
        next.type = 'button';
        next.setAttribute('aria-label', T.next);
        next.addEventListener('click', function () { go(1); schedule(); });

        var dotBox = el('div', 'nfx-dots');
        for (var k = 0; k < DOTS; k++) {
            (function (idx) {
                var d = el('button', 'nfx-dot');
                d.type = 'button';
                d.setAttribute('aria-label', String(idx + 1));
                d.addEventListener('click', function () { go(idx - (current % DOTS)); schedule(); });
                dotBox.appendChild(d);
                dots.push(d);
            })(k);
        }

        bar.appendChild(prev);
        bar.appendChild(next);
        bar.appendChild(dotBox);
        bar.addEventListener('mouseenter', function () { paused = true; });
        bar.addEventListener('mouseleave', function () { paused = false; });

        // Deslizar: cambia de diapositiva y NO deja que Jellyfin cambie de pestaña (Inicio/Favoritos).
        var sx = 0, sy = 0, tracking = false;
        bar.addEventListener('touchstart', function (e) {
            e.stopPropagation();
            var t = e.touches[0];
            sx = t.clientX; sy = t.clientY; tracking = true; paused = true;
        }, { passive: true });
        bar.addEventListener('touchmove', function (e) { e.stopPropagation(); }, { passive: true });
        bar.addEventListener('touchend', function (e) {
            e.stopPropagation();
            paused = false;
            if (!tracking) { return; }
            tracking = false;
            var t = e.changedTouches[0];
            var dx = t.clientX - sx;
            var dy = t.clientY - sy;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
                go(dx < 0 ? 1 : -1);
                schedule();
            }
        }, { passive: true });
        bar.addEventListener('touchcancel', function (e) {
            e.stopPropagation();
            tracking = false;
            paused = false;
        }, { passive: true });

        append(firstItems);
        show(0);
        schedule();
        return bar;
    }

    // ---------- Géneros ----------
    var SORTS = {
        az: { by: 'SortName', order: 'Ascending', label: 'sortAz' },
        added: { by: 'DateCreated,SortName', order: 'Descending', label: 'sortAdded' },
        rating: { by: 'CommunityRating,SortName', order: 'Descending', label: 'sortRating' },
        recent: { by: 'PremiereDate,SortName', order: 'Descending', label: 'sortRecent' },
        random: { by: 'Random', order: 'Ascending', label: 'sortRandom' }
    };

    // Géneros con su ID: el panel filtra por ID, no por nombre (así "Action & Adventure", "Kids", etc. sí coinciden).
    var genreItemsP = null;
    function loadGenreItems() {
        if (genreItemsP) { return genreItemsP; }
        var api = window.ApiClient;
        genreItemsP = Promise.resolve(api.ajax({
            type: 'GET',
            url: api.getUrl('Genres', {
                UserId: api.getCurrentUserId(),
                IncludeItemTypes: 'Movie,Series',
                SortBy: 'SortName',
                Recursive: true
            }),
            dataType: 'json'
        })).then(function (res) {
            return (res.Items || []).map(function (g) { return { name: g.Name, id: g.Id }; }).filter(function (g) { return g.name && g.id; });
        }).catch(function () {
            genreItemsP = null;
            return [];
        });
        return genreItemsP;
    }

    function loadGenres() {
        if (genreList) { return genreList; }
        var api = window.ApiClient;
        genreList = Promise.resolve(api.ajax({
            type: 'GET',
            url: api.getUrl('Genres', {
                UserId: api.getCurrentUserId(),
                IncludeItemTypes: 'Movie,Series',
                SortBy: 'SortName',
                Recursive: true
            }),
            dataType: 'json'
        })).then(function (res) {
            return (res.Items || []).map(function (g) { return g.Name; }).filter(Boolean);
        }).catch(function () {
            genreList = null;
            return [];
        });
        return genreList;
    }

    function gridCard(item) {
        var api = window.ApiClient;
        var tag = item.ImageTags && item.ImageTags.Primary;
        var card = el('div', 'card portraitCard card-hoverable');
        card.dataset.id = item.Id;
        card.dataset.type = item.Type;
        var box = el('div', 'cardBox cardBox-bottompadded');
        var scal = el('div', 'cardScalable');
        scal.appendChild(el('div', 'cardPadder cardPadder-portrait'));
        var a = el('a', 'cardImageContainer coveredImage cardContent');
        a.href = '#/details?id=' + encodeURIComponent(item.Id) + '&serverId=' + encodeURIComponent(item.ServerId);
        if (tag) {
            a.style.backgroundImage = 'url("' + api.getImageUrl(item.Id, { type: 'Primary', maxWidth: 400, tag: tag, quality: 90 }) + '")';
        } else {
            a.classList.add('defaultCardBackground');
            a.appendChild(el('span', 'material-icons cardImageIcon ' + (item.Type === 'Series' ? 'tv' : 'movie')));
        }
        scal.appendChild(a);
        box.appendChild(scal);
        var first = el('div', 'cardText cardTextCentered cardText-first');
        first.appendChild(el('bdi', '', item.Name));
        box.appendChild(first);
        if (item.ProductionYear) {
            var second = el('div', 'cardText cardTextCentered cardText-secondary');
            second.appendChild(el('bdi', '', String(item.ProductionYear)));
            box.appendChild(second);
        }
        card.appendChild(box);
        return card;
    }

    // Panel de géneros: vive DENTRO de la página de inicio y funciona como una tercera sección
    // (Inicio / Favoritos / Géneros). No es una capa superpuesta.
    function buildPanel(page, api) {
        var root = el('div', 'nfx-gpanel');
        root.id = 'nfx-genres';
        var inner = el('div', 'nfx-ginner');

        var pills = el('div', 'nfx-gpills');
        var more = el('button', 'nfx-gpill nfx-gmore', T.more);
        more.type = 'button';
        more.hidden = true;
        inner.appendChild(pills);

        var head = el('div', 'nfx-ghead');
        var count = el('span', 'nfx-gcount', '');
        head.appendChild(count);
        var controls = el('div', 'nfx-gcontrols');
        var tabs = el('div', 'nfx-gtabs');
        var tabBtns = [];
        [['Movie,Series', T.all], ['Movie', T.movies], ['Series', T.series]].forEach(function (t) {
            var b = el('button', 'nfx-gtab', t[1]);
            b.type = 'button';
            b.dataset.type = t[0];
            b.addEventListener('click', function () {
                if (gType === t[0]) { return; }
                gType = t[0];
                paintTabs();
                startGrid();
            });
            tabs.appendChild(b);
            tabBtns.push(b);
        });
        controls.appendChild(tabs);
        var sel = el('select', 'nfx-gsort');
        sel.setAttribute('aria-label', 'Sort');
        Object.keys(SORTS).forEach(function (k) {
            var o = el('option', '', T[SORTS[k].label]);
            o.value = k;
            sel.appendChild(o);
        });
        sel.value = gSort;
        sel.addEventListener('change', function () { gSort = sel.value; startGrid(); });
        controls.appendChild(sel);
        head.appendChild(controls);
        inner.appendChild(head);

        var list = el('div', 'itemsContainer vertical-wrap nfx-glist');
        inner.appendChild(list);
        var status = el('div', 'nfx-gstatus');
        inner.appendChild(status);
        var sentinel = el('div', 'nfx-gsentinel');
        inner.appendChild(sentinel);
        root.appendChild(inner);
        page.appendChild(root);

        // Los gestos dentro del panel no deben cambiar de pestaña.
        ['touchstart', 'touchmove', 'touchend'].forEach(function (n) {
            root.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true });
        });

        function paintTabs() {
            tabBtns.forEach(function (b) { b.classList.toggle('nfx-on', b.dataset.type === gType); });
        }

        // Muestra solo dos líneas de géneros y un botón "Ver más…" al final de la segunda.
        function layout() {
            if (!root.getClientRects().length) { return; }
            var items = Array.prototype.slice.call(pills.querySelectorAll('.nfx-gpill:not(.nfx-gmore)'));
            if (!items.length) { return; }
            items.forEach(function (i) { i.hidden = false; });
            more.hidden = true;
            if (pillsOpen) {
                more.textContent = T.less;
                more.hidden = false;
                return;
            }
            var tops = [];
            items.forEach(function (i) { if (tops.indexOf(i.offsetTop) < 0) { tops.push(i.offsetTop); } });
            tops.sort(function (x, y) { return x - y; });
            if (tops.length <= 2) { return; }
            var limit = tops[1];
            more.textContent = T.more;
            more.hidden = false;
            items.forEach(function (i) { if (i.offsetTop > limit) { i.hidden = true; } });
            var vis = items.filter(function (i) { return !i.hidden; });
            var guard = 0;
            while (more.offsetTop > limit && vis.length > 1 && guard++ < 80) { vis.pop().hidden = true; }
            var chosen = pills.querySelector('.nfx-gpill.nfx-on');
            if (chosen && chosen.hidden) { pillsOpen = true; layout(); }
        }

        more.addEventListener('click', function () { pillsOpen = !pillsOpen; layout(); });

        function paintPills(genres) {
            pills.replaceChildren();
            var all = el('button', 'nfx-gpill' + (!gSel ? ' nfx-on' : ''), T.all);
            all.type = 'button';
            all.addEventListener('click', function () { gSel = null; gSelName = null; paintPills(genres); startGrid(); });
            pills.appendChild(all);
            genres.forEach(function (g) {
                var b = el('button', 'nfx-gpill' + (g.id === gSel ? ' nfx-on' : ''), g.name);
                b.type = 'button';
                b.addEventListener('click', function () { gSel = g.id; gSelName = g.name; paintPills(genres); startGrid(); });
                pills.appendChild(b);
            });
            pills.appendChild(more);
            layout();
        }

        function startGrid() {
            var myToken = ++gridToken;
            if (gridObserver) { gridObserver.disconnect(); gridObserver = null; }
            list.replaceChildren();
            status.textContent = '';
            var genreId = gSel;
            var genreName = gSelName;
            var S2 = SORTS[gSort];
            var api = window.ApiClient;
            var uid = api.getCurrentUserId();
            var pos = 0, all = null, busy = false, finished = false;
            var shown = new Set();
            count.textContent = genreName || T.all;

            // Tipos según la pestaña (Todo / Películas / Series), en consultas separadas para que ningún tipo se pierda.
            function typesNow() {
                return gType === 'Movie' ? ['Movie'] : (gType === 'Series' ? ['Series'] : ['Movie', 'Series']);
            }

            // Reúne TODOS los títulos de la selección. Se consulta biblioteca por biblioteca (como lo hace
            // la página de género de cada biblioteca, que sí muestra películas), por ID de género y por nombre.
            function fetchAll() {
                var fields = 'SortName,DateCreated,CommunityRating,PremiereDate,PrimaryImageAspectRatio,ProductionYear';
                return Promise.resolve(api.getUserViews({}, uid)).then(function (views) {
                    var libs = ((views && views.Items) || []).map(function (v) { return v.Id; }).filter(Boolean);
                    return libs.length ? libs : [null];
                }).catch(function () { return [null]; }).then(function (libs) {
                    var reqs = [];
                    libs.forEach(function (lib) {
                        typesNow().forEach(function (t) {
                            var base = { IncludeItemTypes: t, Recursive: true, Fields: fields, Limit: 5000,
                                EnableImageTypes: 'Primary', ImageTypeLimit: 1 };
                            if (lib) { base.ParentId = lib; }
                            if (!genreId) { reqs.push(base); return; }
                            reqs.push(Object.assign({}, base, { GenreIds: genreId }));
                            reqs.push(Object.assign({}, base, { Genres: genreName }));
                        });
                    });
                    return Promise.all(reqs.map(function (q) {
                        return Promise.resolve(api.getItems(uid, q)).then(function (r) { return r.Items || []; })
                            .catch(function () { return []; });
                    }));
                }).then(function (lists) {
                    var map = {};
                    lists.forEach(function (l) { l.forEach(function (i) { map[i.Id] = i; }); });
                    return Object.keys(map).map(function (k) { return map[k]; });
                });
            }

            // Orden: al azar (por defecto) o el elegido en el menú, todo en el navegador.
            function sortAll(items) {
                if (gSort === 'random') {
                    for (var i = items.length - 1; i > 0; i--) {
                        var j = Math.floor(Math.random() * (i + 1));
                        var t = items[i]; items[i] = items[j]; items[j] = t;
                    }
                    return items;
                }
                var cmp = {
                    az: function (x, y) { return String(x.SortName || x.Name || '').localeCompare(String(y.SortName || y.Name || '')); },
                    added: function (x, y) { return String(y.DateCreated || '').localeCompare(String(x.DateCreated || '')); },
                    rating: function (x, y) { return (y.CommunityRating || 0) - (x.CommunityRating || 0); },
                    recent: function (x, y) { return String(y.PremiereDate || '').localeCompare(String(x.PremiereDate || '')); }
                }[gSort];
                return cmp ? items.sort(cmp) : items;
            }

            function paintCount() {
                if (!all) { return; }
                count.textContent = (genreName || T.all) + ' \u00B7 ' + all.length + ' ' + (all.length === 1 ? T.title1 : T.titles);
            }

            function loadMore() {
                if (busy || finished || myToken !== gridToken || !root.isConnected) { return; }
                busy = true;
                status.textContent = '\u2026';
                var job = all ? Promise.resolve(all) : fetchAll().then(function (items) {
                    all = sortAll(items);
                    return all;
                });
                job.then(function (items) {
                    if (myToken !== gridToken) { return; }
                    var chunk = items.slice(pos, pos + 48);
                    pos += chunk.length;
                    chunk.forEach(function (item) {
                        if (shown.has(item.Id)) { return; }
                        shown.add(item.Id);
                        list.appendChild(gridCard(item));
                    });
                    if (pos >= items.length) { finished = true; }
                    paintCount();
                    status.textContent = (!items.length) ? T.empty : '';
                }).catch(function (err) {
                    console.warn('[PixPlus] géneros:', err);
                    finished = true;
                    status.textContent = '';
                }).then(function () {
                    busy = false;
                    if (!finished && gridObserver && myToken === gridToken) {
                        gridObserver.unobserve(sentinel);
                        gridObserver.observe(sentinel);
                    }
                });
            }

            if ('IntersectionObserver' in window) {
                gridObserver = new IntersectionObserver(function (entries) {
                    if (entries[0].isIntersecting) { loadMore(); }
                }, { rootMargin: '800px 0px' });
                gridObserver.observe(sentinel);
            }
            loadMore();
        }

        paintPills([]);
        startGrid();
        loadGenreItems().then(function (genres) { if (root.isConnected) { paintPills(genres); } });
        return { root: root, layout: layout };
    }

    function scrollToTop() {
        try {
            var sc = document.scrollingElement || document.documentElement;
            sc.scrollTop = 0;
            var m = document.querySelector('.mainAnimatedPages');
            if (m) { m.scrollTop = 0; }
        } catch (e) { /* sin acción */ }
    }

    function hideGenres() {   // cierra Géneros o Novedades
        document.documentElement.classList.remove('nfx-genres-open', 'nfx-news-open');
        var tb = document.getElementById('nfx-tabbtn');
        if (tb) { tb.classList.remove('nfx-on'); }
        var nb = document.getElementById('nfx-newsbtn');
        if (nb) { nb.classList.remove('nfx-on'); }
    }

    function homePage() { return document.querySelector('#indexPage, .homePage'); }


    function showGenres() {
        var api = window.ApiClient;
        if (!api || !api.getCurrentUserId || !api.getCurrentUserId()) { return; }
        var page = document.querySelector('#indexPage, .homePage');
        if (!page) { return; }
        if (!ui || !ui.root.isConnected || ui.root.parentNode !== page) {
            if (ui && ui.root.parentNode) { ui.root.remove(); }
            ui = buildPanel(page, api);
        }
        document.documentElement.classList.add('nfx-genres-open');
        var tb = document.getElementById('nfx-tabbtn');
        if (tb) { tb.classList.add('nfx-on'); }
        scrollToTop();
        ui.layout();
    }

    // Pestaña "Novedades": lo agregado esta semana y este mes


    var tabEventsBound = false;
    var resizeTimer = null;

    function makeTabButton(id, label, iconName, handler) {
        var b = el('button', 'nfx-tabbtn');
        b.id = id;
        b.type = 'button';
        b.appendChild(icon(iconName));
        b.appendChild(el('span', '', label));
        b.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            handler();
        });
        return b;
    }

    // Botones "Géneros" y "Novedades" en la barra superior, junto a Inicio / Favoritos.
    function mountTabButton() {
        var existing = document.getElementById('nfx-tabbtn');
        if (!isHome()) {
            if (existing) { existing.remove(); }
            hideGenres();
            return;
        }
        var slider = document.querySelector('.headerTabs .emby-tabs-slider');
        if (!slider || !visible(slider)) { return; }
        if (existing && existing.parentNode === slider) { return; }
        if (existing) { existing.remove(); }
        hideGenres();

        var b = el('button', 'nfx-tabbtn');
        b.id = 'nfx-tabbtn';
        b.type = 'button';
        b.appendChild(icon('apps'));
        b.appendChild(el('span', '', T.genres));
        b.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            showGenres();
        });
        slider.appendChild(b);

        // Al tocar Inicio o Favoritos (o cambiar de pestaña) se sale de Géneros.
        slider.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('.emby-tab-button')) { hideGenres(); }
        }, true);
        if (!tabEventsBound) {
            tabEventsBound = true;
            document.addEventListener('tabchange', hideGenres, true);
            window.addEventListener('resize', function () {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(function () {
                    if (ui && document.documentElement.classList.contains('nfx-genres-open')) { ui.layout(); }
                }, 150);
            });
        }
    }

    // ---------- Etiquetas "Nuevo" / "Nuevo episodio" ----------
    var newDataCache = null;
    var newLabels = null;
    var newLabelsLoading = false;

    // Lo último agregado (películas, series y episodios) de los últimos 30 días.
    function loadNewData(api) {
        var now = Date.now();
        if (newDataCache && now - newDataCache.at < 600000) { return newDataCache.promise; }
        var uid = api.getCurrentUserId();
        var common = { Recursive: true, SortBy: 'DateCreated', SortOrder: 'Descending',
            Fields: 'DateCreated,PrimaryImageAspectRatio', ImageTypeLimit: 1, EnableImageTypes: 'Primary' };
        function q(types, limit) {
            var o = { IncludeItemTypes: types, Limit: limit };
            Object.keys(common).forEach(function (k) { o[k] = common[k]; });
            return Promise.resolve(api.getItems(uid, o));
        }
        var promise = Promise.all([q('Movie,Series', 150), q('Episode', 300)]).then(function (r) {
            var cutoff = now - 30 * 86400000;
            var entries = [];
            var labels = {};
            var byId = {};
            (r[0].Items || []).forEach(function (i) {
                var t = Date.parse(i.DateCreated);
                if (!(t >= cutoff)) { return; }
                var e = { item: i, date: t, label: 'new' };
                entries.push(e);
                byId[i.Id] = e;
                labels[i.Id] = { t: t, label: 'new' };
            });
            var latest = {};
            (r[1].Items || []).forEach(function (ep) {
                var t = Date.parse(ep.DateCreated);
                if (!(t >= cutoff) || !ep.SeriesId) { return; }
                labels[ep.Id] = { t: t, label: 'newep' };
                if (!latest[ep.SeriesId] || t > latest[ep.SeriesId].t) { latest[ep.SeriesId] = { t: t, ep: ep }; }
            });
            Object.keys(latest).forEach(function (sid) {
                if (byId[sid]) { return; }   // la serie entera es nueva: ya cuenta como "Nuevo"
                var l = latest[sid];
                entries.push({
                    item: { Id: sid, ServerId: l.ep.ServerId, Type: 'Series', Name: l.ep.SeriesName,
                        ImageTags: l.ep.SeriesPrimaryImageTag ? { Primary: l.ep.SeriesPrimaryImageTag } : {} },
                    date: l.t,
                    label: 'newep'
                });
                labels[sid] = { t: l.t, label: 'newep' };
            });
            entries.sort(function (a, b) { return b.date - a.date; });
            return { entries: entries, labels: labels };
        });
        newDataCache = { at: now, promise: promise };
        promise.catch(function () { newDataCache = null; });
        return promise;
    }

    function newLabelFor(id) {
        var l = newLabels && newLabels[id];
        if (!l) { return null; }
        var days = Math.max(1, Math.min(30, parseInt(cfg.newBadgeDays, 10) || 7));
        if (Date.now() - l.t > days * 86400000) { return null; }
        return l.label === 'new' ? T.badgeNew : T.badgeNewEp;
    }

    function decorateCards() {
        if (cfg.enableNewBadges === false) { return; }
        var api = window.ApiClient;
        if (!api || !api.getCurrentUserId || !api.getCurrentUserId()) { return; }
        if (!newLabels) {
            if (!newLabelsLoading) {
                newLabelsLoading = true;
                loadNewData(api).then(function (d) {
                    newLabels = d.labels;
                    newLabelsLoading = false;
                    decorateCards();
                }).catch(function () { newLabelsLoading = false; });
            }
            return;
        }
        var nodes = document.querySelectorAll('.card[data-id]:not([data-nfx-b]), .nfx-t10-item[data-id]:not([data-nfx-b])');
        Array.prototype.forEach.call(nodes, function (n) {
            n.dataset.nfxB = '1';
            var label = newLabelFor(n.dataset.id);
            if (!label) { return; }
            var host = n.querySelector('.cardScalable') || n.querySelector('.nfx-t10-poster');
            if (host) { host.appendChild(el('span', 'nfx-newtag', label)); }
        });
    }

    // ---------- Top 10 del día (por género), repetido cada N filas de "Reciente en..." ----------
    var top10Busy = false;
    var top10Cache = null;
    var homePrefsPromise = null;

    function todayIndex() {
        var d = new Date();
        return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
    }

    function top10Count() { return Math.max(1, Math.min(10, parseInt(cfg.top10Count, 10) || 1)); }
    function top10Every() { return Math.max(1, Math.min(10, parseInt(cfg.top10Every, 10) || 3)); }

    function top10Key() {
        return todayIndex() + '|' + (cfg.top10Source === 'critics' ? 'critics' : 'community') + '|' + top10Count();
    }

    // Géneros por orden alfabético. Cada día se avanza "count" posiciones, así todos los Top 10 cambian
    // cada 24 horas y nunca se repite un género dentro del mismo día. Los géneros sin títulos con nota se saltan.
    function fetchTop10List(api) {
        var key = top10Key();
        if (top10Cache && top10Cache.key === key) { return Promise.resolve(top10Cache.data); }
        var count = top10Count();
        var critics = cfg.top10Source === 'critics';
        var field = critics ? 'CriticRating' : 'CommunityRating';
        var hadGenres = false;
        return loadGenres().then(function (names) {
            if (!names.length) { return []; }
            hadGenres = true;
            var L = names.length;
            var base = (todayIndex() * count) % L;
            var out = [];
            function attempt(offset) {
                if (out.length >= count || offset >= L) { return Promise.resolve(out); }
                var genre = names[(base + offset) % L];
                return Promise.resolve(api.getItems(api.getCurrentUserId(), {
                    IncludeItemTypes: 'Movie,Series',
                    Recursive: true,
                    Genres: genre,
                    SortBy: field + ',SortName',
                    SortOrder: 'Descending',
                    Limit: 25,
                    Fields: 'CommunityRating,CriticRating,PrimaryImageAspectRatio',
                    ImageTypeLimit: 1,
                    EnableImageTypes: 'Primary'
                })).then(function (res) {
                    var items = (res.Items || []).filter(function (i) { return i[field] > 0; }).slice(0, 10);
                    if (items.length) { out.push({ genre: genre, items: items }); }
                }).catch(function () { /* se salta este género */ })
                    .then(function () { return attempt(offset + 1); });
            }
            return attempt(0);
        }).then(function (data) {
            if (data.length || hadGenres) { top10Cache = { key: key, data: data }; }
            return data;
        });
    }

    // Orden de secciones del inicio del usuario (se consulta una sola vez).
    function loadHomePrefs(api) {
        if (homePrefsPromise) { return homePrefsPromise; }
        var defaults = ['smalllibrarytiles', 'resume', 'resumeaudio', 'resumebook', 'livetv', 'nextup', 'latestmedia', 'none'];
        homePrefsPromise = Promise.resolve(api.getDisplayPreferences('usersettings', api.getCurrentUserId(), 'emby'))
            .then(function (dp) {
                var cp = (dp && dp.CustomPrefs) || {};
                var res = { nextup: [], latest: [] };
                for (var i = 0; i < 12; i++) {
                    var v = cp['homesection' + i] || defaults[i];
                    if (v === 'nextup') { res.nextup.push(i); }
                    if (v === 'latestmedia') { res.latest.push(i); }
                }
                return res;
            }).catch(function () {
                homePrefsPromise = null;
                return { nextup: [5], latest: [6] };
            });
        return homePrefsPromise;
    }

    // Sección "A continuación": detrás de ella va el primer Top 10.
    function findNextUpNode(host, prefs) {
        for (var k = 0; k < prefs.nextup.length; k++) {
            var node = host.querySelector('.section' + prefs.nextup[k]);
            if (node) { return node; }
        }
        var re = /a continuaci|next up|up next|a seguir|seguinte|prossim|suivant|nächste|nästa/i;
        var titles = host.querySelectorAll('.sectionTitle');
        for (var j = 0; j < titles.length; j++) {
            if (re.test(titles[j].textContent || '')) {
                var sec = titles[j].closest('.verticalSection');
                if (sec) { return sec; }
            }
        }
        var secs = host.querySelectorAll(':scope > .verticalSection');
        return secs.length ? secs[Math.min(2, secs.length - 1)] : null;
    }

    // Filas visibles de "Reciente en ..." (una por biblioteca), en el orden de la pantalla.
    function findRecentRows(host, prefs) {
        var rows = [];
        prefs.latest.forEach(function (i) {
            var c = host.querySelector('.section' + i);
            if (!c) { return; }
            Array.prototype.forEach.call(c.querySelectorAll(':scope > .verticalSection'), function (r) {
                if (r.classList.contains('nfx-top10') || r.classList.contains('hide')) { return; }
                if (r.querySelector('.sectionTitle')) { rows.push(r); }
            });
        });
        if (rows.length) { return rows; }
        // Plan B: por el texto del título
        var re = /reciente|recientemente|recién|recently added|latest|adicionad|ajout|zuletzt|neu hinzu/i;
        Array.prototype.forEach.call(host.querySelectorAll('.verticalSection .sectionTitle'), function (t) {
            if (!re.test(t.textContent || '')) { return; }
            var r = t.closest('.verticalSection');
            if (r && !r.classList.contains('hide') && !r.classList.contains('nfx-top10') && rows.indexOf(r) < 0) { rows.push(r); }
        });
        return rows;
    }

    function top10Item(item, n) {
        var api = window.ApiClient;
        var tag = item.ImageTags && item.ImageTags.Primary;
        var a = el('a', 'nfx-t10-item');
        a.href = '#/details?id=' + encodeURIComponent(item.Id) + '&serverId=' + encodeURIComponent(item.ServerId);
        a.title = item.Name;
        a.dataset.id = item.Id;
        a.setAttribute('aria-label', n + '. ' + item.Name);
        var num = el('span', 'nfx-t10-num' + (n >= 10 ? ' nfx-t10-two' : ''), String(n));
        num.setAttribute('aria-hidden', 'true');
        var poster = el('span', 'nfx-t10-poster');
        if (tag) {
            poster.style.backgroundImage = 'url("' + api.getImageUrl(item.Id, { type: 'Primary', maxWidth: 400, tag: tag, quality: 90 }) + '")';
        } else {
            poster.classList.add('nfx-t10-noimg');
            poster.appendChild(el('span', '', item.Name));
        }
        a.appendChild(num);
        a.appendChild(poster);
        return a;
    }

    function buildTop10(data, slot) {
        var sec = el('div', 'verticalSection nfx-top10');
        sec.dataset.key = top10Key();
        sec.dataset.slot = String(slot);
        var titleBox = el('div', 'sectionTitleContainer sectionTitleContainer-cards padded-left');
        titleBox.appendChild(el('h2', 'sectionTitle sectionTitle-cards',
            T.top + ' ' + data.items.length + ' ' + T.today + ' \u00B7 ' + data.genre));
        sec.appendChild(titleBox);

        var wrap = el('div', 'nfx-t10-wrap');
        var track = el('div', 'nfx-t10-track');
        data.items.forEach(function (item, i) { track.appendChild(top10Item(item, i + 1)); });
        wrap.appendChild(track);
        [['prev', 'chevL', -1], ['next', 'chevR', 1]].forEach(function (d) {
            var b = el('button', 'nfx-t10-arrow nfx-t10-' + d[0]);
            b.type = 'button';
            b.setAttribute('aria-label', d[0] === 'prev' ? T.prev : T.next);
            b.appendChild(icon(d[1]));
            b.addEventListener('click', function () {
                track.scrollBy({ left: d[2] * track.clientWidth * 0.8, behavior: 'smooth' });
            });
            wrap.appendChild(b);
        });
        sec.appendChild(wrap);
        return sec;
    }

    // Coloca los Top 10: el primero tras "A continuación" y uno nuevo después de cada grupo completo de N filas.
    function placeTops(host, list, prefs) {
        var existing = {};
        Array.prototype.forEach.call(host.querySelectorAll('.nfx-top10'), function (n) {
            if (n.dataset.key !== top10Key()) { n.remove(); } else { existing[n.dataset.slot] = n; }
        });
        var every = top10Every();
        var rows = findRecentRows(host, prefs);
        var max = Math.min(list.length, top10Count());
        for (var k = 0; k < max + 12; k++) {
            var node = existing[k];
            var anchor = null;
            if (k < max) {
                anchor = k === 0 ? findNextUpNode(host, prefs) : (rows[k * every - 1] || null);
            }
            if (!anchor || !anchor.isConnected) {
                if (node) { node.remove(); }   // ya no hay filas suficientes para este Top 10
                continue;
            }
            if (node && node.previousElementSibling === anchor) { continue; }
            if (node) { node.remove(); }
            anchor.parentNode.insertBefore(buildTop10(list[k], k), anchor.nextSibling);
        }
    }

    function mountTop10() {
        if (!cfg.enableTop10 || top10Busy || !isHome()) { return; }
        var api = window.ApiClient;
        if (!api || !api.getCurrentUserId || !api.getCurrentUserId()) { return; }
        var host = findHost();
        if (!host) { return; }
        top10Busy = true;
        Promise.all([fetchTop10List(api), loadHomePrefs(api)]).then(function (r) {
            var h = findHost();
            if (!r[0].length || !h || !isHome()) { return; }
            placeTops(h, r[0], r[1]);
        }).catch(function (err) {
            console.warn('[PixPlus] Top 10:', err);
        }).then(function () {
            top10Busy = false;
        });
    }

    // ---------- Saltar intro / créditos / siguiente episodio (marcas de Jellyfin: MediaSegments) ----------
    var skipBtn = null;
    var skipId = null;
    var skipSegs = [];
    var skipCur = null;
    var segCache = {};

    // Botones de salto de otros plugins (Intro Skipper, Jellyfin): se ocultan mientras se ve el de PixPlus, para no mostrar dos.
    var nativeHidden = false;
    function setNativeSkipsHidden(on) {
        var list = document.querySelectorAll('button, a');
        Array.prototype.forEach.call(list, function (b) {
            if (b.id === 'nfx-skip') { return; }
            var t = (b.textContent || '').trim();
            var isSkip = t.length < 40 && /skip (intro|recap|credits|outro|preview|ad)|saltar (intro|resumen|cr[eé]ditos|avance|anuncio)/i.test(t);
            if (!isSkip) { return; }
            if (on) {
                if (b.dataset.nfxHid === undefined) { b.dataset.nfxHid = b.style.display || ''; }
                b.style.display = 'none';
            } else if (b.dataset.nfxHid !== undefined) {
                b.style.display = b.dataset.nfxHid;
                delete b.dataset.nfxHid;
            }
        });
        nativeHidden = on;
    }

    function hideSkip() {
        if (skipBtn) { skipBtn.hidden = true; }
        skipCur = null;
    }

    // Si Intro Skipper está instalado, su botón es el que se usa y el de PixPlus no aparece.
    var introSkipperOn = null;
    var introDetecting = false;
    function detectIntroSkipper(api) {
        if (introDetecting) { return; }
        introDetecting = true;
        Promise.resolve(api.getJSON(api.getUrl('Plugins'))).then(function (list) {
            introSkipperOn = (list || []).some(function (p) { return /intro\s*skipper/i.test(p.Name || ''); });
        }).catch(function () {
            introSkipperOn = false;
        }).then(function () { introDetecting = false; });
    }

    function loadSegments(api, id) {
        if (segCache[id]) { return segCache[id]; }
        segCache[id] = Promise.resolve(api.ajax({
            type: 'GET',
            url: api.getUrl('MediaSegments/' + id),
            dataType: 'json'
        })).then(function (res) { return res.Items || []; })
            .catch(function () { return []; });
        return segCache[id];
    }

    function skipLabel(seg) {
        switch (seg.Type) {
            case 'Intro': return T.skipIntro;
            case 'Recap': return T.skipRecap;
            case 'Preview': return T.skipPreview;
            case 'Commercial': return T.skipAd;
            case 'Outro': return nextTrackButton() ? T.nextEp : T.skipCredits;
            default: return null;
        }
    }

    function skipTick() {
        var api = window.ApiClient;
        if (!api || !api.getUrl) { return; }
        // Interruptor "Botones Saltar intro" apagado: no se muestra nada y se devuelven los botones de otros plugins.
        if (cfg.enableSkipButtons === false) {
            hideSkip();
            if (nativeHidden) { setNativeSkipsHidden(false); }
            return;
        }
        if (introSkipperOn === null) { detectIntroSkipper(api); }
        var v = /^#\/video/i.test(location.hash) ? document.querySelector('video') : null;
        if (!v || introSkipperOn) {
            hideSkip();
            if (nativeHidden) { setNativeSkipsHidden(false); }   // fuera del reproductor: todo vuelve a su estado normal
            return;
        }
        // Dentro del reproductor, los botones de otros plugins se ocultan de forma continua (no solo al mostrar el nuestro),
        // así no aparecen un instante al pulsar "Saltar intro".
        setNativeSkipsHidden(true);
        var m = /\/videos\/([0-9a-f]{32})\//i.exec(v.currentSrc || v.src || '');
        if (!m) { hideSkip(); return; }
        var id = m[1];
        if (id !== skipId) {
            skipId = id;
            skipSegs = [];
            hideSkip();
            loadSegments(api, id).then(function (segs) { if (skipId === id) { skipSegs = segs; } });
        }
        var t = v.currentTime;
        var found = null;
        for (var i = 0; i < skipSegs.length; i++) {
            var sg = skipSegs[i];
            if (t >= sg.StartTicks / 1e7 && t < sg.EndTicks / 1e7 - 0.5 && skipLabel(sg)) { found = sg; break; }
        }
        if (!found) { hideSkip(); return; }
        var btn = ensureSkipButton();
        skipCur = found;
        btn.querySelector('.nfx-skip-label').textContent = skipLabel(found);
        btn.hidden = false;
    }

    // ---------- Pantalla de perfiles ("¿Quién está viendo?") ----------
    function decorateLogin() {
        if (cfg.enableProfilesScreen === false) { return; }
        var users = document.querySelector('#loginPage:not(.hide) #divUsers');
        if (!users || users.dataset.nfxWho || !users.children.length) { return; }
        users.dataset.nfxWho = '1';
        users.parentNode.insertBefore(el('h1', 'nfx-who', T.who), users);
    }

    function tryMount() {
        if (!cfg) { return; }
        mountTabButton();
        decorateCards();
        decorateLogin();
        mountTop10();
        if (!cfg.enableMediaBar || mounting || !isHome()) { return; }
        var api = window.ApiClient;
        if (!api || !api.getCurrentUserId || !api.getCurrentUserId()) { return; }
        var host = findHost();
        if (!host || host.querySelector('#nfx-mediabar')) { return; }

        mounting = true;
        fetchBatch(6, new Set()).then(function (items) {
            if (!items.length) { return; }
            var target = findHost();
            if (!target || !isHome() || target.querySelector('#nfx-mediabar')) { return; }
            target.insertBefore(build(items), target.firstChild);
        }).catch(function (err) {
            console.warn('[PixPlus] Media Bar:', err);
        }).then(function () {
            mounting = false;
        });
    }

    function schedulePass() {
        clearTimeout(debounce);
        debounce = setTimeout(tryMount, 150);
    }

    // En el celular, deslizar en los espacios vacíos del inicio cambiaba a Favoritos sin querer.
    // Se bloquea el gesto de "deslizar para cambiar de pestaña" solo en el inicio (los botones de arriba siguen funcionando).
    function blockHomeTabSwipe() {
        ['swiped-left', 'swiped-right'].forEach(function (name) {
            document.addEventListener(name, function (e) {
                var t = e.target;
                if (t && t.closest && t.closest('#indexPage, .homePage')) { e.stopPropagation(); }
            }, true);
        });
    }

    function init() {
        blockHomeTabSwipe();
        setInterval(skipTick, 250);
        // Clase en <html> para que el estilo de perfiles solo aplique si el interruptor está activo
        document.documentElement.classList.toggle('nfx-profiles', cfg.enableProfilesScreen !== false);
        window.addEventListener('hashchange', schedulePass);
        document.addEventListener('viewshow', schedulePass);
        new MutationObserver(schedulePass).observe(document.body, { childList: true, subtree: true });
        schedulePass();
    }

    fetch(base + 'config.json', { cache: 'no-cache' })
        .then(function (r) { return r.json(); })
        .then(function (c) { cfg = c; init(); })
        .catch(function (err) { console.warn('[PixPlus] no se pudo cargar la configuración', err); });
})();
