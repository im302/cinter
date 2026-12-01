/* ========== score.js · 分数页 ========== */
(function () {
  'use strict';

  // 模拟成绩数据
  var SCORE_DATA = {
    all: [
      { subject: '语文', value: 128, full: 150, trend: 'up', change: '+5' },
      { subject: '数学', value: 142, full: 150, trend: 'up', change: '+8' },
      { subject: '英语', value: 135, full: 150, trend: 'flat', change: '0' },
      { subject: '物理', value: 88, full: 100, trend: 'down', change: '-3' },
      { subject: '化学', value: 92, full: 100, trend: 'up', change: '+2' },
      { subject: '生物', value: 85, full: 100, trend: 'flat', change: '0' }
    ],
    chinese: [
      { subject: '第一次月考', value: 118, full: 150, trend: 'up', change: '+6' },
      { subject: '期中考试', value: 123, full: 150, trend: 'up', change: '+5' },
      { subject: '第二次月考', value: 128, full: 150, trend: 'up', change: '+5' }
    ],
    math: [
      { subject: '第一次月考', value: 130, full: 150, trend: 'up', change: '+10' },
      { subject: '期中考试', value: 134, full: 150, trend: 'up', change: '+4' },
      { subject: '第二次月考', value: 142, full: 150, trend: 'up', change: '+8' }
    ],
    english: [
      { subject: '第一次月考', value: 132, full: 150, trend: 'flat', change: '0' },
      { subject: '期中考试', value: 135, full: 150, trend: 'up', change: '+3' },
      { subject: '第二次月考', value: 135, full: 150, trend: 'flat', change: '0' }
    ]
  };

  var RANK_DATA = [
    { name: '张小明', score: 692 },
    { name: '李小红', score: 685 },
    { name: '王大力', score: 678 },
    { name: '赵小燕', score: 670 },
    { name: '刘小华', score: 665 }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderScores(tab) {
    var board = document.getElementById('scoreBoard');
    if (!board) return;

    var data = SCORE_DATA[tab] || SCORE_DATA.all;
    var html = '';

    data.forEach(function (item) {
      var trendIcon = 'fa-minus';
      var trendClass = 'flat';
      var trendText = '持平';
      if (item.trend === 'up') {
        trendIcon = 'fa-arrow-up';
        trendClass = 'up';
        trendText = '上升 ' + item.change;
      } else if (item.trend === 'down') {
        trendIcon = 'fa-arrow-down';
        trendClass = 'down';
        trendText = '下降 ' + item.change;
      }

      html += '<div class="score-card">' +
        '<div class="subject">' + escapeHtml(item.subject) + '</div>' +
        '<div class="value">' + item.value + '<small> / ' + item.full + '</small></div>' +
        '<div class="trend ' + trendClass + '"><i class="fas ' + trendIcon + '"></i> ' + trendText + '</div>' +
      '</div>';
    });

    board.innerHTML = html;

    // 总览时追加排名
    if (tab === 'all') {
      var rankHtml = '<div class="score-rank" style="grid-column:1 / -1;">' +
        '<h3><i class="fas fa-trophy"></i> 班级排名（前五）</h3>';
      RANK_DATA.forEach(function (r, i) {
        rankHtml += '<div class="rank-item">' +
          '<span class="rank-num">' + (i + 1) + '</span>' +
          '<span class="rank-name">' + escapeHtml(r.name) + '</span>' +
          '<span class="rank-score">' + r.score + ' 分</span>' +
        '</div>';
      });
      rankHtml += '</div>';
      board.innerHTML += rankHtml;
    }
  }

  function init() {
    var tabs = document.querySelectorAll('.score-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        renderScores(tab.getAttribute('data-tab'));
      });
    });
    renderScores('all');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();