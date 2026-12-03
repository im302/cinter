/* ========== comment.js · Supabase 论坛 ========== */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://poynieznxdyorpwmzlbn.supabase.co'
const supabaseKey = 'sb_publishable_uchHS1UvFW_Pf0SRBgOxxQ_oqTj6wF9'
const supabase = createClient(supabaseUrl, supabaseKey)

/* ---------- DOM ---------- */
const postBox     = document.getElementById('postBox')
const postContent = document.getElementById('postContent')
const postBtn     = document.getElementById('postBtn')
const postUser    = document.getElementById('postUser')
const postLoginTip = document.getElementById('postLoginTip')
const charCount   = document.getElementById('charCount')
const commentList = document.getElementById('commentList')

/* ---------- 状态 ---------- */
let currentUser = null      // { id, nickname }
let comments = []

/* ---------- 工具 ---------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getInitial(name) {
  return name ? name.charAt(0).toUpperCase() : '?'
}

function formatTime(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    const p = n => n < 10 ? '0' + n : n
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
  } catch (e) { return '' }
}

/* ---------- 加载当前登录用户 ---------- */
async function loadCurrentUser() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    currentUser = null
    return
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('nickname')
    .eq('id', session.user.id)
    .single()

  currentUser = {
    id: session.user.id,
    nickname: profile?.nickname || '匿名同学'
  }
}

/* ---------- 更新发帖区状态 ---------- */
function updatePostBoxState() {
  if (currentUser) {
    postContent.disabled = false
    postBtn.disabled = false
    postUser.textContent = currentUser.nickname
    postLoginTip.classList.add('hidden')
  } else {
    postContent.disabled = true
    postBtn.disabled = true
    postUser.textContent = '未登录'
    postLoginTip.classList.remove('hidden')
  }
}

/* ---------- 渲染帖子列表 ---------- */
function renderComments() {
  if (!commentList) return

  if (!comments.length) {
    commentList.innerHTML = '<div class="comment-empty">' +
      '<i class="fas fa-comment-slash"></i>' +
      '<p>还没有帖子，快来发表第一个吧！</p></div>'
    return
  }

  let html = ''
  comments.forEach(c => {
    const canDelete = currentUser && currentUser.id === c.author_id
    html += '<div class="comment-item" data-id="' + c.id + '">' +
      '<div class="comment-head">' +
        '<div class="comment-avatar">' + escapeHtml(getInitial(c.author_nickname)) + '</div>' +
        '<div class="comment-meta">' +
          '<div class="comment-author">' + escapeHtml(c.author_nickname) + '</div>' +
          '<div class="comment-time">' + formatTime(c.created_at) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="comment-content">' + escapeHtml(c.content) + '</div>' +
      (canDelete
        ? '<div class="comment-actions">' +
            '<button class="delete-btn" data-id="' + c.id + '">' +
              '<i class="fas fa-trash"></i> 删除' +
            '</button>' +
          '</div>'
        : '') +
    '</div>'
  })
  commentList.innerHTML = html

  // 绑定删除
  commentList.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id')
      if (!confirm('确定删除这条帖子吗？')) return

      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', id)

      if (error) {
        alert('删除失败：' + error.message)
        return
      }

      comments = comments.filter(c => String(c.id) !== id)
      renderComments()
    })
  })
}

/* ---------- 加载帖子列表 ---------- */
async function loadComments() {
  if (commentList) {
    commentList.innerHTML = '<div class="comment-empty">' +
      '<i class="fas fa-spinner fa-spin"></i>' +
      '<p>正在加载帖子…</p></div>'
  }

  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('加载帖子失败：', error)
    if (commentList) {
      commentList.innerHTML = '<div class="comment-empty">' +
        '<i class="fas fa-triangle-exclamation"></i>' +
        '<p>加载失败：' + escapeHtml(error.message) + '</p></div>'
    }
    return
  }

  comments = data || []
  renderComments()
}

/* ---------- 发布帖子 ---------- */
async function submitPost() {
  if (!currentUser) {
    alert('请先登录')
    return
  }

  const content = postContent.value.trim()
  if (!content) {
    alert('请输入内容')
    return
  }
  if (content.length > 500) {
    alert('内容不能超过 500 字')
    return
  }

  postBtn.disabled = true
  postBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 发布中…'

  try {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        author_id: currentUser.id,
        author_nickname: currentUser.nickname,
        content: content
      })
      .select()
      .single()

    if (error) throw error

    comments.unshift(data)
    postContent.value = ''
    if (charCount) charCount.textContent = '0'
    renderComments()

  } catch (err) {
    console.error('发布失败：', err)
    alert('发布失败：' + (err.message || '未知错误'))
  } finally {
    postBtn.disabled = false
    postBtn.innerHTML = '<i class="fas fa-paper-plane"></i> 发布'
  }
}

/* ---------- 初始化 ---------- */
async function init() {
  await loadCurrentUser()
  updatePostBoxState()
  await loadComments()

  if (postContent) {
    postContent.addEventListener('input', () => {
      if (charCount) charCount.textContent = postContent.value.length
    })
  }

  if (postBtn) {
    postBtn.addEventListener('click', submitPost)
  }

  // 监听登录状态变化（可选）
  supabase.auth.onAuthStateChange(async () => {
    await loadCurrentUser()
    updatePostBoxState()
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
