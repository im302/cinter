/* ========== index.js · 主页逻辑 ========== */
(function () {
  'use strict';

  /* ---------- DOM ---------- */
  var heroUser    = document.getElementById('heroUser');
  var heroSubtitle = document.getElementById('heroSubtitle');
  var noticeText  = document.getElementById('noticeText');

  /* ---------- 常量 ---------- */
  var TOKEN_KEY = 'class_site_token';       // 后端返回的 token（如您使用）
  var USER_KEY  = 'class_site_current_user'; // 当前登录昵称

  /* ---------- 工具 ---------- */

  // 安全读取 localStorage
  function getItem(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  // 获取当前登录用户昵称（兼容旧键）
  function getCurrentUser() {
    var user = getItem(USER_KEY);
    if (user) return user;

    // 兼容方案：如果后端返回了 user 对象存在另一键里
    var raw = getItem('class_site_user_obj');
    if (raw) {
      try {
        var obj = JSON.parse(raw);
        return obj && obj.nickname ? obj.nickname : null;
      } catch (e) { return null; }
    }
    return null;
  }

  /* ---------- 渲染登录状态 ---------- */

  function renderUserArea() {
    var user = getCurrentUser();

    if (user) {
      // 已登录：显示欢迎语 + 退出按钮
      heroUser.innerHTML =
        '<span class="welcome-text">' +
          '<i class="fas fa-smile-beam"></i>' +
          '欢迎，<strong>' + escapeHtml(user) + '</strong>' +
        '</span>' +
        '<button type="button" class="btn-hero ghost" id="logoutBtn">' +
          '<i class="fas fa-right-from-bracket"></i> 退出登录' +
        '</button>';

      // 绑定退出登录
      var logoutBtn = document.getElementById('logoutBtn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', doLogout);
      }
    } else {
      // 未登录：显示登录/注册按钮
      heroUser.innerHTML =
        '<a href="login" class="btn-hero primary">' +
          '<i class="fas fa-right-to-bracket"></i> 登录' +
        '</a>' +
        '<a href="login" class="btn-hero ghost">' +
          '<i class="fas fa-user-plus"></i> 注册' +
        '</a>';
    }
  }

  /* ---------- 退出登录 ---------- */
  function doLogout() {
    // 如果后端有登出接口，可在此调用
    // fetch('https://myapi-4pey.vercel.app/api/logout', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': 'Bearer ' + (getItem(TOKEN_KEY) || '')
    //   }
    // }).catch(function () {});

    try {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('class_site_user_obj');
    } catch (e) { /* ignore */ }

    // 重新渲染
    renderUserArea();
    showToast('已退出登录');
  }

  /* ---------- 简易 Toast ---------- */
  function showToast(message) {
    var toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:40px',
      'transform:translateX(-50%)',
      'background:rgba(30,62,92,0.92)',
      'color:#fff',
      'padding:0.7rem 1.4rem',
      'border-radius:40px',
      'font-size:0.9rem',
      'box-shadow:0 8px 24px rgba(0,0,0,0.2)',
      'z-index:9999',
      'opacity:0',
      'transition:opacity 0.25s ease, transform 0.25s ease',
      'pointer-events:none'
    ].join(';');
    document.body.appendChild(toast);

    // 触发进入动画
    requestAnimationFrame(function () {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(-4px)';
    });

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(6px)';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 1800);
  }

  /* ---------- HTML 转义（防 XSS） ---------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------- 尝试从后端获取公告（可选） ---------- */
  /**
   * 如果您的后端有公告接口（如 GET /api/notice），取消注释并修改路径即可。
   * 若暂时没有，则保持默认文案。
   */
  function loadNotice() {
    // 示例（按需启用）：
    // fetch('https://myapi-4pey.vercel.app/api/notice')
    //   .then(function (res) { return res.json(); })
    //   .then(function (data) {
    //     if (data && data.content) {
    //       noticeText.textContent = data.content;
    //     }
    //   })
    //   .catch(function () { /* 静默失败，保持默认公告 */ });
  }

  /* ---------- 按时间段调整副标题 ---------- */
  function updateSubtitle() {
    var hour = new Date().getHours();
    var text = '团结 · 进取 · 温暖 · 有爱';
    if (hour >= 6 && hour < 12) {
      text = '早上好，新的一天从学习开始';
    } else if (hour >= 12 && hour < 14) {
      text = '中午好，记得午休哦';
    } else if (hour >= 14 && hour < 18) {
      text = '下午好，继续加油';
    } else if (hour >= 18 && hour < 23) {
      text = '晚上好，今天的作业完成了吗';
    } else {
      text = '夜深了，注意休息';
    }
    if (heroSubtitle) heroSubtitle.textContent = text;
  }

  /* ---------- 初始化 ---------- */
  function init() {
    renderUserArea();
    updateSubtitle();
    loadNotice();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();