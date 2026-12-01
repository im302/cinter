/* ========== news.js · 八卦页 ========== */
(function () {
  'use strict';

  var STORAGE_KEY = 'class_site_news';

  // 默认八卦数据（首次访问时展示）
  var DEFAULT_NEWS = [
    {
      tag: '热点',
      title: '运动会报名开始啦！',
      content: '本周五下午将举行班级运动会，项目包括接力赛、跳绳、拔河等，欢迎大家踊跃报名！报名请联系体育委员。',
      author: '体育委员',
      date: '2024-06-10'
    },
    {
      tag: '趣事',
      title: '某同学上课偷偷吃零食被老师发现',
      content: '据说当时老师正在讲台上激情讲课，突然停下来问：“谁在吃薯片？”全班瞬间安静……最后那位同学默默地把薯片交了上去。',
      author: '匿名',
      date: '2024-06-08'
    },
    {
      tag: '通知',
      title: '下周进行数学单元测试',
      content: '范围是第三章到第五章，请同学们认真复习。考试时间：下周二上午第三节课。',
      author: '数学课代表',
      date: '2024-06-05'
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