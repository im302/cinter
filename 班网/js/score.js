/* ========== score.js · Supabase 德育分表格 ========== */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://poynieznxdyorpwmzlbn.supabase.co'
const supabaseKey = 'sb_publishable_uchHS1UvFW_Pf0SRBgOxxQ_oqTj6wF9'
const supabase = createClient(supabaseUrl, supabaseKey)

/* ---------- DOM ---------- */
const tbody = document.getElementById('scoreTbody')
const searchInput = document.getElementById('scoreSearchInput')

/* ---------- 月份配置 ---------- */
const MONTHS = [
  { key: 'jan', label: '1月' },
  { key: 'feb', label: '2月' },
  { key: 'mar', label: '3月' },
  { key: 'apr', label: '4月' },
  { key: 'may', label: '5月' },
  { key: 'jun', label: '6月' },
  { key: 'jul', label: '7月' },
  { key: 'aug', label: '8月' },
  { key: 'sep', label: '9月' },
  { key: 'oct', label: '10月' },
  { key: 'nov', label: '11月' },
  { key: 'dec', label: '12月' }
]

/* ---------- 状态 ---------- */
let allScores = []

/* ---------- 工具 ---------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatCell(val) {
  const n = Number(val) || 0
  if (n > 0) return '<span class="score-pos">+' + n + '</span>'
  if (n < 0) return '<span class="score-neg">' + n + '</span>'
  return '<span class="score-zero">0</span>'
}

function calcRowTotal(item) {
  let sum = Number(item.base_score) || 0
  MONTHS.forEach(m => {
    sum += Number(item[m.key]) || 0
  })
  return sum
}

/* ---------- 渲染表格 ---------- */
function render(filterText) {
  if (!tbody) return

  const text = (filterText || '').trim().toLowerCase()
  const filtered = allScores.filter(s =>
    !text || s.student_no.toLowerCase().includes(text)
  )

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="14" style="text-align:center;padding:2rem;color:#8aa3ba;">' +
      '<i class="fas fa-search"></i> 没有找到匹配的学号～</td></tr>'
    return
  }

  let html = ''
  filtered.forEach(item => {
    html += '<tr>' +
      '<td class="td-no">' + escapeHtml(item.student_no) + '</td>'
    MONTHS.forEach(m => {
      html += '<td>' + formatCell(item[m.key]) + '</td>'
    })
    html += '<td class="td-total">' + calcRowTotal(item) + '</td>' +
    '</tr>'
  })
  tbody.innerHTML = html
}

/* ---------- 加载数据 ---------- */
async function loadScores() {
  if (tbody) {
    tbody.innerHTML = '<tr><td colspan="14" style="text-align:center;padding:2rem;color:#8aa3ba;">' +
      '<i class="fas fa-spinner fa-spin"></i> 正在加载…</td></tr>'
  }

  const { data, error } = await supabase
    .from('moral_scores')
    .select('*')
    .order('student_no', { ascending: true })

  if (error) {
    console.error('加载德育分失败：', error)
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="14" style="text-align:center;padding:2rem;color:#c0503a;">' +
        '<i class="fas fa-triangle-exclamation"></i> 加载失败：' + escapeHtml(error.message) + '</td></tr>'
    }
    return
  }

  allScores = data || []
  render('')
}

/* ---------- 初始化 ---------- */
function init() {
  if (searchInput) {
    searchInput.addEventListener('input', () => render(searchInput.value))
  }
  loadScores()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
