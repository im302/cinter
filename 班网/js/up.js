/* ========== up.js · 上传页 ========== */
(function () {
  'use strict';

  var fileInput = document.getElementById('fileInput');
  var uploadZone = document.getElementById('uploadZone');
  var browseBtn = document.getElementById('browseBtn');
  var uploadList = document.getElementById('uploadList');
  var clearBtn = document.getElementById('clearBtn');

  var files = [];  // { id, name, size, type }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function getFileIcon(name) {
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

  function render() {
    if (!uploadList) return;
    if (!files.length) {
      uploadList.innerHTML = '<div style="text-align:center; padding:2rem; color:#8aa3ba; font-size:0.9rem;">' +
        '<i class="fas fa-inbox" style="font-size:2rem; opacity:0.5; display:block; margin-bottom:0.6rem;"></i>' +
        '暂无上传文件</div>';
      return;
    }

    var html = '';
    files.forEach(function (f) {
      html += '<div class="file-item" data-id="' + f.id + '">' +
        '<div class="file-icon"><i class="fas ' + getFileIcon(f.name) + '"></i></div>' +
        '<div class="file-info">' +
          '<div class="file-name">' + escapeHtml(f.name) + '</div>' +
          '<div class="file-size">' + formatSize(f.size) + '</div>' +
        '</div>' +
        '<button class="file-remove" data-id="' + f.id + '" title="移除"><i class="fas fa-times"></i></button>' +
      '</div>';
    });
    uploadList.innerHTML = html;

    uploadList.querySelectorAll('.file-remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-id');
        files = files.filter(function (f) { return f.id !== id; });
        render();
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function addFiles(fileList) {
    var maxSize = 10 * 1024 * 1024; // 10MB
    for (var i = 0; i < fileList.length; i++) {
      var f = fileList[i];
      if (f.size > maxSize) {
        alert('文件「' + f.name + '」超过 10MB，已跳过。');
        continue;
      }
      files.push({
        id: 'f' + Date.now() + '_' + i,
        name: f.name,
        size: f.size,
        type: f.type
      });
    }
    render();
  }

  function init() {
    if (browseBtn) {
      browseBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        fileInput.click();
      });
    }

    if (uploadZone) {
      uploadZone.addEventListener('click', function () {
        fileInput.click();
      });

      ['dragover', 'dragenter'].forEach(function (evt) {
        uploadZone.addEventListener(evt, function (e) {
          e.preventDefault();
          uploadZone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(function (evt) {
        uploadZone.addEventListener(evt, function (e) {
          e.preventDefault();
          uploadZone.classList.remove('dragover');
        });
      });

      uploadZone.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files) {
          addFiles(e.dataTransfer.files);
        }
      });
    }

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        if (fileInput.files) addFiles(fileInput.files);
        fileInput.value = '';
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!files.length) return;
        if (confirm('确定清空所有已上传文件吗？')) {
          files = [];
          render();
        }
      });
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();