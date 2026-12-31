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
  function pad2(x) { return (x < 10 ? '0' : '') + x; }
  function renderAlbums(box, albums) {
    var total = (albums || []).length;
    box.innerHTML = albums.map(function (a, ai) {
      var n = a.shots.length;
      var next = albums[ai + 1];
      // 系列内：左右滑，一次一张
      var slides = a.shots.map(function (s, i) {
        var bg = new URL(s.src, document.baseURI).href;
        return '<div class="polaroid" data-idx="' + i + '" data-album="' + esc(a.name) + '" style="' + s.style + ';--pbg:url(&quot;' + bg + '&quot;)">' +
          '<figure><img decoding="async" src="' + s.src + '" alt="' + esc(a.name) + ' 第 ' + (i + 1) + ' 张"></figure>' +
          '</div>';
      }).join('');
      var dots = a.shots.map(function (s, i) {
        return '<b' + (i === 0 ? ' class="on"' : '') + '></b>';
      }).join('');
      var swHint = next ? '往下滑 · 下一系列 ' + esc(next.name) : '最后一本';
      return '<a class="album" href="javascript:void(0)" data-total="' + total + '" data-no="' + (ai + 1) + '">' +
        '<div class="album-head"><span class="ch-no">' + pad2(ai + 1) + ' / ' + pad2(total) + '</span>' +
          '<h2 class="ch-name">' + esc(a.name) + '</h2></div>' +
        '<div class="album-track">' + slides + '</div>' +
        '<div class="album-foot">' +
          '<span class="p-no"><b>01</b> / ' + pad2(n) + '</span>' +
          '<span class="dots">' + dots + '</span>' +
          '<span class="sw-hint">' + swHint + '<span class="p-chev">↓</span></span>' +
        '</div>' +
        '<div class="album-stack"><div class="album-badge"><span class="album-name">' + esc(a.name) +
        '</span><span class="album-count">' + esc(a.count) + '</span></div></div>' +
        '</a>';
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
