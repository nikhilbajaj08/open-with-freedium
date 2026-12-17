// Runs on gemini.google.com: fetch any pending prompt, type it in, and send.
(async () => {
  const prompt = await chrome.runtime.sendMessage({ type: "getPrompt" });
  if (!prompt) return;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const find = async (fn, tries = 60) => {
    for (let i = 0; i < tries; i++) {
      const el = fn();
      if (el) return el;
      await wait(250);
    }
    return null;
  };

  const editor = await find(() =>
    document.querySelector('.ql-editor[contenteditable="true"], rich-textarea [contenteditable="true"], div[contenteditable="true"][role="textbox"]')
  );
  if (!editor) return;
  editor.focus();
  document.execCommand("insertText", false, prompt);

  const send = await find(() => {
    const b = document.querySelector('button[aria-label*="Send" i], button.send-button');
    return b && !b.disabled && b.getAttribute("aria-disabled") !== "true" ? b : null;
  }, 20);
  if (send) send.click(); // if not found, the prompt stays filled for manual send
})();
