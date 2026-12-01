/* ========== comment.js · 论坛页 ========== */
(function () {
  'use strict';

  var STORAGE_KEY = 'class_site_comments';

  var DEFAULT_COMMENTS = [
    {
      id: 'c1', author: '张小明',
      content: '有人知道下周数学考试的范围吗？求告知～',
      time: '2024-06-10 14:30', likes: 3, liked: false
    },
    {
      id: 'c2', author: '李小红',
      content: '听说第三章到第五章，大家一起加油复习！',
      time: '2024-06-10 15:12', likes: 5, liked: false
    },
    {
      id: 'c3', author: '王大力',
      content: '论坛终于上线了，支持一下！🎉',
      time: '2024-06-10 16:00', likes: 8, liked: false
    }
  ];

  function getCurrentUser() {
    try {
      return localStorage.getItem('class_site_current_user') || '匿名同学';
    } catch (e) { return '匿名同学'; }
  }

  function loadComments() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return DEFAULT_COMMENTS.slice();
  }

  function saveComments(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
    catch (e) { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitial(name) {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  function formatTime(d) {
    var pad = function (n) { return n < 10 ? '0' + n : n; };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  var comments = loadComments();

  function render() {
    var list = document.getElementById('commentList');
    if (!list) return;

    if (!comments.length) {
      list.innerHTML = '<div class="comment-empty"><i class="fas fa-comment-slash"></i><p>还没有帖子，快来发表第一个吧！</p></div>';
      return;
    }

    var html = '';
    comments.forEach(function (c) {
      html += '<div class="comment-item" data-id="' + c.id + '">' +
        '<div class="comment-head">' +
          '<div class="comment-avatar">' + escapeHtml(getInitial(c.author)) + '</div>' +
          '<div class="comment-meta">' +
            '<div class="comment-author">' + escapeHtml(c.author) + '</div>' +
            '<div class="comment-time">' + escapeHtml(c.time) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="comment-content">' + escapeHtml(c.content) + '</div>' +
        '<div class="comment-actions">' +
          '<button class="like-btn' + (c.liked ? ' liked' : '') + '" data-id="' + c.id + '">' +
            '<i class="' + (c.liked ? 'fas' : 'far') + ' fa-heart"></i> ' +
            '<span>' + (c.likes || 0) + '</span>' +
          '</button>' +
          '<button class="delete-btn" data-id="' + c.id + '"><i class="fas fa-trash"></i> 删除</button>' +
        '</div>' +
      '</div>';
    });
    list.innerHTML = html;

    // 绑定点赞
    list.querySelectorAll('.like-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-id');
        var c = comments.find(function (x) { return x.id === id; });
        if (!c) return;
        c.liked = !c.liked;
        c.likes = (c.likes || 0) + (c.liked ? 1 : -1);
        if (c.likes < 0) c.likes = 0;
        saveComments(comments);
        render();
      });
    });

    // 绑定删除
    list.querySelectorAll('.delete-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-id');
        if (!confirm('确定删除这条帖子吗？')) return;
        comments = comments.filter(function (x) { return x.id !== id; });
        saveComments(comments);
        render();
      });
    });
  }

  function init() {
    var textarea = document.getElementById('postContent');
    var charCount = document.getElementById('charCount');
    var postBtn = document.getElementById('postBtn');

    if (textarea && charCount) {
      textarea.addEventListener('input', function () {
        charCount.textContent = textarea.value.length;
      });
    }

    if (postBtn && textarea) {
      postBtn.addEventListener('click', function () {
        var content = textarea.value.trim();
        if (!content) {
          alert('请输入内容再发布～');
          return;
        }
        var newComment = {
          id: 'c' + Date.now(),
          author: getCurrentUser(),
          content: content,
          time: formatTime(new Date()),
          likes: 0,
          liked: false
        };
        comments.unshift(newComment);
        saveComments(comments);
        textarea.value = '';
        if (charCount) charCount.textContent = '0';
        render();
      });
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();