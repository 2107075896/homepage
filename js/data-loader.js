/* 数据加载与渲染层：所有列表内容来自 data/*.json，页面不再写死 */
(function () {
  'use strict';

  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function get(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }

  var BASE = 'data/';

  /* ---------- 笔记 ---------- */
  function renderNotes(box, notes) {
    box.innerHTML = notes.map(function (n) {
      return '<article class="note"><h3>' + esc(n.title) + '</h3><p>' + esc(n.body) +
        '</p><div class="note-meta"><span>' + esc(n.author) + '</span><span>' + esc(n.date) +
        '</span></div></article>';
    }).join('');
  }

  /* ---------- 相册 ---------- */
  function renderAlbums(box, albums) {
    box.innerHTML = albums.map(function (a) {
      var shots = a.shots.map(function (s, i) {
        return '<div class="polaroid" data-idx="' + i + '" style="' + s.style + '"><figure><img loading="lazy" decoding="async" src="' +
          s.src + '" alt="' + esc(a.name) + ' 第 ' + (i + 1) + ' 张"></figure></div>';
      }).join('');
      return '<a class="album" href="javascript:void(0)"><div class="album-stack">' + shots +
        '<div class="album-badge"><span class="album-name">' + esc(a.name) +
        '</span><span class="album-count">' + esc(a.count) + '</span></div></div></a>';
    }).join('');
  }

  /* ---------- 首页照片墙 ---------- */
  function renderWall(box, list) {
    box.innerHTML = list.map(function (src) {
      return '<img loading="lazy" decoding="async" src="' + esc(src) + '" alt="照片">';
    }).join('');
  }

  /* ---------- 友链 ---------- */
  function renderFriends(box, friends) {
    box.innerHTML = friends.map(function (f) {
      var shotImg = f.shot
        ? '<img loading="lazy" decoding="async" src="' + f.shot + '" alt="' + esc(f.name) + ' 的桌面端首页截图" onerror="this.remove()">'
        : '';
      var avatarImg = f.avatar
        ? '<img src="' + f.avatar + '" alt="" onerror="this.remove()">'
        : '';
      var count = f.count != null ? '<span class="friend-count">' + esc(f.count) + '</span>' : '';
      return '<a class="friend" href="' + f.href + '" target="_blank" rel="noopener noreferrer">' +
        '<div class="friend-shot"><span class="friend-shot-name">' + esc(f.name) + '</span>' + shotImg + '</div>' +
        '<div class="friend-info"><span class="friend-avatar">' + avatarImg + esc(f.avatarText) + '</span>' +
        '<span class="friend-body"><span class="friend-name-row"><span class="friend-name">' + esc(f.name) +
        '</span>' + count + '</span><span class="friend-desc">' + esc(f.desc) + '</span></span>' +
        '<svg class="friend-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>' +
        '</div></a>';
    }).join('');
  }

  /* ---------- 手机端首页「最近」块 ---------- */
  function renderRecent(posts, albums) {
    var title = document.getElementById('mRecentTitle');
    var date = document.getElementById('mRecentDate');
    var shots = document.getElementById('mRecentShots');
    if (!title || !shots) return;
    var p = (posts || [])[0];
    if (p) {
      title.textContent = p.t || '（无标题）';
      date.textContent = p.d || '';
    }
    var first = (albums || [])[0];
    if (first && first.shots) {
      shots.innerHTML = first.shots.slice(0, 3).map(function (s) {
        return '<a href="#photos" aria-label="' + esc(first.name) + '"><img loading="lazy" decoding="async" src="' +
          s.src + '" alt="' + esc(first.name) + '"></a>';
      }).join('');
    }
  }

  /* ---------- 博客文章：交给 app.js 渲染 ---------- */
  function loadPosts() {
    return get(BASE + 'posts.json').then(function (posts) {
      window.__POSTS = posts;
      document.dispatchEvent(new Event('content-ready'));
      return posts.length;
    });
  }

  function bind(id, file, render) {
    var box = document.getElementById(id);
    if (!box) return Promise.resolve(0);
    return get(BASE + file).then(function (data) {
      render(box, data);
      return Array.isArray(data) ? data.length : 1;
    }).catch(function (e) {
      console.warn('[data-loader] ' + file + ' 加载失败：', e.message);
      return 0;
    });
  }

  function start() {
    var jobs = [
      loadPosts().catch(function (e) { console.warn('[data-loader] posts.json 加载失败：', e.message); }),
      bind('notesGrid', 'notes.json', renderNotes),
      bind('albumGrid', 'albums.json', renderAlbums),
      bind('friendGrid', 'links.json', renderFriends),
      Promise.all([get(BASE + 'posts.json'), get(BASE + 'albums.json')]).then(function (r) {
        renderRecent(r[0], r[1]);
      }).catch(function (e) { console.warn('[data-loader] 首页最近块加载失败：', e.message); }),
      get(BASE + 'photos-wall.json').then(function (w) {
        var top = document.getElementById('wallTop');
        var bottom = document.getElementById('wallBottom');
        if (top && w.top) renderWall(top, w.top);
        if (bottom && w.bottom) renderWall(bottom, w.bottom);
      }).catch(function (e) { console.warn('[data-loader] photos-wall.json 加载失败：', e.message); })
    ];
    Promise.all(jobs).then(function () {
      document.documentElement.setAttribute('data-content', 'ready');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
