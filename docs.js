(() => {
  "use strict";
  const id = "docsresim-numbers";
  const host = document.createElement("span");
  host.id = id;
  host.style.cssText = "display:inline-flex;vertical-align:middle;margin-left:8px";
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
    <style>
      :host { font: 14px Arial,sans-serif; }
      div { display:flex; gap:4px; }
      button { background:transparent; border:0; border-radius:5px; color:#202124;
        min-width:28px; padding:0 7px; font:500 14px/26px Arial,sans-serif;
        cursor:pointer; white-space:nowrap; }
      button:hover,button:focus-visible,button[aria-expanded=true] { background:#e8f0fe; color:#174ea6 }
      section,output { position:fixed; z-index:2147483647; border-radius:8px;
        background:white; padding:8px; box-shadow:0 2px 10px #0003; }
      section:not([hidden]) { display:grid; grid-template-columns:repeat(3,38px); gap:3px; }
      output { bottom:52px; left:50%; transform:translateX(-50%); background:#303134;
        color:white; font:14px/22px Arial,sans-serif; padding:10px 16px; }
    </style>
    <div role="group" aria-label="Numaralı satır ekle"></div>
    <section hidden id="choices" aria-label="7 ile 15 arasında satır sayısı"></section>
    <output hidden></output>`;
  const bar = root.querySelector("div");
  const choices = root.querySelector("section");
  const status = root.querySelector("output");
  let timer;
  function notify(message) {
    clearTimeout(timer);
    status.textContent = message;
    status.hidden = false;
    timer = setTimeout(() => status.hidden = true, 5000);
  }

  async function insert(count) {
    const text = Array.from({ length: count }, (_, i) => (i + 1) + "- ").join("\n");
    try {
      // Docs handles clipboard events in its keyboard input iframe.
      const frame = document.querySelector("iframe.docs-texteventtarget-iframe");
      const doc = frame?.contentDocument;
      const editor = doc?.querySelector('[contenteditable="true"],[contenteditable=""],[contenteditable="plaintext-only"]');
      if (editor) {
        editor.focus({ preventScroll: true });
        const data = new DataTransfer();
        data.setData("text/plain", text);
        const paste = new ClipboardEvent("paste", {
          clipboardData: data, bubbles: true, cancelable: true, composed: true
        });
        if (!editor.dispatchEvent(paste)) return;
      }
    } catch {
      // A different iframe origin can prevent access to the input target.
    }
    try {
      await navigator.clipboard.writeText(text);
      notify("Satırlar kopyalandı. Belgeye Ctrl+V ile yapıştırabilirsiniz.");
    } catch {
      notify("Satırlar eklenemedi. Düzenleme ve pano izinlerini kontrol edin.");
    }
  }

  const more = document.createElement("button");
  more.type = "button";
  more.textContent = "Daha ▾";
  more.setAttribute("aria-controls", choices.id);
  function close() {
    choices.hidden = true;
    more.setAttribute("aria-expanded", "false");
  }
  close();
  more.onclick = () => {
    if (!choices.hidden) return close();
    const rect = more.getBoundingClientRect();
    choices.style.top = rect.bottom + 3 + "px";
    choices.style.left = Math.max(0, Math.min(rect.left, innerWidth - 144)) + "px";
    choices.hidden = false;
    more.setAttribute("aria-expanded", "true");
  };
  for (let n = 2; n <= 15; n++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(n);
    button.title = n + " numaralı satır ekle";
    button.onclick = event => {
      if (!event.isTrusted) return;
      close();
      insert(n);
    };
    (n <= 6 ? bar : choices).append(button);
  }
  bar.append(more);

  // Keep the caret in Docs and avoid triggering the native menu handlers.
  for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) {
    root.addEventListener(type, event => {
      if (type === "mousedown") event.preventDefault();
      event.stopPropagation();
    });
  }
  document.addEventListener("pointerdown", e => {
    if (e.target !== host) close();
  }, true);
  window.addEventListener("keydown", e => {
    if (e.key === "Escape") close();
  }, true);
  window.addEventListener("resize", close);
  window.addEventListener("blur", close);

  function mount() {
    if (host.isConnected) return;
    const menu = document.getElementById("docs-menubar");
    if (!menu || document.getElementById(id)) return;
    const help = menu.querySelector("#docs-help-menu, [aria-label='Yardım'], [aria-label='Help']");
    if (help) help.after(host);
    else menu.append(host);
  }
  mount();
  new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
})();
