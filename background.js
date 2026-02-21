// background.js
const ACTIVE_LIMIT = 30;

// Initial setup
chrome.runtime.onInstalled.addListener(() => {
  console.log("Service Worker: Installed");
  chrome.storage.local.set({ activeTime: 0, timerRunning: true });
  // Create an alarm that Chrome allows
  chrome.alarms.create("CHECK_TIME", { periodInMinutes: 1 });
});

// Use a hybrid approach: Alarm for long-term, 
// and a local timer that runs ONLY while the worker is awake.
let localInterval = null;

function startHeartbeat() {
  if (localInterval) return;
  console.log("Service Worker: Heartbeat Started");

  localInterval = setInterval(async () => {
    const data = await chrome.storage.local.get(["activeTime", "timerRunning"]);

    if (!data.timerRunning) return;

    let newTime = (data.activeTime || 0) + 1;
    console.log("Current Progress:", newTime, "/", ACTIVE_LIMIT);

    if (newTime >= ACTIVE_LIMIT) {
      console.log("Service Worker: Triggering Break");
      triggerBreak();
      await chrome.storage.local.set({ activeTime: 0, timerRunning: false });
    } else {
      await chrome.storage.local.set({ activeTime: newTime });
    }
  }, 1000);
}

// background.js
async function triggerBreak() {
  chrome.tabs.query({ active: true, lastFocusedWindow: true }, (tabs) => {
    const activeTab = tabs[0];

    // Check if tab exists AND has a URL property
    if (!activeTab || !activeTab.url) {
      console.warn("Trigger Warning: No active tab with a valid URL found.");
      return;
    }

    // Now it's safe to use .startsWith()
    if (activeTab.url.startsWith("chrome://") || activeTab.url.startsWith("edge://")) {
      console.warn("Cannot show break on internal browser pages.");
      return;
    }

    console.log(`Sending SHOW_BREAK to: ${activeTab.url}`);
    chrome.tabs.sendMessage(activeTab.id, { action: "SHOW_BREAK" }, (response) => {
      if (chrome.runtime.lastError) {
        console.error("Message failed: ", chrome.runtime.lastError.message);
        console.log("HINT: Try refreshing the tab you are on.");
        // Reset timer so it tries again in a few seconds instead of getting stuck
        chrome.storage.local.set({ activeTime: 25, timerRunning: true });
      } else {
        console.log("Overlay confirmed by content script:", response);
      }
    });
  });
}
// Wake up the timer whenever the service worker starts
startHeartbeat();

// Also wake up on Alarms
chrome.alarms.onAlarm.addListener(() => {
  console.log("Service Worker: Woken by Alarm");
  startHeartbeat();
});

// Listen for reset from the overlay
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.action === "BREAK_COMPLETED" || message.action === "SKIP_BREAK") {
    console.log("Service Worker: Break ended, restarting timer.");
    chrome.storage.local.set({ activeTime: 0, timerRunning: true });

    // NEW: Tell the content script to remove the iframe
    if (sender.tab) {
      chrome.tabs.sendMessage(sender.tab.id, { action: "HIDE_BREAK" });
    }
  }
});