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
    if (!e.isTrusted) return;
    update();
    if (!current) return;
    e.preventDefault(); e.stopPropagation();
    const file = current, text = stem(file);
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    if (current !== file) return;
    btn.textContent = "✓ " + text + " kopyalandı"; btn.classList.add("ok");
    clearTimeout(flash);
    flash = setTimeout(() => { flash = 0; label(); }, 1500);
  });
  for (const ev of ["mousedown", "mouseup", "pointerdown", "pointerup", "keydown"]) btn.addEventListener(ev, e => e.stopPropagation());

  const preview = 'dialog,[role="dialog"],[aria-modal="true"]';
  const skip = 'script,style,noscript,[hidden],[inert],[aria-hidden="true"],[role="row"],[role="gridcell"],[role="option"],[role="listitem"],tr';

  function findName() {
    let best = null;
    const consider = (name, el, direct) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.top < -5 || r.top >= TOP ||
          r.left >= innerWidth || r.right <= 0) return;
      const x = (Math.max(0,r.left) + Math.min(innerWidth,r.right)) / 2;
      const y = Math.max(0, r.top + r.height / 2);
      // Önizlemenin altında kalan satırların da ekran koordinatları vardır.
      const front = document.elementsFromPoint(x,y).find(node => node !== host);
      if (!front || !el.contains(front)) return;
      const score = (el.closest(preview) ? 8 : 0) +
        (el.closest('[role="toolbar"],[role="heading"],h1,h2') ? 2 : 0) + Number(direct);
      if (!best || score > best.score || (score === best.score && r.top < best.top))
        best = {name: name.trim(), score, top:r.top};
    };
    // Liste alt ağaçlarını atla. Uzun klasörlerde başlık DOM'un sonunda olabilir.
    const walker = document.createTreeWalker(document.body || document.documentElement,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, node =>
        node.nodeType === 1 && (node === host || node.matches(skip))
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 3) {
        const t = n.nodeValue.trim();
        if (IMG.test(t)) consider(t, n.parentElement, true);
      } else {
        for (const a of ["title","data-tooltip","aria-label"]) {
          const v = n.getAttribute(a)?.trim();
          if (!v || v.length >= 300) continue;
          const m = IMG_IN.exec(v);
          if (m) consider(m[1], n, false);
        }
      }
    }
    if (best?.score >= 8) return best.name;
    if (top === window) {
      const title = document.title.trim().replace(/\s+-\s+Google Drive$/i, "");
      if (IMG.test(title)) return title;
    }
    return best?.name || "";
  }

  function update() {
    if (document.hidden || (top !== window && innerWidth < 400)) return;
    const name = findName();
    if (name !== current) {
      clearTimeout(flash);
      flash = 0;
      current = name;
      if (name) label();
    }
    host.style.display = name ? "block" : "none";
  }
  let pending;
  function schedule() {
    if (!pending) pending = setTimeout(() => { pending = 0; update(); }, 80);
  }
  new MutationObserver(schedule).observe(document.documentElement, {
    childList:true, subtree:true, characterData:true, attributes:true,
    attributeFilter:["title","data-tooltip","aria-label","aria-hidden","hidden"]
  });
  document.addEventListener("visibilitychange", schedule);
  setInterval(update, 700);
  update();
})();
