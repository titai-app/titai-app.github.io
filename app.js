(function () {
  'use strict';

  var VERSION_URL = 'https://titai-download.pages.dev/version.json';

  /* sticky header border */
  var header = document.getElementById('header');
  if (header) {
    addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    }, { passive: true });
  }

  /* mobile menu */
  var burger = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* copy the SHA-256 fingerprint */
  var shaEl = document.getElementById('sha');
  var copyBtn = document.getElementById('copySha');
  if (shaEl && copyBtn) {
    var reset = function () {
      copyBtn.textContent = 'اتنسخت ✓';
      setTimeout(function () { copyBtn.textContent = 'انسخ البصمة'; }, 2000);
    };
    var selectAndCopy = function () {
      var range = document.createRange();
      range.selectNodeContents(shaEl);
      var sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      try { document.execCommand('copy'); reset(); } catch (err) { /* the text stays selected */ }
      sel.removeAllRanges();
    };
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shaEl.textContent.trim()).then(reset, selectAndCopy);
      } else {
        selectAndCopy();
      }
    });
  }

  /* open a <details> section when its hash is used (e.g. #about) */
  function openHash() {
    if (!location.hash || location.hash.length < 2) return;
    var el;
    try { el = document.querySelector(location.hash); } catch (err) { return; }
    if (el && el.tagName === 'DETAILS') {
      el.open = true;
      el.scrollIntoView();
    }
  }
  addEventListener('hashchange', openHash);
  openHash();

  /* live version data from the publish file */
  function setAll(sel, value) {
    if (!value) return;
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      el.textContent = value;
    });
  }

  function formatSize(bytes) {
    return (bytes / 1000000).toFixed(1) + ' ميجابايت';
  }

  function formatDate(iso) {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo'
      }).format(new Date(iso));
    } catch (err) {
      return '';
    }
  }

  function apply(v) {
    if (!v || !v.version) return;
    var ver = v.version + (v.build ? '+' + v.build : '');
    var date = v.published_at ? formatDate(v.published_at) : '';
    var size = v.size_bytes ? formatSize(v.size_bytes) : '';

    setAll('[data-ver]', ver);
    setAll('[data-date]', date);
    setAll('[data-size]', size);
    if (v.sha256 && shaEl) shaEl.textContent = v.sha256;
    if (v.apk) {
      Array.prototype.forEach.call(document.querySelectorAll('a[data-apk]'), function (a) {
        a.href = v.apk;
      });
    }

    var title = document.querySelector('[data-notes-title]');
    var body = document.querySelector('[data-notes-body]');
    if (!title || !body) return;
    var notes = (v.notes || '').trim();
    if (notes) {
      title.textContent = 'جديد في النسخة دي';
      body.textContent = notes;
    } else {
      title.textContent = 'أحدث نسخة من تطبيق تيتاي';
      body.textContent = 'الإصدار ' + ver + (date ? '، آخر تحديث ' + date : '') +
        '. تفاصيل النسخة والبصمة وتحميل أحدث ملف في قسم «تفاصيل النسخة».';
    }
  }

  fetch(VERSION_URL, { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(apply)
    .catch(function () { /* keep the values already printed on the page */ });
})();
