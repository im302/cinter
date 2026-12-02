/* ========== up.js · Supabase Storage 上传版（修复拖拽） ========== */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = '你的_SUPABASE_PROJECT_URL'
const supabaseKey = '你的_SUPABASE_PUBLISHABLE_KEY'
const supabase = createClient(supabaseUrl, supabaseKey)

const BUCKET = 'class-files'   // Storage Bucket 名称

/* ---------- DOM ---------- */
const fileInput = document.getElementById('fileInput')
const uploadZone = document.getElementById('uploadZone')
const browseBtn = document.getElementById('browseBtn')
const uploadList = document.getElementById('uploadList')
const clearBtn = document.getElementById('clearBtn')

/* ---------- 状态 ---------- */
let files = []   // { id, name, size, status, storagePath }

/* ---------- 工具 ---------- */
function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function getFileIcon(name) {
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

/* 生成安全存储路径：时间戳 + 随机串 + 原文件名（去掉特殊字符） */
function makeStoragePath(file) {
  const safeName = file.name.replace(/[^\w.\-\u4e00-\u9fa5]/g, '_')
  const rand = Math.random().toString(36).slice(2, 8)
  return `${Date.now()}_${rand}_${safeName}`
}

/* ---------- 渲染 ---------- */
function render() {
  if (!uploadList) return

  if (!files.length) {
    uploadList.innerHTML = '<div style="text-align:center;padding:2rem;color:#8aa3ba;font-size:0.9rem;">' +
      '<i class="fas fa-inbox" style="font-size:2rem;opacity:0.5;display:block;margin-bottom:0.6rem;"></i>' +
      '暂无上传文件</div>'
    return
  }

  let html = ''
  files.forEach(f => {
    let statusHtml = ''
    if (f.status === 'uploading') {
      statusHtml = '<span style="color:#2f7fb5;font-size:0.78rem;"><i class="fas fa-spinner fa-spin"></i> 上传中…</span>'
    } else if (f.status === 'done') {
      statusHtml = '<span style="color:#3d8b7d;font-size:0.78rem;"><i class="fas fa-check"></i> 已上传</span>'
    } else if (f.status === 'error') {
      statusHtml = '<span style="color:#c0503a;font-size:0.78rem;"><i class="fas fa-triangle-exclamation"></i> ' +
        escapeHtml(f.errorMsg || '失败') + '</span>'
    }

    html += '<div class="file-item" data-id="' + f.id + '">' +
      '<div class="file-icon"><i class="fas ' + getFileIcon(f.name) + '"></i></div>' +
      '<div class="file-info">' +
        '<div class="file-name">' + escapeHtml(f.name) + '</div>' +
        '<div class="file-size">' + formatSize(f.size) + ' ' + statusHtml + '</div>' +
      '</div>' +
      (f.status === 'done' || f.status === 'error'
        ? '<button class="file-remove" data-id="' + f.id + '" title="移除"><i class="fas fa-times"></i></button>'
        : '') +
    '</div>'
  })
  uploadList.innerHTML = html

  uploadList.querySelectorAll('.file-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id')
      files = files.filter(f => f.id !== id)
      render()
    })
  })
}

/* ---------- 上传单个文件 ---------- */
async function uploadOne(item, file) {
  item.status = 'uploading'
  render()

  try {
    // 1) 检查登录
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      throw new Error('请先登录再上传')
    }

    // 2) 上传到 Storage
    const storagePath = makeStoragePath(file)
    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'application/octet-stream'
      })

    if (upErr) throw upErr

    // 3) 写入 files 表元数据
    const { error: dbErr } = await supabase.from('files').insert({
      name: file.name,
      size: file.size,
      storage_path: storagePath,
      uploader_id: session.user.id
    })

    if (dbErr) {
      // 元数据写入失败，回滚删掉 Storage 里的文件
      await supabase.storage.from(BUCKET).remove([storagePath])
      throw dbErr
    }

    item.storagePath = storagePath
    item.status = 'done'
    render()

  } catch (err) {
    console.error('上传失败：', err)
    item.status = 'error'
    item.errorMsg = err.message || '上传失败'
    render()
  }
}

/* ---------- 添加文件并上传 ---------- */
async function addFiles(fileList) {
  const MAX_SIZE = 50 * 1024 * 1024   // Supabase 免费版单文件上限 50MB

  for (let i = 0; i < fileList.length; i++) {
    const f = fileList[i]

    if (f.size > MAX_SIZE) {
      alert('文件「' + f.name + '」超过 50MB，已跳过。')
      continue
    }

    const item = {
      id: 'f' + Date.now() + '_' + i,
      name: f.name,
      size: f.size,
      status: 'pending',
      storagePath: '',
      errorMsg: ''
    }
    files.unshift(item)
    render()

    // 依次上传（避免并发过多）
    await uploadOne(item, f)
  }
}

/* ---------- 初始化 ---------- */
function init() {
  /* ---------- 全局阻止浏览器默认拖放行为 ---------- */
  // 防止文件拖到页面任意位置时浏览器打开 file:///
  ;['dragover', 'drop'].forEach(evt => {
    document.addEventListener(evt, e => e.preventDefault())
  })

  if (browseBtn) {
    browseBtn.addEventListener('click', e => {
      e.stopPropagation()
      fileInput.click()
    })
  }

  if (uploadZone) {
    uploadZone.addEventListener('click', () => fileInput.click())

    /* 拖入：阻止默认行为 + 高亮 */
    ;['dragover', 'dragenter'].forEach(evt => {
      uploadZone.addEventListener(evt, e => {
        e.preventDefault()       // 关键：允许 drop 触发
        e.stopPropagation()
        uploadZone.classList.add('dragover')
      })
    })

    /* 拖离 / 放下：阻止默认行为 + 取消高亮 */
    ;['dragleave', 'drop'].forEach(evt => {
      uploadZone.addEventListener(evt, e => {
        e.preventDefault()       // 关键：阻止浏览器打开文件
        e.stopPropagation()
        uploadZone.classList.remove('dragover')
      })
    })

    /* 放下文件：读取并上传 */
    uploadZone.addEventListener('drop', e => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        addFiles(e.dataTransfer.files)
      }
    })
  }

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files.length) addFiles(fileInput.files)
      fileInput.value = ''
    })
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!files.length) return
      if (confirm('清空上传记录？（已上传到服务器的文件不会删除）')) {
        files = []
        render()
      }
    })
  }

  render()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
