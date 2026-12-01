/* ========== login.js · 对接 Vercel 后端 ========== */
(function () {
  'use strict';

  /* ============================================================
     配置区：拿到真实接口后，只需改这里
     ============================================================ */
  var API_BASE = 'https://myapi-golp.vercel.app';   // 您的新后端地址
  var LOGIN_PATH  = '/api/login';                    // 登录接口路径（按需改）
  var REGISTER_PATH = '/api/register';               // 注册接口路径（按需改）
  var TOKEN_KEY = 'class_site_token';                // 保存 token 的键
  var USER_KEY  = 'class_site_current_user';         // 保存昵称的键

  /* ---------- DOM ---------- */
  var authTitle     = document.getElementById('authTitle');
  var authSubtitle  = document.getElementById('authSubtitle');
  var authMessage   = document.getElementById('authMessage');
  var loginForm     = document.getElementById('loginForm');
  var registerForm  = document.getElementById('registerForm');
  var switchText    = document.getElementById('switchText');
  var switchLink    = document.getElementById('switchLink');
  var authCard      = document.getElementById('authCard');

  /* ---------- 工具 ---------- */
  function showMessage(text, type) {
    authMessage.textContent = text;
    authMessage.className = 'auth-message show ' + (type || 'info');
  }

  function hideMessage() {
    authMessage.textContent = '';
    authMessage.className = 'auth-message';
  }

  function setLoading(form, loading) {
    var btn = form.querySelector('button[type="submit"]');
    if (!btn) return;
    if (loading) {
      btn.disabled = true;
      btn.dataset.originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 请稍候…';
    } else {
      btn.disabled = false;
      if (btn.dataset.originalText) btn.innerHTML = btn.dataset.originalText;
    }
  }

  // 通用请求封装
  async function apiRequest(path, body) {
    var res = await fetch(API_BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    var data;
    try { data = await res.json(); }
    catch (e) { data = {}; }

    return { ok: res.ok, status: res.status, data: data };
  }

  /* ---------- 表单切换 ---------- */
  var currentMode = 'login';

  function switchToLogin() {
    currentMode = 'login';
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    authTitle.textContent = '欢迎回来';
    authSubtitle.textContent = '登录班级网站，继续你的学习之旅';
    switchText.textContent = '还没有账号？';
    switchLink.textContent = '立即注册';
    hideMessage();
  }

  function switchToRegister() {
    currentMode = 'register';
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    authTitle.textContent = '创建账号';
    authSubtitle.textContent = '注册一个新的班级账号，开始使用';
    switchText.textContent = '已有账号？';
    switchLink.textContent = '返回登录';
    hideMessage();
  }

  switchLink.addEventListener('click', function () {
    if (currentMode === 'login') switchToRegister();
    else switchToLogin();
  });

  /* ---------- 密码显示切换 ---------- */
  document.querySelectorAll('.toggle-pwd').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.getAttribute('data-target'));
      if (!input) return;
      var icon = btn.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
      } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
      }
    });
  });

  /* ---------- 登录 ---------- */
  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideMessage();

    var nickname = document.getElementById('loginNickname').value.trim();
    var password = document.getElementById('loginPassword').value;

    if (!nickname) { showMessage('请输入昵称', 'error'); return; }
    if (!password) { showMessage('请输入密码', 'error'); return; }

    setLoading(loginForm, true);

    try {
      var result = await apiRequest(LOGIN_PATH, {
        nickname: nickname,
        password: password
        // 如果后端用 username 字段，改成 username: nickname
      });

      if (!result.ok) {
        var msg = (result.data && (result.data.message || result.data.error)) || '登录失败，请检查昵称或密码';
        showMessage(msg, 'error');
        return;
      }

      // 登录成功：保存 token 和用户信息（按后端实际返回结构调整）
      var token = result.data.token || result.data.access_token || '';
      var user  = result.data.user || result.data.userInfo || { nickname: nickname };

      try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, user.nickname || nickname);
        localStorage.setItem('class_site_user_obj', JSON.stringify(user));
      } catch (e) { /* ignore */ }

      showMessage('登录成功！正在跳转…', 'success');
      loginForm.reset();

      setTimeout(function () {
        window.location.href = 'index.html';
      }, 800);

    } catch (err) {
      console.error(err);
      showMessage('网络请求失败，请确认后端已启动或地址正确', 'error');
    } finally {
      setLoading(loginForm, false);
    }
  });

  /* ---------- 注册 ---------- */
  registerForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideMessage();

    var nickname = document.getElementById('regNickname').value.trim();
    var password = document.getElementById('regPassword').value;
    var confirm  = document.getElementById('regConfirm').value;

    if (!nickname) { showMessage('请输入昵称', 'error'); return; }
    if (nickname.length < 2 || nickname.length > 16) {
      showMessage('昵称长度需在 2 到 16 个字符之间', 'error'); return;
    }
    if (/\s/.test(nickname)) { showMessage('昵称不能包含空格', 'error'); return; }
    if (!password) { showMessage('请输入密码', 'error'); return; }
    if (password.length < 6) { showMessage('密码长度至少 6 位', 'error'); return; }
    if (password !== confirm) { showMessage('两次输入的密码不一致', 'error'); return; }

    setLoading(registerForm, true);

    try {
      var result = await apiRequest(REGISTER_PATH, {
        nickname: nickname,
        password: password
        // 如果后端用 username 字段，改成 username: nickname
      });

      if (!result.ok) {
        var msg = (result.data && (result.data.message || result.data.error)) || '注册失败，请稍后重试';
        showMessage(msg, 'error');
        return;
      }

      showMessage('注册成功！即将切换到登录…', 'success');
      registerForm.reset();

      setTimeout(function () {
        switchToLogin();
        document.getElementById('loginNickname').value = nickname;
        document.getElementById('loginPassword').focus();
      }, 1000);

    } catch (err) {
      console.error(err);
      showMessage('网络请求失败，请确认后端已启动或地址正确', 'error');
    } finally {
      setLoading(registerForm, false);
    }
  });

  /* ---------- 初始化 ---------- */
  // 检查是否已登录（可选提示）
  try {
    var current = localStorage.getItem(USER_KEY);
    if (current) {
      showMessage('检测到上次登录账号「' + current + '」，可直接登录或切换账号', 'info');
    }
  } catch (e) { /* ignore */ }

})();