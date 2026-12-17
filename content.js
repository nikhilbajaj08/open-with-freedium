// Hold "F" and left-click a link to open it via Freedium.
let fHeld = false;
let gHeld = false;

addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if ((k === "f" || k === "g") && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const t = e.target;
    const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (!typing) { if (k === "f") fHeld = true; else gHeld = true; }
  }
}, true);

addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "f") fHeld = false;
  if (k === "g") gHeld = false;
}, true);

addEventListener("blur", () => { fHeld = false; gHeld = false; });

addEventListener("click", (e) => {
  if (!(fHeld || gHeld) || e.button !== 0) return;
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  e.preventDefault();
  e.stopPropagation();
  chrome.runtime.sendMessage({ type: gHeld ? "freedium-gemini" : "freedium", url: a.href });
}, true);
