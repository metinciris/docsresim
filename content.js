'use strict';
// Drive'da resim açıkken en üstte ortada "⧉ 34001 kopyala" düğmesi gösterir; tıklayınca uzantısız adı panoya kopyalar.
// Hiçbir yere veri göndermez.
(() => {
  const IMG = /^[^\n\r\/\\]{1,200}\.(avif|jpe?g|png|webp|gif|heic|heif|bmp|tiff?|svg|jxl)$/i;
  const IMG_IN = /([^\n\r\/\\":;,]{1,200}\.(?:avif|jpe?g|png|webp|gif|heic|heif|bmp|tiff?|svg|jxl))(?=$|\s|["”’)])/i;
  const TOP = 110; // üst bant (px)
  const stem = name => name.replace(/\.[^.]+$/, "");

  const host = document.createElement("div");
  host.style.cssText = "position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483647;display:none";
  const root = host.attachShadow({mode: "closed"});
  root.innerHTML = `<style>button{font:600 13px system-ui,sans-serif;padding:6px 12px;border-radius:16px;border:1px solid #1a73e8;
background:#e8f0fe;color:#174ea6;cursor:pointer;white-space:nowrap;max-width:60vw;overflow:hidden;text-overflow:ellipsis;box-shadow:0 1px 4px rgba(0,0,0,.35)}
button.ok{background:#e6f4ea;border-color:#188038;color:#137333}</style><button type="button" title="Uzantısız dosya adını kopyala"></button>`;
  const btn = root.querySelector("button");
  (document.body || document.documentElement).append(host);

  let current = "", flash = 0;
  const label = () => { if (!flash) { btn.textContent = "⧉ " + stem(current) + " kopyala"; btn.classList.remove("ok"); } };

  btn.addEventListener("click", async e => {
    if (!e.isTrusted || !current) return;
    e.preventDefault(); e.stopPropagation();
    const text = stem(current);
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    btn.textContent = "✓ " + text + " kopyalandı"; btn.classList.add("ok");
    clearTimeout(flash);
    flash = setTimeout(() => { flash = 0; label(); }, 1500);
  });
  for (const ev of ["mousedown", "mouseup", "pointerdown", "pointerup", "keydown"]) btn.addEventListener(ev, e => e.stopPropagation());

  const visibleTop = el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top >= -5 && r.top < TOP && r.left < innerWidth && r.right > 0 ? r : null;
  };

  function findName() {
    let best = null;
    const consider = (name, el) => {
      const r = el && visibleTop(el);
      if (r && (!best || r.top < best.top || (r.top === best.top && r.left < best.left))) best = {name: name.trim(), top: r.top, left: r.left};
    };
    // 1) Üst banttaki görünen yazılar
    const walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(), i = 0; n && i < 20000; n = walker.nextNode(), i++) {
      const t = n.nodeValue.trim();
      if (t.length > 4 && t.length < 210 && IMG.test(t) && !host.contains(n.parentElement)) consider(t, n.parentElement);
    }
    // 2) Üst banttaki etiketler (aria-label, title, data-tooltip)
    if (!best) {
      for (const el of document.querySelectorAll("[aria-label], [title], [data-tooltip]")) {
        for (const a of ["aria-label", "title", "data-tooltip"]) {
          const v = el.getAttribute(a);
          const m = v && v.length < 300 && IMG_IN.exec(v);
          if (m) consider(m[1], el);
        }
      }
    }
    if (best) return best.name;
    // 3) Sekme başlığı: "34001.avif - Google Drive" (ayrı sekmede açılan resim)
    if (top === window) {
      const m = /^(.+?\.(?:avif|jpe?g|png|webp|gif|heic|heif|bmp|tiff?|svg|jxl))\s+-\s+Google Drive$/i.exec(document.title.trim());
      if (m) return m[1];
    }
    return "";
  }

  function update() {
    if (document.hidden || (top !== window && innerWidth < 400)) return;
    const name = findName();
    if (!name) { host.style.display = "none"; current = ""; return; }
    if (name !== current) { current = name; label(); }
    host.style.display = "block";
  }
  setInterval(update, 600);
})();
