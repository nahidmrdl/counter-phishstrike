async function updateRules() {
  try {
    const url = "https://openphish.com/feed.txt";
    const text = await (await fetch(url)).text();

    const domains = text.split(/\r?\n/).map(line => {
      try {
        const u = new URL(line.trim());
        let d = u.hostname;
        if (d.startsWith("www.")) d = d.slice(4);
        return d;
      } catch { return null; }
    }).filter(Boolean);

    const uniqueDomains = [...new Set(domains)];
    const LIMITED = uniqueDomains.slice(0, 4800);

    const rules = LIMITED.map((domain, idx) => ({
      id: 1000000 + idx + 1,
      priority: 1,
      action: { type: "block" },
      condition: { urlFilter: `||${domain}`, resourceTypes: ["main_frame"] }
    }));

    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: existing.map(r => r.id),
      addRules: rules
    });


    console.log(`Counter PhishStrike: loaded ${rules.length} dynamic rules`);
  } catch (e) {
    console.error("Counter PhishStrike: failed to load dynamic rules", e);
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "refreshRules") {
        updateRules().then(() => {
            chrome.declarativeNetRequest.getDynamicRules().then(rules => {
                sendResponse({ success: true, count: rules.length });
            });
        }).catch(err => {
            console.error(err);
            sendResponse({ success: false });
        });
        return true; 
    }
});


chrome.runtime.onInstalled.addListener(async () => {
  await updateRules();
  // create a daily alarm (every 24 hours)
  chrome.alarms.create("refreshPhishList", { periodInMinutes: 60 * 24 });
});

// refresh after browser restarts
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create("refreshPhishList", { periodInMinutes: 60 * 24 });
  updateRules();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "refreshPhishList") {
    updateRules();
  }
});
