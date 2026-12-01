/* ========== down.js · 从 files.json 自动加载文件列表 ========== */
(function () {
  'use strict';

  /* ---------- 配置 ---------- */
  var FILES_JSON = '../other/files/files.json';   // 清单路径
  var FILE_BASE  = '../other/files/';              // 文件访问前缀

  /* ---------- 状态 ---------- */
  var allFiles = [];

  /* ---------- 工具 ---------- */
  function formatSize(bytes) {
    if (!bytes && bytes !== 0) return '未知大小';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function getIconByName(name) {
    var ext = (name.split('.').pop() || '').toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].indexOf(ext) >= 0) return 'fa-file-image';
    if (['mp4', 'avi', 'mov', 'mkv'].indexOf(ext) >= 0) return 'fa-file-video';
    if (['mp3', 'wav', 'flac'].indexOf(ext) >= 0) return 'fa-file-audio';
    if (['zip', 'rar', '7z', 'tar', 'gz'].indexOf(ext) >= 0) return 'fa-file-archive';
    if (['pdf'].indexOf(ext) >= 0) return 'fa-file-pdf';
    if (['doc', 'docx'].indexOf(ext) >= 0) return 'fa-file-word';
    if (['xls', 'xlsx'].indexOf(ext) >= 0) return 'fa-file-excel';
    if (['ppt', 'pptx'].indexOf(ext) >= 0) return 'fa-file-powerpoint';
    return 'fa-file';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 生成文件下载 URL（兼容中文文件名）
  function buildFileUrl(name) {
    return FILE_BASE + encodeURIComponent(name);
  }

  /* ---------- 渲染 ---------- */
  function render(filterText) {
    var list = document.getElementById('downList');
    if (!list) return;

    var text = (filterText || '').trim().toLowerCase();
    var filtered = allFiles.filter(function (f) {
      return !text || f.name.toLowerCase().indexOf(text) >= 0;
    });

    if (!filtered.length) {
      list.innerHTML = '<div class="down-empty">' +
        '<i class="fas fa-search"></i>' +
        '<p>' + (text ? '没有找到匹配的资料～' : '暂无可用文件～') + '</p>' +
        '</div>';
      return;
    }

    var html = '';
    filtered.forEach(function (f) {
      var url = f.url || buildFileUrl(f.name);
      html += '<div class="down-item">' +
        '<div class="down-icon"><i class="fas ' + getIconByName(f.name) + '"></i></div>' +
        '<div class="down-info">' +
          '<div class="down-name">' + escapeHtml(f.name) + '</div>' +
          '<div class="down-meta">' +
            '<span><i class="fas fa-hdd"></i> ' + formatSize(f.size) + '</span>' +
            (f.mtime ? '<span><i class="fas fa-calendar"></i> ' + escapeHtml(f.mtime) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<a class="btn-down" href="' + escapeHtml(url) + '" download>' +
          '<i class="fas fa-download"></i> 下载' +
        '</a>' +
      '</div>';
    });
    list.innerHTML = html;
  }

  /* ---------- 加载清单 ---------- */
  async function loadFiles() {
    var list = document.getElementById('downList');
    if (list) {
      list.innerHTML = '<div class="down-empty">' +
        '<i class="fas fa-spinner fa-spin"></i>' +
        '<p>正在加载文件列表…</p></div>';
    }

    try {
      var res = await fetch(FILES_JSON, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();

      // 兼容两种结构：{ files: [...] } 或直接 [...]
      allFiles = Array.isArray(data) ? data : (data.files || []);

      render('');
    } catch (e) {
      console.error('加载 files.json 失败：', e);
      if (list) {
        list.innerHTML = '<div class="down-empty">' +
          '<i class="fas fa-triangle-exclamation"></i>' +
          '<p>文件列表加载失败</p>' +
          '<p style="font-size:0.8rem;opacity:0.7;margin-top:0.4rem;">' +
            escapeHtml(e.message) + '（请确认 other/files/files.json 存在）' +
          '</p></div>';
      }
    }
  }

  /* ---------- 初始化 ---------- */
  function init() {
    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        render(searchInput.value);
      });
    }
    loadFiles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();