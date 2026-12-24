/* Tanzim Drafts — Full-screen Password Lock (salted SHA-256) */
(function () {
  const SALT = "7369bd10fd18d89dbdff1c6eff944df0";
  const HASH = "ca15939c0ba0bb1efffa58e23f4de82e0a66784072e45f50b017f24659de9c11";
  const STORE_KEY = "tanzim_board_auth_v1";

  function isUnlocked() {
    try {
      return localStorage.getItem(STORE_KEY) === HASH || sessionStorage.getItem(STORE_KEY) === HASH;
    } catch (e) {
      return false;
    }
  }

  // Pure-JS SHA-256 fallback (for non-HTTPS/file://)
  function sha256Fallback(ascii) {
    function rightRotate(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), i, j, result = '';
    var words = [], asciiBitLength = ascii.length * 8;
    var hash = sha256Fallback.h = sha256Fallback.h || [];
    var k = sha256Fallback.k = sha256Fallback.k || [];
    var primeCounter = k.length, isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, .5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1/3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) {
      j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = (asciiBitLength);
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[i]
          + (w[i] = (i < 16) ? w[i] : (
              w[i - 16]
              + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
              + w[i - 7]
              + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
            ) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  async function hashInput(input) {
    const text = SALT + ":" + input;
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(text);
      const digest = await crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return sha256Fallback(unescape(encodeURIComponent(text)));
  }

  function addLockButton() {
    if (document.getElementById("tz-lock-btn")) return;
    const btn = document.createElement("button");
    btn.id = "tz-lock-btn";
    btn.title = "Lock board";
    btn.textContent = "Lock";
    btn.style.cssText = "position:fixed;bottom:14px;right:14px;z-index:99990;background:rgba(15,17,22,0.85);color:#cbd5e1;border:1px solid rgba(255,255,255,0.12);border-radius:999px;padding:6px 12px;font:500 12px/1 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;cursor:pointer;backdrop-filter:blur(8px);opacity:0.65;transition:opacity .15s;";
    btn.onmouseenter = () => btn.style.opacity = "1";
    btn.onmouseleave = () => btn.style.opacity = "0.65";
    btn.onclick = () => {
      try { localStorage.removeItem(STORE_KEY); sessionStorage.removeItem(STORE_KEY); } catch (e) {}
      location.reload();
    };
    document.body.appendChild(btn);
  }

  if (isUnlocked()) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", addLockButton);
    } else {
      addLockButton();
    }
    return;
  }

  // Hide board immediately before paint
  const hideStyle = document.createElement("style");
  hideStyle.id = "tz-gate-hide";
  hideStyle.textContent = "body > *:not(#tz-auth-gate) { display: none !important; } body { background: #090b10 !important; margin: 0 !important; overflow: hidden !important; }";
  document.head.appendChild(hideStyle);

  function mountGate() {
    if (document.getElementById("tz-auth-gate")) return;
    const gate = document.createElement("div");
    gate.id = "tz-auth-gate";
    gate.style.cssText = "position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at top,#141926 0%,#090b10 65%);padding:20px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#f8fafc;";
    gate.innerHTML = `
      <form id="tz-auth-form" style="width:100%;max-width:340px;background:rgba(18,22,31,0.9);border:1px solid rgba(255,255,255,0.1);border-radius:18px;padding:28px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.55);backdrop-filter:blur(16px);">
        <div style="font-size:18px;font-weight:600;letter-spacing:-0.01em;margin-bottom:6px;">Private Board</div>
        <div style="font-size:13px;color:#94a3b8;margin-bottom:18px;">Enter password to continue</div>
        <input id="tz-auth-input" type="password" autocomplete="current-password" placeholder="Password" autofocus
          style="width:100%;box-sizing:border-box;padding:12px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#0d111a;color:#f8fafc;font-size:15px;outline:none;margin-bottom:12px;" />
        <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:#94a3b8;margin-bottom:16px;cursor:pointer;user-select:none;">
          <input id="tz-auth-remember" type="checkbox" checked style="accent-color:#6366f1;" />
          Remember this device
        </label>
        <button type="submit"
          style="width:100%;padding:12px;border:none;border-radius:10px;background:#6366f1;color:#fff;font-size:14px;font-weight:600;cursor:pointer;">
          Unlock
        </button>
        <div id="tz-auth-err" style="min-height:18px;margin-top:10px;font-size:12px;color:#f87171;text-align:center;"></div>
      </form>
    `;
    document.body.appendChild(gate);

    const form = document.getElementById("tz-auth-form");
    const input = document.getElementById("tz-auth-input");
    const remember = document.getElementById("tz-auth-remember");
    const err = document.getElementById("tz-auth-err");
    setTimeout(() => input.focus(), 50);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      err.textContent = "";
      const val = input.value || "";
      const h = await hashInput(val);
      if (h === HASH) {
        try {
          if (remember.checked) localStorage.setItem(STORE_KEY, HASH);
          else sessionStorage.setItem(STORE_KEY, HASH);
        } catch (ex) {}
        hideStyle.remove();
        gate.remove();
        addLockButton();
      } else {
        err.textContent = "Wrong password";
        input.value = "";
        input.focus();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountGate);
  } else {
    mountGate();
  }
})();
