function setStatus(text, statusClass) {
    const statusEl = document.getElementById("status");
    statusEl.textContent = text;
    statusEl.className = statusClass;
}

async function updateStatusDisplay() {
    try {
        const rules = await chrome.declarativeNetRequest.getDynamicRules();
        if (rules.length > 0) {
            setStatus(`Blocking ${rules.length} domains`, "green");
        } else {
            setStatus("No domains blocking", "red");
        }
    } catch (e) {
        setStatus("Error loading status", "red");
        console.error(e);
    }
}

document.getElementById("refreshBtn").addEventListener("click", () => {
    setStatus("Refreshing...", "yellow");
    chrome.runtime.sendMessage({ action: "refreshRules" }, (response) => {
        if (chrome.runtime.lastError) {
            setStatus("Refresh failed", "red");
            return;
        }
        if (response && response.success) {
            setStatus(`Blocking ${response.count} domains`, "green");
        }
    });
});

document.getElementById("viewListBtn").addEventListener("click", async () => {
    const rules = await chrome.declarativeNetRequest.getDynamicRules();
    const domains = rules.map(r => r.condition.urlFilter.replace("||", ""));
    
    // Create a blob URL so user can see/download
    const blob = new Blob([domains.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    chrome.tabs.create({ url: url });
});

updateStatusDisplay();
