/* ========== news.js · 八卦页 ========== */
(function () {
  'use strict';

  var STORAGE_KEY = 'class_site_news';

  // 默认八卦数据（首次访问时展示）
  var DEFAULT_NEWS = [
    {
  tag: '测试',                    // 热点 / 趣事 / 通知 / 感动
  title: '这是一条测试八卦',
  content: '我不知道写啥，可能有钱了会加上传功能吧',
  author: '老班长',
  date: '2026-12-03'
    }
  ];

  function loadNews() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return DEFAULT_NEWS.slice();
  }

  function renderNews(newsArray) {
    var list = document.getElementById('newsList');
    var empty = document.getElementById('newsEmpty');
    if (!list) return;

    if (!newsArray || newsArray.length === 0) {
      list.innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;

    var html = '';
    newsArray.forEach(function (item) {
      html += '<article class="news-item">' +
        '<div class="news-meta">' +
          '<span class="news-tag">' + escapeHtml(item.tag || '资讯') + '</span>' +
          '<span><i class="fas fa-user"></i> ' + escapeHtml(item.author || '匿名') + '</span>' +
          '<span><i class="fas fa-calendar"></i> ' + escapeHtml(item.date || '') + '</span>' +
        '</div>' +
        '<h3>' + escapeHtml(item.title || '无标题') + '</h3>' +
        '<p>' + escapeHtml(item.content || '') + '</p>' +
      '</article>';
    });
    list.innerHTML = html;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function init() {
    renderNews(loadNews());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
