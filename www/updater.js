// Actualizador Maquinita Torito: revisa GitHub Releases y avisa si hay versión nueva.
(function () {
  var APP_VERSION = "1.0.4";
  var REPO = "teamsharkd89-commits/Maquinita-Torito";
  function newer(a, b) {
    var pa = a.replace(/^v/, "").split(".").map(Number);
    var pb = b.replace(/^v/, "").split(".").map(Number);
    for (var i = 0; i < 3; i++) {
      if ((pa[i] || 0) > (pb[i] || 0)) return true;
      if ((pa[i] || 0) < (pb[i] || 0)) return false;
    }
    return false;
  }
  function show(tag, url) {
    var bar = document.createElement("div");
    bar.style.cssText = "position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:99999;background:#7c1d14;color:#fff3d6;border:2px solid #ffc93c;border-radius:14px;padding:10px 12px;font-family:system-ui,sans-serif;font-weight:700;display:flex;gap:10px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.5)";
    bar.innerHTML = "<span style='flex:1'>Nueva versión " + tag + " disponible</span>";
    var btn = document.createElement("button");
    btn.textContent = "Actualizar";
    btn.style.cssText = "background:#ffc93c;color:#3c2110;border:0;border-radius:10px;padding:8px 14px;font-weight:800";
    btn.onclick = function () { window.open(url, "_system"); };
    var x = document.createElement("button");
    x.textContent = "✕";
    x.style.cssText = "background:transparent;color:#fff3d6;border:0;font-size:16px";
    x.onclick = function () { bar.remove(); };
    bar.appendChild(btn); bar.appendChild(x);
    document.body.appendChild(bar);
  }
  setTimeout(function () {
    fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        if (!rel || !newer(rel.tag_name, APP_VERSION)) return;
        var apk = (rel.assets || []).find(function (a) { return /\.apk$/i.test(a.name); });
        show(rel.tag_name, apk ? apk.browser_download_url : rel.html_url);
      })
      .catch(function () { /* sin internet: el juego sigue normal */ });
  }, 2500);
})();
