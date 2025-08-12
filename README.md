# 🛡 Counter PhishStrike
**A Chrome Extension (Manifest V3) that blocks active phishing domains in real time using the OpenPhish feed or your own custom blocklist.**  
Built for speed, privacy, and simplicity — no external API keys, no telemetry, just pure protection.

---

## 📖 Table of Contents
1. [Overview](#overview)
2. [Features](#features)
3. [How It Works](#how-it-works)
4. [Project Structure](#project-structure)
5. [Installation (Developer Mode)](#installation-developer-mode)
6. [Usage](#usage)
7. [Using a Custom Blocklist](#using-a-custom-blocklist)
8. [Flow Diagram](#flow-diagram)
9. [Permissions Explained](#permissions-explained)
10. [Updating the Blocklist](#updating-the-blocklist)
11. [Development Notes](#development-notes)
12. [Roadmap](#roadmap)
13. [License](#license)
14. [Credits](#credits)
15. [Screenshots](#screenshots)

---

## Overview
Counter PhishStrike is a **Manifest V3 Chrome extension** that automatically fetches the latest list of active phishing domains from [OpenPhish](https://openphish.com), converts them into Chrome’s native blocking rules, and prevents your browser from loading them.

It can also block **your own list of domains** using the included `phishing_domains.txt` and `generate_rules.py` tools.

It is designed to be:
- **Lightweight** — Minimal memory/CPU footprint.
- **Private** — No telemetry, no user data collection.
- **Self-updating** — Refreshes blocklist every 24 hours automatically.
- **MV3-compliant** — Uses `declarativeNetRequest` for fast native blocking.

---

## Features
- 🚀 **Real-time protection** against thousands of active phishing domains.
- 🔄 **Automatic daily updates** (via `chrome.alarms`).
- 🖱 **Manual “Refresh Now”** button in popup.
- 📊 Shows **total blocked domains** in popup.
- 🧹 **Duplicate removal** from blocklist.
- 💾 Local storage for last update timestamp *(optional)*.
- ⚡ **Zero dependencies** — Pure JS + native browser APIs.
- 📝 Support for **custom offline blocklists**.

---

## How It Works
1. **On Install/Startup**  
   The extension downloads the OpenPhish feed (`feed.txt`), which contains active phishing URLs.
2. **Domain Extraction**  
   Each URL is parsed to extract the **hostname** (e.g., `badsite.com`), stripping `www.`.
3. **Deduplication & Limit**  
   Duplicate domains are removed. Due to MV3’s dynamic rule cap (~5000), the list is limited to ~4800 domains.
4. **Rule Creation**  
   For each domain, a blocking rule is created:
   ```json
   {
     "id": 1000001,
     "priority": 1,
     "action": { "type": "block" },
     "condition": {
       "urlFilter": "||badsite.com",
       "resourceTypes": ["main_frame"]
     }
   }
   ```
5. **Rule Installation**  
   Old rules are removed, new ones installed with `chrome.declarativeNetRequest.updateDynamicRules`.
6. **Daily Auto-Refresh**  
   A `chrome.alarms` job refreshes the rules every 24 hours.

---

## Project Structure
```
counter-phishstrike/
├─ manifest.json               # MV3 config, permissions, scripts
├─ background.js               # Service worker: fetches feeds, updates rules
├─ popup.html                  # Popup UI
├─ popup.js                    # Popup logic (status display, manual refresh)
├─ images/                     # Extension icons (16, 48, 128 px)
│  ├─ icon16.png
│  ├─ icon48.png
│  └─ icon128.png
├─ phishing_domains.txt        # (Optional) Your custom blocklist
├─ generate_rules.py           # Script to turn phishing_domains.txt into rules.json
├─ rules.json                  # Output from generate_rules.py (optional use)
├─ screenshots/                # UI screenshots for README
│  ├─ popup.png
│  └─ demo.gif
└─ README.md                   # This file
```

---

## Installation (Developer Mode)
1. **Clone this repo**
   ```bash
   git clone https://github.com/YOUR_USERNAME/counter-phishstrike.git
   cd counter-phishstrike
   ```
2. **Open Chrome Extensions**
   - Go to `chrome://extensions/`
   - Enable **Developer mode** (top right).
3. **Load unpacked**
   - Click **Load unpacked**
   - Select the `counter-phishstrike` folder.
4. **Verify**
   - The Counter PhishStrike icon appears in your toolbar.
   - Click it — you’ll see the status popup.

---

## Usage
- **View Status**  
  The popup shows:
  - Number of currently blocked domains.
  - Last updated time.
- **Refresh Now**  
  Click the **Refresh Now** button to pull the latest feed manually.
- **Auto-Update**  
  The list refreshes every 24 hours automatically.

---

## Using a Custom Blocklist
If you want to block your own list of domains:

1. Edit `phishing_domains.txt` — one domain per line:
   ```
   example.com
   badsite.org
   malicious.net
   ```
2. Run `generate_rules.py`:
   ```bash
   python generate_rules.py
   ```
3. This will create `rules.json` containing your blocklist in Chrome’s dynamic rules format.
4. You can modify `background.js` to load `rules.json` instead of fetching OpenPhish.

---

## Flow Diagram
```
Install / Startup
       │
       ▼
Fetch OpenPhish feed
       │
       ▼
Extract hostnames
       │
       ▼
Deduplicate + Limit (~4800)
       │
       ▼
Generate DNR blocking rules
       │
       ▼
Remove old rules + Install new rules
       │
       ▼
Daily alarm triggers → Refresh feed
```

---

## Permissions Explained
| Permission | Why it’s needed |
|------------|-----------------|
| `declarativeNetRequest` | Add/remove blocking rules. |
| `declarativeNetRequestWithHostAccess` | Match against all URLs. |
| `host_permissions: <all_urls>` | Allows rules to apply to any site. |
| `alarms` | Schedule automatic daily updates. |
| `storage` *(optional)* | Store “last updated” timestamp for popup display. |

---

## Updating the Blocklist
- **Automatic**: Runs daily via alarms.
- **Manual**: Click **Refresh Now** in the popup.
- **Offline custom list**: Use `generate_rules.py` + `phishing_domains.txt`.

---

## Development Notes
- **Dynamic Rule Limit**: MV3 supports ~5000 dynamic rules max.
- **Feed Reliability**: If OpenPhish is unavailable, manual refresh or custom list can be used.

---

## Roadmap
- [ ] Button to export/view blocked domain list from popup
- [ ] Multiple feed source support
- [ ] User-selectable update interval

---

## License
MIT License

---

## Credits
- **OpenPhish** for maintaining a public phishing feed.
- Chrome Extension APIs team.

---

## Screenshots

- **Popup View**  
  ![Popup View](screenshots/popup.png)

- **Extension Blocking a Phishing Site**  
  ![Blocked Page](screenshots/blocked.png)
