/* Tanzim Drafts · UI tab zoom slider (50%–150%, persisted). */
(function () {
  "use strict";
  if (window.__tdUiZoomLoaded) return;
  window.__tdUiZoomLoaded = true;

  var KEY = "tanzim_ui_tab_zoom_v1";
  var MIN = 50;
  var MAX = 150;
  var STEP = 5;
  var zoom = 100;
  var root = null;
  var applying = false;

  function clamp(n) {
    n = Math.round(Number(n) / STEP) * STEP;
    if (!isFinite(n)) n = 100;
    return Math.max(MIN, Math.min(MAX, n));
  }

  function readStored() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw == null || raw === "") return 100;
      return clamp(raw);
    } catch (e) {
      return 100;
    }
  }

  function save(n) {
    try { localStorage.setItem(KEY, String(n)); } catch (e) {}
  }

  function uiPanel() {
    return document.getElementById("hg-view-previews");
  }

  function uiActive() {
    if (document.getElementById("tz-auth-gate")) return false;
    var panel = uiPanel();
    return !!(panel && !panel.hidden);
  }

  function supportsZoom() {
    return typeof document.documentElement.style.zoom === "string" || "zoom" in document.documentElement.style;
  }

  function clearGrid(grid) {
    grid.classList.remove("td-ui-zoom-grid");
    grid.style.zoom = "";
    grid.style.width = "";
    grid.style.maxWidth = "";
    grid.style.transform = "";
    grid.style.marginBottom = "";
  }

  function applyZoom() {
    if (applying) return;
    applying = true;
    var panel = uiPanel();
    var z = zoom / 100;
    var active = uiActive();
    if (panel) panel.classList.toggle("td-ui-zoom-active", active && zoom !== 100);
    var grids = document.querySelectorAll("#hg-view-previews .hg-ip-grid");
    for (var i = 0; i < grids.length; i++) {
      var grid = grids[i];
      if (!active || zoom === 100) {
        clearGrid(grid);
        continue;
      }
      grid.classList.add("td-ui-zoom-grid");
      grid.style.maxWidth = "none";
      grid.style.width = (100 / z) + "%";
      if (supportsZoom()) {
        grid.style.transform = "";
        grid.style.marginBottom = "";
        grid.style.zoom = String(z);
      } else {
        grid.style.zoom = "";
        grid.style.transform = "scale(" + z + ")";
        var h = grid.scrollHeight;
        grid.style.marginBottom = ((z - 1) * h) + "px";
      }
    }
    applying = false;
  }

  function syncUi() {
    if (!root) return;
    var on = uiActive();
    root.classList.toggle("td-ui-zoom-on", on);
    root.hidden = !on;
    var range = root.querySelector("input");
    var pct = root.querySelector(".td-ui-zoom-pct");
    if (range) range.value = String(zoom);
    if (pct) pct.textContent = zoom + "%";
    applyZoom();
  }

  function setZoom(n) {
    zoom = clamp(n);
    save(zoom);
    syncUi();
  }

  function mount() {
    if (document.getElementById("td-ui-zoom")) {
      root = document.getElementById("td-ui-zoom");
      return;
    }
    root = document.createElement("div");
    root.id = "td-ui-zoom";
    root.hidden = true;
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "UI tab zoom");
    root.innerHTML =
      '<button type="button" class="td-ui-zoom-in" aria-label="Zoom in" title="Zoom in">+</button>' +
      '<input type="range" min="50" max="150" step="5" value="100" aria-label="UI zoom percent" />' +
      '<button type="button" class="td-ui-zoom-out" aria-label="Zoom out" title="Zoom out">−</button>' +
      '<button type="button" class="td-ui-zoom-pct" aria-label="Reset zoom to 100%" title="Reset to 100%">100%</button>';
    document.body.appendChild(root);

    root.querySelector(".td-ui-zoom-in").addEventListener("click", function () { setZoom(zoom + STEP); });
    root.querySelector(".td-ui-zoom-out").addEventListener("click", function () { setZoom(zoom - STEP); });
    root.querySelector(".td-ui-zoom-pct").addEventListener("click", function () { setZoom(100); });
    root.querySelector("input").addEventListener("input", function (e) { setZoom(e.target.value); });
  }

  function start() {
    zoom = readStored();
    mount();
    syncUi();
    var queued = false;
    new MutationObserver(function () {
      if (queued || applying) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        syncUi();
      });
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("click", function () {
      requestAnimationFrame(syncUi);
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
