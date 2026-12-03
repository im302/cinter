/* ========== news.js · 八卦页 ========== */
(function () {
  'use strict';

  /* 八卦数据：直接改这里 */
  var DEFAULT_NEWS = [
    {
      tag: '测试',
      title: '这是一条测试八卦',
      content: '我不知道写啥，可能有钱了会加上传功能吧',
      author: '老班长',
      date: '2026-12-03'
    }
  ];

  var currentFilter = 'all';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderNews() {
    var list = document.getElementById('newsList');
    var empty = document.getElementById('newsEmpty');
    if (!list) return;

    var filtered = currentFilter === 'all'
      ? DEFAULT_NEWS
      : DEFAULT_NEWS.filter(function (n) { return n.tag === currentFilter; });

    if (!filtered.length) {
      list.innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;

    var html = '';
    filtered.forEach(function (item) {
      var tag = item.tag || '资讯';
      html += '<article class="news-item">' +
        '<div class="news-meta">' +
          '<span class="news-tag tag-' + escapeHtml(tag) + '">' + escapeHtml(tag) + '</span>' +
          '<span><i class="fas fa-user"></i> ' + escapeHtml(item.author || '匿名') + '</span>' +
          '<span><i class="fas fa-calendar"></i> ' + escapeHtml(item.date || '') + '</span>' +
        '</div>' +
        '<h3>' + escapeHtml(item.title || '无标题') + '</h3>' +
        '<p>' + escapeHtml(item.content || '') + '</p>' +
      '</article>';
    });
    list.innerHTML = html;
  }

  function init() {
    var filter = document.getElementById('newsFilter');
    if (filter) {
      filter.querySelectorAll('.news-filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          filter.querySelectorAll('.news-filter-btn').forEach(function (b) {
            b.classList.remove('active');
          });
          btn.classList.add('active');
          currentFilter = btn.getAttribute('data-filter');
          renderNews();
        });
      });
    }
    renderNews();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
