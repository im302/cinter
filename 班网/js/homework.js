/* ========== homework.js · 作业页 ========== */
(function () {
  'use strict';

  var STORAGE_KEY = 'class_site_homework';

  var DEFAULT_HW = [
    { id: 'h1', title: '数学练习册 P45-48', subject: '数学', due: '2024-06-12', done: false },
    { id: 'h2', title: '背诵《岳阳楼记》全文', subject: '语文', due: '2024-06-11', done: false },
    { id: 'h3', title: '英语单词 Unit5 抄写 3 遍', subject: '英语', due: '2024-06-13', done: true },
    { id: 'h4', title: '物理实验报告：测定小灯泡电阻', subject: '物理', due: '2024-06-14', done: false },
    { id: 'h5', title: '化学方程式默写 10 个', subject: '化学', due: '2024-06-11', done: true }
  ];

  var filter = 'all';

  function loadHW() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return DEFAULT_HW.slice();
  }

  function saveHW(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
    catch (e) { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isOverdue(due) {
    if (!due) return false;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var d = new Date(due + 'T00:00:00');
    return d < today;
  }

  var hwList = loadHW();

  function render() {
    var container = document.getElementById('hwList');
    if (!container) return;

    var filtered = hwList.filter(function (h) {
      if (filter === 'pending') return !h.done;
      if (filter === 'done') return h.done;
      return true;
    });

    if (!filtered.length) {
      container.innerHTML = '<div style="text-align:center; padding:3rem; color:#8aa3ba;">' +
        '<i class="fas fa-check-circle" style="font-size:2.5rem; opacity:0.5; display:block; margin-bottom:0.8rem;"></i>' +
        '<p>没有符合条件的作业～</p></div>';
      return;
    }

    var html = '';
    filtered.forEach(function (h) {
      var overdue = !h.done && isOverdue(h.due);
      html += '<div class="hw-item' + (h.done ? ' done' : '') + '" data-id="' + h.id + '">' +
        '<div class="hw-check' + (h.done ? ' checked' : '') + '" data-id="' + h.id + '"></div>' +
        '<div class="hw-body">' +
          '<div class="hw-title">' + escapeHtml(h.title) + '</div>' +
          '<div class="hw-meta">' +
            '<span class="hw-subject">' + escapeHtml(h.subject) + '</span>' +
            '<span class="hw-due' + (overdue ? ' overdue' : '') + '">' +
              '<i class="fas fa-clock"></i> 截止 ' + escapeHtml(h.due) +
              (overdue ? ' (已逾期)' : '') +
            '</span>' +
          '</div>' +
        '</div>' +
      '</div>';
    });
    container.innerHTML = html;

    // 绑定勾选
    container.querySelectorAll('.hw-check').forEach(function (check) {
      check.addEventListener('click', function () {
        var id = check.getAttribute('data-id');
        var item = hwList.find(function (x) { return x.id === id; });
        if (!item) return;
        item.done = !item.done;
        saveHW(hwList);
        render();
      });
    });
  }

  function init() {
    document.querySelectorAll('.hw-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.hw-filter-btn').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        filter = btn.getAttribute('data-filter');
        render();
      });
    });
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();