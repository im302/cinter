/* ========== egg.js · 彩蛋页逻辑 ========== */
(function () {
  'use strict';

  /* ---------- DOM ---------- */
  var eggEmoji        = document.getElementById('eggEmoji');
  var eggTitle        = document.getElementById('eggTitle');
  var eggHint         = document.getElementById('eggHint');
  var eggProgressBar  = document.getElementById('eggProgressBar');
  var eggProgressText = document.getElementById('eggProgressText');
  var eggActions      = document.getElementById('eggActions');
  var eggAdmin        = document.getElementById('eggAdmin');
  var eggAdminBtn     = document.getElementById('eggAdminBtn');
  var eggEnterBtn     = document.getElementById('eggEnterBtn');
  var eggModal        = document.getElementById('eggModal');
  var eggModalTitle   = document.getElementById('eggModalTitle');
  var eggModalText    = document.getElementById('eggModalText');
  var eggModalCount   = document.getElementById('eggModalCount');
  var eggModalClose   = document.getElementById('eggModalClose');

  /* ---------- 配置 ---------- */
  var CLICK_TARGET   = 5;                      // 需要点击的次数
  var ADMIN_NICKNAME = 'old_squad_leader';  // 与 egg.js 保持一致               // 管理员昵称
  var ADMIN_PAGE = 'https://github.com/im302/cinter';   // 管理员跳转地址      // 管理员页面
  var COUNT_KEY      = 'class_site_egg_count'; // 彩蛋发现次数
  var FOUND_KEY      = 'class_site_egg_found'; // 是否已发现过

  /* ---------- 状态 ---------- */
  var clickCount = 0;
  var isBroken   = false;

  /* ---------- 工具 ---------- */
  function getItem(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function setItem(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { /* ignore */ }
  }

  function getCurrentUser() {
    return getItem('class_site_current_user') || null;
  }

  /* ---------- 管理员判定 ---------- */
  function isAdmin() {
    var user = getCurrentUser();
    if (!user) return false;
    return user.trim().toLowerCase() === ADMIN_NICKNAME;
  }

  /* ---------- 更新进度 ---------- */
  function updateProgress() {
    var percent = Math.min(100, (clickCount / CLICK_TARGET) * 100);
    eggProgressBar.style.width = percent + '%';
    eggProgressText.textContent = Math.min(clickCount, CLICK_TARGET) + ' / ' + CLICK_TARGET;
  }

  /* ---------- 点击蛋 ---------- */
  function onEggClick() {
    if (isBroken) return;

    // 限制不能超过目标次数
    if (clickCount >= CLICK_TARGET) return;

    clickCount++;
    updateProgress();

    // 抖动动画
    eggEmoji.classList.add('cracking');
    setTimeout(function () {
      eggEmoji.classList.remove('cracking');
    }, 400);

    // 动态切换表情，增加趣味
    var faces = ['🥚', '🐣', '🐥', '🐤', '🦆'];
    if (clickCount < CLICK_TARGET) {
      eggEmoji.textContent = faces[Math.min(clickCount, faces.length - 1)];
    }

    // 提示文案
    if (clickCount === 1) {
      eggHint.textContent = '咦？好像有动静…再点点看';
    } else if (clickCount === 2) {
      eggHint.textContent = '裂缝出现了！继续！';
    } else if (clickCount === 3) {
      eggHint.textContent = '快出来了！别停！';
    } else if (clickCount === 4) {
      eggHint.textContent = '就差最后一下！';
    }

    // 达到目标次数 → 破壳
    if (clickCount >= CLICK_TARGET) {
      breakEgg();
    }
  }

  /* ---------- 破壳 ---------- */
  function breakEgg() {
    isBroken = true;
    eggEmoji.classList.add('broken');

    setTimeout(function () {
      eggEmoji.textContent = '🐣';
      eggEmoji.classList.remove('broken');
      eggEmoji.style.cursor = 'default';
      eggEmoji.style.animation = 'eggPulse 2.5s ease-in-out infinite';
    }, 600);

    // 更新文案
    eggTitle.textContent = '🎉 彩蛋破壳！';
    eggHint.textContent = '恭喜你发现了隐藏彩蛋～';
    eggHint.style.color = '#ffd86b';

    // 显示进入按钮
    eggActions.innerHTML =
      '<button type="button" class="egg-btn primary" id="eggEnterBtn">' +
        '<i class="fas fa-gift"></i> 领取彩蛋奖励' +
      '</button>';

    // 重新绑定按钮
    var newEnterBtn = document.getElementById('eggEnterBtn');
    if (newEnterBtn) {
      newEnterBtn.addEventListener('click', openEggModal);
    }

    // 保存发现记录
    var count = parseInt(getItem(COUNT_KEY) || '0', 10) + 1;
    setItem(COUNT_KEY, String(count));
    setItem(FOUND_KEY, '1');

    // 判断是否管理员，显示管理员入口
    if (isAdmin()) {
      eggAdmin.hidden = false;
    }
  }

  /* ---------- 打开彩蛋弹窗 ---------- */
  function openEggModal() {
    var count = parseInt(getItem(COUNT_KEY) || '1', 10);
    eggModalCount.textContent = count;
    eggModal.hidden = false;
  }

  /* ---------- 关闭弹窗 ---------- */
  function closeEggModal() {
    eggModal.hidden = true;
  }

  /* ---------- 跳转管理员页 ---------- */
  function goAdmin() {
    if (!isAdmin()) {
      // 非管理员点了也没用（理论上按钮不显示），兜底提示
      alert('抱歉，你不是管理员～');
      return;
    }
    window.location.href = ADMIN_PAGE;
  }

  /* ---------- 初始化 ---------- */
  function init() {
    updateProgress();

    // 绑定蛋的点击
    eggEmoji.addEventListener('click', onEggClick);

    // 绑定管理员按钮
    if (eggAdminBtn) {
      eggAdminBtn.addEventListener('click', goAdmin);
    }

    // 绑定弹窗关闭
    if (eggModalClose) {
      eggModalClose.addEventListener('click', closeEggModal);
    }

    // 点击弹窗遮罩关闭
    if (eggModal) {
      eggModal.addEventListener('click', function (e) {
        if (e.target === eggModal) closeEggModal();
      });
    }

    // 如果已经发现过彩蛋，给个提示（但依然可以再玩）
    if (getItem(FOUND_KEY) === '1') {
      eggHint.textContent = '你之前已经发现过这个彩蛋了，不过再玩一次也无妨～';
    }

    // 管理员直接显示入口（无需点击蛋也能看到，更贴心）
    if (isAdmin()) {
      // 不立即显示，等破壳后显示，保持彩蛋的仪式感
      // 若想立即显示，把下面这行取消注释：
      // eggAdmin.hidden = false;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
