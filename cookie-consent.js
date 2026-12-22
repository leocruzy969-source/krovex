(function () {
  "use strict";

  var STORAGE_KEY = "krovexCookieConsent";
  // folder of this script, so the policy link also works from sub-folders (creators/)
  var BASE = ((document.currentScript && document.currentScript.src) || "").replace(/[^\/]*$/, "");

  function getStoredConsent() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function storeConsent(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        choice: value,
        date: new Date().toISOString()
      }));
    } catch (e) {
      /* localStorage unavailable (private browsing, etc.) — banner will just
         reappear next visit, which is an acceptable fallback. */
    }
  }

  function removeBanner() {
    var el = document.getElementById("cookie-banner");
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

  function showBanner() {
    if (document.getElementById("cookie-banner")) return;

    var el = document.createElement("div");
    el.id = "cookie-banner";
    el.className = "cookie-banner";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Cookie notice");

    var text = document.createElement("p");
    text.innerHTML =
      "This site does not use advertising or tracking cookies. We store a " +
      "small local preference in your browser to remember this choice. See our " +
      '<a href="' + BASE + 'cookies.html">Cookie Policy</a>.';

    var actions = document.createElement("div");
    actions.className = "cookie-banner-actions";

    var rejectBtn = document.createElement("button");
    rejectBtn.type = "button";
    rejectBtn.className = "btn secondary";
    rejectBtn.id = "cookie-reject";
    rejectBtn.textContent = "Reject";

    var acceptBtn = document.createElement("button");
    acceptBtn.type = "button";
    acceptBtn.className = "btn";
    acceptBtn.id = "cookie-accept";
    acceptBtn.textContent = "Accept";

    actions.appendChild(rejectBtn);
    actions.appendChild(acceptBtn);
    el.appendChild(text);
    el.appendChild(actions);
    document.body.appendChild(el);

    acceptBtn.addEventListener("click", function () {
      storeConsent("accepted");
      removeBanner();
    });
    rejectBtn.addEventListener("click", function () {
      storeConsent("rejected");
      removeBanner();
    });

    // Keep keyboard focus inside the banner's two controls while it's open,
    // without trapping the rest of the page (it's a banner, not a modal).
    acceptBtn.focus();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!getStoredConsent()) {
      showBanner();
    }
  });
})();
