/* Download trust data (hash, VirusTotal result, scan link). It comes from downloads/trust.json in the releases repo, which
   tools/release-trust.ps1 writes from the real release files every time publish-site.ps1 runs: nothing here is typed by
   hand. No scan badge or engine count is shown for a file that was not scanned. If the file cannot be loaded, the
   placeholders written in the page stay and Copy stays disabled.
   The site is hosted where outside requests can be blocked, so trust-data.js (written by publish-site.ps1 and published
   with the page) is applied first; the live trust.json only replaces it when it can be loaded. */
(function () {
  "use strict";
  var URL = "https://raw.githubusercontent.com/leocruzy969-source/krovex-releases/main/downloads/trust.json";

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function apply(trust) {
    var byName = {}, anyScanned = false;
    (trust.files || []).forEach(function (f) { byName[f.name] = f; if (f.virustotal && f.virustotal.scanned) anyScanned = true; });

    each("[data-file]", function (row) {
      var f = byName[row.getAttribute("data-file")];
      if (!f) return;
      var code = row.querySelector(".trust-sha"), copy = row.querySelector(".trust-copy");
      if (code && f.sha256) { code.textContent = f.sha256; }
      if (copy && f.sha256) {
        copy.disabled = false;
        copy.setAttribute("data-sha", f.sha256);
        if (!copy.getAttribute("data-wired")) copy.setAttribute("data-wired", "1"), copy.addEventListener("click", function () {
          var done = function () { copy.textContent = "Copied"; setTimeout(function () { copy.textContent = "Copy"; }, 1800); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copy.getAttribute("data-sha")).then(done, function () {});
        });
      }
      var vt = f.virustotal || {}, box = row.querySelector(".trust-vt");
      if (box && vt.scanned) {
        box.hidden = false;
        var link = box.querySelector(".trust-vt-link"), count = box.querySelector(".trust-vt-count");
        if (link) link.href = vt.link;
        if (count) count.textContent = vt.flagged + " / " + vt.engines + " engines flag it";
      }
    });

    // /safe: scan buttons, current hashes
    each("[data-scan-for]", function (a) {
      var f = byName[a.getAttribute("data-scan-for")];
      if (f && f.virustotal && f.virustotal.scanned) { a.href = f.virustotal.link; a.hidden = false; }
    });
    each("[data-hash-for]", function (c) {
      var f = byName[c.getAttribute("data-hash-for")];
      if (f && f.sha256) c.textContent = f.sha256;
    });
    if (anyScanned) {
      each(".if-scanned", function (e) { e.hidden = false; });
      each(".if-not-scanned", function (e) { e.hidden = true; });
    }
    each(".trust-version", function (e) { if (trust.version) e.textContent = trust.version; });
  }

  if (window.KROVEX_TRUST) apply(window.KROVEX_TRUST);
  fetch(URL, { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
    .then(apply)
    .catch(function () {});
})();
