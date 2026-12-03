/* ========== score.js · Supabase 德育分（只显示当月） ========== */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://poynieznxdyorpwmzlbn.supabase.co'
const supabaseKey = 'sb_publishable_uchHS1UvFW_Pf0SRBgOxxQ_oqTj6wF9'
const supabase = createClient(supabaseUrl, supabaseKey)

/* ---------- DOM ---------- */
const tbody = document.getElementById('scoreTbody')
const searchInput = document.getElementById('scoreSearchInput')
const monthTitle = document.getElementById('monthTitle')
const monthColHeader = document.getElementById('monthColHeader')

/* ---------- 月份配置 ---------- */
const MONTH_KEYS = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
]

/* 当前月份（1~12），按浏览器本地时间 */
const currentMonth = new Date().getMonth() + 1
const currentMonthKey = MONTH_KEYS[currentMonth - 1]
const currentMonthLabel = currentMonth + '月'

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

/* ---------- 设置表头 ---------- */
function setHeader() {
  if (monthTitle) monthTitle.textContent = currentMonthLabel + '德育分'
  if (monthColHeader) monthColHeader.textContent = currentMonthLabel + '加减分'
}

/* ---------- 渲染表格 ---------- */
function render(filterText) {
  if (!tbody) return

  const text = (filterText || '').trim().toLowerCase()
  const filtered = allScores.filter(s =>
    !text || s.student_no.toLowerCase().includes(text)
  )

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;padding:2rem;color:#8aa3ba;">' +
      '<i class="fas fa-search"></i> 没有找到匹配的学号～</td></tr>'
    return
  }

  let html = ''
  filtered.forEach(item => {
    const val = Number(item[currentMonthKey]) || 0
    html += '<tr>' +
      '<td class="td-no">' + escapeHtml(item.student_no) + '</td>' +
      '<td>' + formatCell(val) + '</td>' +
      '<td class="td-total">' + val + '</td>' +
    '</tr>'
  })
  tbody.innerHTML = html
}

/* ---------- 加载数据 ---------- */
async function loadScores() {
  if (tbody) {
    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;padding:2rem;color:#8aa3ba;">' +
      '<i class="fas fa-spinner fa-spin"></i> 正在加载…</td></tr>'
  }

  /* 只查需要的两列：学号 + 当月字段，减少数据传输 */
  const { data, error } = await supabase
    .from('moral_scores')
    .select('student_no, ' + currentMonthKey)
    .order('student_no', { ascending: true })

  if (error) {
    console.error('加载德育分失败：', error)
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;padding:2rem;color:#c0503a;">' +
        '<i class="fas fa-triangle-exclamation"></i> 加载失败：' + escapeHtml(error.message) + '</td></tr>'
    }
    return
  }

  allScores = data || []
  render('')
}

/* ---------- 初始化 ---------- */
function init() {
  setHeader()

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
