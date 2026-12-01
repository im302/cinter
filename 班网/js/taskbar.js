/* ========== taskbar.js ========== */
(function () {
  'use strict';

  // 获取当前路径的最后一段作为页面标识
  function getCurrentPage() {
    var path = window.location.pathname;
    // 处理根路径 "/" 或 "/html/" 视为 index
    var segments = path.split('/').filter(function (s) { return s !== ''; });
    var last = segments.length ? segments[segments.length - 1] : 'index';

    // 如果最后一个片段是 "html"，说明访问的是文件夹，也视作 index
    if (last === 'html') return 'index';

    // 去掉 .html 后缀
    return last.replace(/\.html$/i, '') || 'index';
  }

  // 从链接中提取页面标识（去掉路径前缀和 .html 后缀）
  function getLinkPage(href) {
    if (!href) return '';
    // 去掉查询参数和哈希
    var clean = href.split('?')[0].split('#')[0];
    // 取最后一段
    var parts = clean.split('/').filter(function (s) { return s !== ''; });
    var last = parts.length ? parts[parts.length - 1] : '';
    return last.replace(/\.html$/i, '');
  }

  function highlightCurrentPage() {
    var currentPage = getCurrentPage();
    var links = document.querySelectorAll('.nav-link');

    links.forEach(function (link) {
      var linkPage = getLinkPage(link.getAttribute('href'));
      if (linkPage && linkPage === currentPage) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // DOM 就绪后执行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', highlightCurrentPage);
  } else {
    highlightCurrentPage();
  }
})();