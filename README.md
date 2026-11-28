<div align="center">

# ⚡ git the leet

**Effortless, Zero-Trust LeetCode to GitHub Solution Backup & Portfolio Builder**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-success.svg)](manifest.json)
[![Browsers](https://img.shields.io/badge/Browsers-Chrome%20%7C%20Brave%20%7C%20Edge%20%7C%20Firefox-orange.svg)](#-installation--browser-setup)
[![Privacy: Zero Telemetry](https://img.shields.io/badge/Privacy-100%25%20Local%20%26%20Private-brightgreen.svg)](#-security--zero-trust-privacy)

<br>

<img src="assets/banner.png" alt="git the leet showcase banner" width="100%">

</div>

---

## 📖 Overview

**git the leet** is a lightweight, high-performance browser extension that automatically captures your accepted LeetCode practice solutions and syncs them directly to your designated GitHub repository with rich runtime metadata.

Built with an authentic neumorphic (Soft UI) interface and a decoupled universal browser adapter, it operates **100% locally on your machine**—no telemetry, no third-party cloud intermediaries, and strict protections against running during live competitions.

---

## 📸 Visual Showcase

<div align="center">
<table>
  <tr>
    <td align="center" width="25%">
      <strong>🏠 Home Dashboard</strong><br>
      <sub>Authoritative GraphQL Solved Gauge & Mascot Jane</sub><br><br>
      <img src="assets/screenshot-home.png" alt="Home Dashboard" width="100%">
    </td>
    <td align="center" width="25%">
      <strong>⏱️ Recent Feed</strong><br>
      <sub>Filterable Submissions with Relative Time & Language</sub><br><br>
      <img src="assets/screenshot-recent.png" alt="Recent Feed" width="100%">
    </td>
    <td align="center" width="25%">
      <strong>⏳ Historical Backfill</strong><br>
      <sub>Account History Scanner with Live Paced Progress</sub><br><br>
      <img src="assets/screenshot-backfill.png" alt="Historical Backfill" width="100%">
    </td>
    <td align="center" width="25%">
      <strong>⚙️ Settings & Auth</strong><br>
      <sub>Fine-Grained Token, Target Branch & Contest Toggle</sub><br><br>
      <img src="assets/screenshot-settings.png" alt="Settings & Auth" width="100%">
    </td>
  </tr>
</table>

<br>

<p><strong>🌐 Live In-Browser Execution (Chrome Toolbar)</strong></p>
<img src="assets/screenshot-in-browser.png" alt="git the leet running in Google Chrome" width="560">

</div>

---

## 🌟 Core Features

- ⚡ **Real-Time Automatic Sync**: Watches practice submissions unobtrusively and commits solution code and metadata the moment an **Accepted** verdict is rendered.
- 🛡️ **Intelligent Contest Guard**: Live contest routes (`/contest/`) are strictly guarded by default, guaranteeing zero interference during timed coding competitions.
- 🌐 **Universal Browser Engine**: Fully compatible with Blink (Google Chrome, Brave, Microsoft Edge, Opera) and Gecko (Mozilla Firefox) via a unified platform adapter layer.
- 🗄️ **Local Queue & Smart Deduplication**: Persists pending and completed submissions in local storage. Automatically prevents duplicate commits using unique submission IDs.
- 🔄 **Safe, Conflict-Free Git Engine**: Implements SHA-aware GitHub REST API synchronization to update existing problems smoothly without merge conflicts.
- ⏳ **Historical Backfill**: Seamlessly scans your authenticated LeetCode account's past accepted problems and syncs them with rate-pacing controls and resumption support.
- 🔒 **Zero-Trust Privacy & Security**: Operates completely in your browser. GitHub credentials stay in secure local browser storage and connect exclusively to `api.github.com`.

---

## 📁 Repository Structure

```text
project_git_the_leet/
├── manifest.json              # Universal Extension Manifest (MV3)
├── assets/                    # Screenshots, banners, and store media
│   ├── banner.png
│   ├── screenshot-home.png
│   ├── screenshot-recent.png
│   ├── screenshot-backfill.png
│   ├── screenshot-settings.png
│   └── screenshot-in-browser.png
├── icons/                     # Extension mascot & UI icons (16 to 256px)
├── res/                       # Chibi Jane animated mascots & assets
├── scripts/
│   ├── build.js               # Multi-browser store distribution packager
│   └── capture-screenshots.js # Headless Chrome screenshot automation
├── src/
│   ├── background.js          # Service Worker (Chrome) / Event Page (Firefox)
│   ├── content.js             # Problem page observer & DOM bridge
│   ├── contest-guard.js       # Contest route detector & execution shield
│   ├── submission-reader.js   # LeetCode GraphQL & REST details fetcher
│   ├── queue.js               # Local storage queue & lifecycle state manager
│   ├── github-uploader.js     # GitHub REST API commit & branch engine
│   ├── platform/
│   │   └── browser-adapter.js # Unified cross-browser runtime abstraction
│   └── popup/
│       ├── popup.html         # Neumorphic app chassis & tab views
│       ├── popup.js           # Navigation, chart gauge & feed controller
│       └── settings.js        # GitHub configuration & token verification
├── styles/
│   └── popup.css              # Neumorphic soft UI styling & dual themes
├── CHROMEWEBSTORE.md          # Chrome Web Store listing metadata & asset specs
├── LICENSE                    # MIT Open Source License
└── README.md
```

---

## 📊 Data Saved Per Submission

Each accepted submission is cleanly organized into a standardized folder structure using the 4-digit zero-padded problem number and slug:

```text
your-backup-repo/
└── leetcode_problem/
    └── 0001-two-sum/
        ├── solution.py
        └── metadata.json
```

### 📄 Example `metadata.json`

```json
{
  "submission_id": "123456789",
  "problem_id": "1",
  "frontend_id": "1",
  "problem_title": "Two Sum",
  "problem_slug": "two-sum",
  "difficulty": "Easy",
  "language": "python3",
  "timestamp": 1728663414,
  "submitted_at": "2026-10-11T16:16:54.000Z",
  "result": "Accepted",
  "runtime": "38 ms",
  "runtime_percentile": "88.4%",
  "memory": "16.5 MB",
  "memory_percentile": "76.2%",
  "problem_url": "https://leetcode.com/problems/two-sum/"
}
```

---

## 🚀 Installation & Browser Setup

### 🌐 Chromium Browsers (Google Chrome, Brave, Microsoft Edge)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/sangrechy/project_git_the_leet.git
   ```
2. Open your browser and navigate to the extensions page:
   - **Google Chrome**: `chrome://extensions/`
   - **Brave Browser**: `brave://extensions/`
   - **Microsoft Edge**: `edge://extensions/`
3. Toggle on **Developer mode** in the upper-right corner.
4. Click **Load unpacked** in the top toolbar.
5. Select this project root folder (containing `manifest.json`).
6. Pin **git the leet** to your toolbar for immediate access!

### 🦊 Mozilla Firefox

Firefox Desktop restricts background service workers in Manifest V3. To run in Firefox:

1. Generate the tailored Firefox distribution package:
   ```bash
   node scripts/build.js
   ```
2. In Firefox, navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...**.
4. Select `dist/firefox/manifest.json`.

---

## ⚙️ Setup & Configuration

### 🔑 Step 1: Create a Fine-Grained GitHub Token

To follow the security principle of least privilege:

1. Navigate to GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** (or visit [GitHub Token Settings](https://github.com/settings/tokens?type=beta)).
2. Click **Generate new token**.
3. Set a descriptive name (e.g., `git-the-leet-backup`).
4. Under **Repository access**, select **Only select repositories** and pick your designated backup repository.
5. Under **Permissions**, expand **Repository permissions** and set:
   - **Contents**: `Read and write` (all other permissions remain `None`).
6. Click **Generate token** and copy your token string.

### 🛠️ Step 2: Configure Extension Settings

1. Click the **git the leet** extension icon in your browser toolbar.
2. Switch to the **Settings** tab.
3. Enter your details:
   - **GitHub Personal Access Token**: Paste your fine-grained token.
   - **Repository Owner**: Your GitHub username or organization name.
   - **Repository Name**: The name of your backup repository (e.g. `leetcode-solutions`).
   - **Target Branch**: Destination branch to commit solutions to (default: `main`).
   - **Sync Contest Submissions**: Leave disabled (recommended) to prevent running during contests.
4. Click **Test Connection** to confirm token validity and repository write access.
5. Click **Save Settings**.

---

## 🔄 How It Works

### ⚡ 1. New Submission Flow

```mermaid
flowchart TD
    A[Solve LeetCode Practice Problem] --> B{Contest Guard}
    B -- Contest Route /contest/ --> C[Exit Cleanly / Stand Down]
    B -- Practice Route --> D[Observe DOM Submission Result]
    D --> E{Verdict Accepted?}
    E -- No --> D
    E -- Yes --> F[Submission Reader Queries GraphQL/REST Details]
    F --> G[Enqueued Locally in Chrome Storage as Pending]
    G --> H[GitHub Uploader Pushes Solution & Metadata]
    H -- Success --> I[Marked Synced & Submission ID Recorded]
    H -- Network Failure --> J[Flagged for Automatic or One-Click Retry]
```

1. You work on any LeetCode practice problem.
2. The **Contest Guard** continuously evaluates the active URL. If you enter a live contest, all hooks are cleanly disabled.
3. When you submit your code, the DOM observer monitors for the **Accepted** verdict.
4. The **Submission Reader** fetches the submission ID, complete code, language, runtime, memory, and question slug.
5. The submission is queued in local storage with status `pending`.
6. The **GitHub Uploader** creates or updates `leetcode_problem/XXXX-slug/solution.<ext>` and `metadata.json` via the GitHub REST API.
7. Upon confirmation, the status updates to `synced`. If offline, items safely remain in the queue for automatic retry.

### ⏳ 2. Historical Backfill Flow

1. Open the popup and select the **Backfill** tab.
2. Click **Scan Submissions**.
3. The extension scans your authenticated account history, identifying accepted submissions and comparing them against already-backed-up solutions.
4. Inspect the summary counts: **Found**, **Backed Up**, and **To Backup**.
5. Click **Start Backfill**. Submissions are uploaded with rate-pacing delays to respect GitHub API limits.
6. Progress is persisted locally after each submission, allowing backfills to be paused, resumed, or recovered seamlessly after interruptions.

---

## 🛠️ Build & Automation Tooling

The project includes built-in automation scripts:

- **Cross-Browser Store Packager**:
  ```bash
  node scripts/build.js
  ```
  Generates production-ready builds in `dist/chromium/` and `dist/firefox/`.

- **Automated Headless Screenshot Engine**:
  ```bash
  node scripts/capture-screenshots.js
  ```
  Uses Google Chrome in headless mode (`--headless=new`) to capture high-resolution screenshots of all popup tabs and generate the multi-view showcase banner in `assets/`.

---

## 🔒 Security & Zero-Trust Privacy

- **100% Local Execution**: All logic runs exclusively inside your browser sandbox. No telemetry, third-party analytics, or external proxies are ever contacted.
- **Strict Credential Isolation**: Your GitHub token is stored solely within your browser's private extension storage and sent only to official GitHub endpoints (`https://api.github.com`).
- **No Cookie Exfiltration**: LeetCode authentication cookies and session headers never leave your browser.
- **Clean Architecture**: Platform abstraction is modularized in `src/platform/browser-adapter.js`, separating browser runtime quirks from business logic.

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).
