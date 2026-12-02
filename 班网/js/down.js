/* ========== down.js · Supabase 文件列表 & 下载 ========== */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://pukiaygcoibthfmexrpc.supabase.co'
const supabaseKey = 'sb_publishable_Zj-tKtnZ7mOkvXS8He156A_QbB1Csuf'
const supabase = createClient(supabaseUrl, supabaseKey)

const BUCKET = 'class-files'

/* ---------- DOM ---------- */
const listEl = document.getElementById('downList')
const searchInput = document.getElementById('searchInput')

/* ---------- 状态 ---------- */
let allFiles = []   // [{ id, name, size, storage_path, created_at, url }]

/* ---------- 工具 ---------- */
function formatSize(bytes) {
  if (bytes == null) return '未知大小'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    const p = n => n < 10 ? '0' + n : n
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
  } catch (e) { return '' }
}

function getIconByName(name) {
  const ext = (name.split('.').pop() || '').toLowerCase()
  if (['jpg','jpeg','png','gif','webp','svg'].includes(ext)) return 'fa-file-image'
  if (['mp4','avi','mov','mkv'].includes(ext)) return 'fa-file-video'
  if (['mp3','wav','flac'].includes(ext)) return 'fa-file-audio'
  if (['zip','rar','7z','tar','gz'].includes(ext)) return 'fa-file-archive'
  if (ext === 'pdf') return 'fa-file-pdf'
  if (['doc','docx'].includes(ext)) return 'fa-file-word'
  if (['xls','xlsx'].includes(ext)) return 'fa-file-excel'
  if (['ppt','pptx'].includes(ext)) return 'fa-file-powerpoint'
  return 'fa-file'
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/* ---------- 渲染 ---------- */
function render(filterText) {
  if (!listEl) return

  const text = (filterText || '').trim().toLowerCase()
  const filtered = allFiles.filter(f =>
    !text || f.name.toLowerCase().includes(text)
  )

  if (!filtered.length) {
    listEl.innerHTML = '<div class="down-empty">' +
      '<i class="fas fa-search"></i>' +
      '<p>' + (text ? '没有找到匹配的资料～' : '暂无可用文件～') + '</p>' +
      '</div>'
    return
  }

  let html = ''
  filtered.forEach(f => {
    html += '<div class="down-item">' +
      '<div class="down-icon"><i class="fas ' + getIconByName(f.name) + '"></i></div>' +
      '<div class="down-info">' +
        '<div class="down-name">' + escapeHtml(f.name) + '</div>' +
        '<div class="down-meta">' +
          '<span><i class="fas fa-hdd"></i> ' + formatSize(f.size) + '</span>' +
          (f.created_at ? '<span><i class="fas fa-calendar"></i> ' + formatDate(f.created_at) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<a class="btn-down" href="' + escapeHtml(f.url) + '" target="_blank" rel="noopener" download>' +
        '<i class="fas fa-download"></i> 下载' +
      '</a>' +
    '</div>'
  })
  listEl.innerHTML = html
}

/* ---------- 加载列表 ---------- */
async function loadFiles() {
  if (listEl) {
    listEl.innerHTML = '<div class="down-empty">' +
      '<i class="fas fa-spinner fa-spin"></i>' +
      '<p>正在加载文件列表…</p></div>'
  }

  try {
    // 直接列出 Storage 里的文件，不查 files 表
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .list('', {
        limit: 1000,
        sortBy: { column: 'name', order: 'desc' }
      })

    if (error) throw error

    allFiles = (data || [])
      .filter(f => f.name && f.id)   // 过滤掉文件夹占位
      .map(f => {
        const { data: urlData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(f.name)
        return {
          id: f.id,
          name: f.name,
          size: f.metadata?.size || null,
          created_at: f.created_at || null,
          storage_path: f.name,
          url: urlData.publicUrl
        }
      })

    render('')

  } catch (err) {
    console.error('加载文件列表失败：', err)
    if (listEl) {
      listEl.innerHTML = '<div class="down-empty">' +
        '<i class="fas fa-triangle-exclamation"></i>' +
        '<p>文件列表加载失败</p>' +
        '<p style="font-size:0.8rem;opacity:0.7;margin-top:0.4rem;">' +
          escapeHtml(err.message || '未知错误') + '</p></div>'
    }
  }
}

/* ---------- 初始化 ---------- */
function init() {
  if (searchInput) {
    searchInput.addEventListener('input', () => render(searchInput.value))
  }
  loadFiles()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
