const PREFIX = "https://freedium-mirror.cfd/";

function openFreedium(url, tab) {
  if (!/^https?:\/\//i.test(url)) return;
  chrome.tabs.create({
    url: PREFIX + url,
    index: tab ? tab.index + 1 : undefined,
    active: true,
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "freedium",
    title: "Open with Freedium",
    contexts: ["link", "selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const url = info.linkUrl || (info.selectionText || "").trim();
  openFreedium(url, tab);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return;
  if (msg.type === "freedium") openFreedium(msg.url, sender.tab);
  if (msg.type === "freedium-gemini") {
    openFreedium(msg.url, sender.tab);
    const idx = sender.tab ? sender.tab.index + 2 : undefined;
    chrome.tabs.create({ url: "https://gemini.google.com/app", index: idx, active: false }, async (t) => {
      await chrome.storage.session.set({
        ["prompt_" + t.id]: "Summarize this article: " + PREFIX + msg.url,
      });
    });
  }
  if (msg.type === "getPrompt") {
    const key = "prompt_" + sender.tab.id;
    chrome.storage.session.get(key).then(async (r) => {
      await chrome.storage.session.remove(key);
      sendResponse(r[key] || null);
    });
    return true;
  }
});

chrome.action.onClicked.addListener((tab) => openFreedium(tab.url, tab));
