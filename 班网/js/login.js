/* ========== login.js · Supabase Auth · 昵称版（修正假邮箱域名） ========== */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = '你的_SUPABASE_PROJECT_URL'
const supabaseKey = '你的_SUPABASE_PUBLISHABLE_KEY'
const supabase = createClient(supabaseUrl, supabaseKey)

/* 假邮箱后缀：不能用 .local / .test 等保留域名，否则 Supabase 报 invalid format */
const FAKE_EMAIL_DOMAIN = '@class.com'

/* ---------- DOM ---------- */
const authTitle     = document.getElementById('authTitle')
const authSubtitle  = document.getElementById('authSubtitle')
const authMessage   = document.getElementById('authMessage')
const loginForm     = document.getElementById('loginForm')
const registerForm  = document.getElementById('registerForm')
const switchText    = document.getElementById('switchText')
const switchLink    = document.getElementById('switchLink')

/* ---------- 工具 ---------- */
function showMessage(text, type) {
  authMessage.textContent = text
  authMessage.className = 'auth-message show ' + (type || 'info')
}

function hideMessage() {
  authMessage.textContent = ''
  authMessage.className = 'auth-message'
}

function setLoading(form, loading) {
  const btn = form.querySelector('button[type="submit"]')
  if (!btn) return
  if (loading) {
    btn.disabled = true
    btn.dataset.originalText = btn.innerHTML
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 请稍候…'
  } else {
    btn.disabled = false
    if (btn.dataset.originalText) btn.innerHTML = btn.dataset.originalText
  }
}

/* 昵称 → 假邮箱（小写 + 合规域名） */
function nicknameToEmail(nickname) {
  return nickname.toLowerCase().trim() + FAKE_EMAIL_DOMAIN
}

/* ---------- 表单切换 ---------- */
let currentMode = 'login'

function switchToLogin() {
  currentMode = 'login'
  loginForm.classList.remove('hidden')
  registerForm.classList.add('hidden')
  authTitle.textContent = '欢迎回来'
  authSubtitle.textContent = '输入昵称和密码，进入班级空间'
  switchText.textContent = '第一次来？'
  switchLink.textContent = '创建账号'
  hideMessage()
}

function switchToRegister() {
  currentMode = 'register'
  registerForm.classList.remove('hidden')
  loginForm.classList.add('hidden')
  authTitle.textContent = '创建账号'
  authSubtitle.textContent = '取一个昵称，设置密码，马上加入'
  switchText.textContent = '已经有账号了？'
  switchLink.textContent = '去登录'
  hideMessage()
}

switchLink.addEventListener('click', () => {
  if (currentMode === 'login') switchToRegister()
  else switchToLogin()
})

/* ---------- 密码显隐 ---------- */
document.querySelectorAll('.toggle-pwd').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.getAttribute('data-target'))
    if (!input) return
    const icon = btn.querySelector('i')
    if (input.type === 'password') {
      input.type = 'text'
      icon.classList.replace('fa-eye', 'fa-eye-slash')
    } else {
      input.type = 'password'
      icon.classList.replace('fa-eye-slash', 'fa-eye')
    }
  })
})

/* ---------- 登录 ---------- */
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  hideMessage()

  const nickname = document.getElementById('loginNickname').value.trim()
  const password = document.getElementById('loginPassword').value

  if (!nickname) { showMessage('请输入昵称', 'error'); return }
  if (!password) { showMessage('请输入密码', 'error'); return }

  setLoading(loginForm, true)

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: nicknameToEmail(nickname),
      password: password
    })

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        showMessage('昵称或密码错误', 'error')
      } else if (error.message.includes('Email not confirmed')) {
        showMessage('账号尚未激活，请联系管理员', 'error')
      } else {
        showMessage(error.message, 'error')
      }
      return
    }

    // 保存昵称到 localStorage（供 index 等页面快速显示）
    const { data: profile } = await supabase
      .from('profiles')
      .select('nickname')
      .eq('id', data.user.id)
      .single()

    localStorage.setItem('class_site_current_user', profile?.nickname || nickname)

    showMessage('登录成功！正在跳转…', 'success')
    loginForm.reset()

    setTimeout(() => {
      window.location.href = 'index.html'
    }, 800)

  } catch (err) {
    console.error(err)
    showMessage('网络请求失败，请检查网络或 Supabase 配置', 'error')
  } finally {
    setLoading(loginForm, false)
  }
})

/* ---------- 注册 ---------- */
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  hideMessage()

  const nickname = document.getElementById('regNickname').value.trim()
  const password = document.getElementById('regPassword').value
  const confirm = document.getElementById('regConfirm').value

  if (!nickname) { showMessage('请输入昵称', 'error'); return }
  if (nickname.length < 2 || nickname.length > 16) {
    showMessage('昵称长度需在 2 到 16 个字符之间', 'error'); return
  }
  if (/\s/.test(nickname)) { showMessage('昵称不能包含空格', 'error'); return }
  if (!password) { showMessage('请输入密码', 'error'); return }
  if (password.length < 6) { showMessage('密码长度至少 6 位', 'error'); return }
  if (password !== confirm) { showMessage('两次输入的密码不一致', 'error'); return }

  setLoading(registerForm, true)

  try {
    const { data, error } = await supabase.auth.signUp({
      email: nicknameToEmail(nickname),
      password: password,
      options: {
        data: { nickname: nickname }
      }
    })

    if (error) {
      if (error.message.includes('already registered') ||
          error.message.includes('already been registered')) {
        showMessage('该昵称已被使用，请换一个', 'error')
      } else if (error.message.includes('invalid format') ||
                 error.message.includes('validate email')) {
        showMessage('系统邮箱格式异常，请联系管理员检查域名配置', 'error')
      } else {
        showMessage(error.message, 'error')
      }
      return
    }

    // 关闭邮箱验证后，注册即自动登录（有 session）
    if (data.session) {
      localStorage.setItem('class_site_current_user', nickname)
      showMessage('注册成功！正在跳转…', 'success')
      setTimeout(() => {
        window.location.href = 'index.html'
      }, 800)
    } else {
      // 如果仍开了邮箱验证（不推荐），提示联系管理员
      showMessage('注册成功，但账号待激活，请联系管理员', 'info')
      setTimeout(() => {
        switchToLogin()
        document.getElementById('loginNickname').value = nickname
      }, 1200)
    }

    registerForm.reset()

  } catch (err) {
    console.error(err)
    showMessage('网络请求失败，请检查网络或 Supabase 配置', 'error')
  } finally {
    setLoading(registerForm, false)
  }
})

/* ---------- 初始化：已登录则直接跳主页 ---------- */
;(async () => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('nickname')
      .eq('id', session.user.id)
      .single()
    if (profile?.nickname) {
      localStorage.setItem('class_site_current_user', profile.nickname)
    }
    window.location.href = 'index.html'
  }
})()
