/* TITAI download page: read the published version live from version.json.
   If the fetch fails for any reason, the values already written in the HTML stay as they are. */
(function () {
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var HOST = 'titai-download.pages.dev';
  var URL_JSON = 'https://titai-download.pages.dev/version.json';

  function setAll(sel, text) {
    if (!text) return;
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
  }

  function arabicDate(iso) {
    var d = new Date(iso);
    if (!d || isNaN(d.getTime())) return null;
    var parts = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Africa/Cairo' }).formatToParts(d);
    function part(kind) { for (var i = 0; i < parts.length; i++) if (parts[i].type === kind) return parts[i].value; return ''; }
    var m = parseInt(part('month'), 10);
    if (!(m >= 1 && m <= 12)) return null;
    return part('day') + ' ' + MONTHS[m - 1] + ' ' + part('year');
  }

  function apply(v) {
    if (!v || typeof v.version !== 'string') return;
    setAll('[data-v="version"]', v.version + (typeof v.build === 'number' ? '+' + v.build : ''));
    if (typeof v.size_bytes === 'number' && v.size_bytes > 0) setAll('[data-v="size"]', (v.size_bytes / 1e6).toFixed(1) + ' ميجابايت');
    var when = arabicDate(v.published_at);
    if (when) setAll('[data-v="date"]', when);
    if (typeof v.sha256 === 'string' && /^[0-9a-f]{64}$/i.test(v.sha256)) setAll('[data-v="sha"]', v.sha256);
    if (typeof v.notes === 'string' && v.notes.trim()) setAll('[data-v="notes"]', '· ' + v.notes.trim());
    try {
      var u = new URL(v.apk);
      if (u.protocol === 'https:' && u.host === HOST) {
        var links = document.querySelectorAll('[data-v="apk"]');
        for (var i = 0; i < links.length; i++) links[i].setAttribute('href', u.href);
      }
    } catch (e) {}
  }

  fetch(URL_JSON, { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(apply)
    .catch(function () {});
})();
