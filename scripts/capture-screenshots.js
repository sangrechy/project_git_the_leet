const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(PROJECT_ROOT, 'assets');
const POPUP_DIR = path.join(PROJECT_ROOT, 'src/popup');

if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

// Clean any previous test files
['.preview_home.html', '.preview_recent.html', '.preview_backfill.html', '.preview_settings.html', '.test_tab.html'].forEach(f => {
  const p = path.join(POPUP_DIR, f);
  if (fs.existsSync(p)) fs.unlinkSync(p);
});

// Rich mock data representing an active user
const mockSubmissions = [
  {
    submissionId: '1001',
    frontendId: '1',
    problemTitle: 'Two Sum',
    problemSlug: 'two-sum',
    difficulty: 'Easy',
    language: 'python3',
    runtime: '38 ms',
    timestamp: Math.floor(Date.now() / 1000) - 180,
    status: 'synced',
    accepted: true,
    result: 'Accepted'
  },
  {
    submissionId: '1002',
    frontendId: '15',
    problemTitle: '3Sum',
    problemSlug: '3sum',
    difficulty: 'Medium',
    language: 'python3',
    runtime: '142 ms',
    timestamp: Math.floor(Date.now() / 1000) - 3600,
    status: 'synced',
    accepted: true,
    result: 'Accepted'
  },
  {
    submissionId: '1003',
    frontendId: '146',
    problemTitle: 'LRU Cache',
    problemSlug: 'lru-cache',
    difficulty: 'Medium',
    language: 'cpp',
    runtime: '45 ms',
    timestamp: Math.floor(Date.now() / 1000) - 7200,
    status: 'synced',
    accepted: true,
    result: 'Accepted'
  },
  {
    submissionId: '1004',
    frontendId: '42',
    problemTitle: 'Trapping Rain Water',
    problemSlug: 'trapping-rain-water',
    difficulty: 'Hard',
    language: 'python3',
    runtime: '52 ms',
    timestamp: Math.floor(Date.now() / 1000) - 86400,
    status: 'synced',
    accepted: true,
    result: 'Accepted'
  },
  {
    submissionId: '1005',
    frontendId: '206',
    problemTitle: 'Reverse Linked List',
    problemSlug: 'reverse-linked-list',
    difficulty: 'Easy',
    language: 'javascript',
    runtime: '41 ms',
    timestamp: Math.floor(Date.now() / 1000) - 172800,
    status: 'synced',
    accepted: true,
    result: 'Accepted'
  },
  {
    submissionId: '1006',
    frontendId: '53',
    problemTitle: 'Maximum Subarray',
    problemSlug: 'maximum-subarray',
    difficulty: 'Medium',
    language: 'golang',
    runtime: '63 ms',
    timestamp: Math.floor(Date.now() / 1000) - 259200,
    status: 'synced',
    accepted: true,
    result: 'Accepted'
  }
];

const mockStore = {
  leetcode_backup_settings: {
    githubToken: 'github_pat_11A9K87QZ0...DEMO_KEY_xyz789',
    repoOwner: 'sangrechy',
    repoName: 'leetcode-solutions',
    branch: 'main',
    syncContests: false,
    syncPaused: false
  },
  leetcode_backup_queue: mockSubmissions,
  leetcode_synced_ids: mockSubmissions.map(s => s.submissionId),
  leetcode_backup_last_sync: Date.now() - 1000 * 60 * 12,
  leetcode_graphql_stats: {
    easy: 195,
    medium: 235,
    hard: 52,
    total: 482,
    totalAvailable: 3400,
    username: 'sangrechy',
    timestamp: Date.now()
  },
  leetcode_total_questions: 3400
};

function generateHarnessHtml(activeTab, customScript = '') {
  let html = fs.readFileSync(path.join(POPUP_DIR, 'popup.html'), 'utf8');

  // Explicitly set active tab in static HTML
  if (activeTab !== 'home') {
    html = html.replace('class="tab-btn active" data-tab="home"', 'class="tab-btn" data-tab="home"');
    html = html.replace('id="pane-home" class="tab-pane active"', 'id="pane-home" class="tab-pane"');
    html = html.replace(`class="tab-btn" data-tab="${activeTab}"`, `class="tab-btn active" data-tab="${activeTab}"`);
    html = html.replace(`id="pane-${activeTab}" class="tab-pane"`, `id="pane-${activeTab}" class="tab-pane active"`);
  }

  const mockPreamble = `
  <script>
    window.mockStore = ${JSON.stringify(mockStore)};
    window.chrome = {
      runtime: {
        id: 'mock-extension-id',
        getURL: function(path) { return path; },
        sendMessage: function(msg, cb) {
          if (cb) cb({ success: true, count: 0 });
          return Promise.resolve({ success: true, count: 0 });
        },
        onMessage: {
          addListener: function() {},
          removeListener: function() {}
        }
      },
      storage: {
        local: {
          get: function(keys, cb) {
            let res = {};
            if (typeof keys === 'string') {
              res[keys] = window.mockStore[keys];
            } else if (Array.isArray(keys)) {
              keys.forEach(k => { res[k] = window.mockStore[k]; });
            } else if (keys && typeof keys === 'object') {
              Object.keys(keys).forEach(k => {
                res[k] = window.mockStore[k] !== undefined ? window.mockStore[k] : keys[k];
              });
            } else {
              res = { ...window.mockStore };
            }
            if (cb) cb(res);
            return Promise.resolve(res);
          },
          set: function(obj, cb) {
            Object.assign(window.mockStore, obj);
            if (cb) cb();
            return Promise.resolve();
          }
        }
      },
      tabs: {
        create: function() {}
      }
    };
  </script>
  `;

  const postScript = `
  <script>
    if (typeof SubmissionReader !== 'undefined') {
      SubmissionReader.prototype.fetchUserSolvedStats = async function() {
        return window.mockStore.leetcode_graphql_stats;
      };
    }

    window.addEventListener('load', () => {
      setTimeout(() => {
        // Ensure active tab button and pane have .active class
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        const btn = document.querySelector('.tab-btn[data-tab="${activeTab}"]');
        if (btn) btn.classList.add('active');
        const pane = document.getElementById('pane-${activeTab}');
        if (pane) pane.classList.add('active');

        ${customScript}
      }, 50);
    });
  </script>
  `;

  html = html.replace('<head>', '<head>' + mockPreamble);
  html = html.replace('</body>', postScript + '</body>');
  return html;
}

const tabsToCapture = [
  {
    name: 'screenshot-home',
    tab: 'home',
    title: 'Home Dashboard'
  },
  {
    name: 'screenshot-recent',
    tab: 'recent',
    title: 'Recent Submissions Feed'
  },
  {
    name: 'screenshot-backfill',
    tab: 'backfill',
    title: 'Historical Backfill',
    customScript: `
      const scanSummaryWrap = document.getElementById('backfill-scan-summary');
      if (scanSummaryWrap) scanSummaryWrap.style.display = 'block';

      const fCount = document.getElementById('backfill-found-count');
      if (fCount) fCount.textContent = '482';
      const sCount = document.getElementById('backfill-synced-count');
      if (sCount) sCount.textContent = '386';
      const nCount = document.getElementById('backfill-needed-count');
      if (nCount) nCount.textContent = '96';

      const scanBtn = document.getElementById('btn-scan-backfill');
      if (scanBtn) scanBtn.style.display = 'none';

      const startBtn = document.getElementById('btn-start-backfill');
      if (startBtn) startBtn.style.display = 'none';

      const pauseBtn = document.getElementById('btn-pause-backfill');
      if (pauseBtn) {
        pauseBtn.style.display = 'block';
        pauseBtn.textContent = 'Pause Backfill';
      }

      const progressWrap = document.getElementById('backfill-progress-wrap');
      if (progressWrap) progressWrap.style.display = 'block';

      const progressBar = document.getElementById('backfill-progress-bar');
      if (progressBar) progressBar.style.width = '80%';

      const progressPct = document.getElementById('backfill-progress-pct');
      if (progressPct) progressPct.textContent = '80%';

      const progressStatus = document.getElementById('backfill-progress-status');
      if (progressStatus) progressStatus.textContent = 'Syncing #146 LRU Cache...';
    `
  },
  {
    name: 'screenshot-settings',
    tab: 'settings',
    title: 'Settings & Repository Config',
    customScript: `
      const tokenInput = document.getElementById('setting-token');
      if (tokenInput) tokenInput.value = 'github_pat_11A9K87QZ0...';
      const ownerInput = document.getElementById('setting-owner');
      if (ownerInput) ownerInput.value = 'sangrechy';
      const repoInput = document.getElementById('setting-repo');
      if (repoInput) repoInput.value = 'leetcode-solutions';
      const branchInput = document.getElementById('setting-branch');
      if (branchInput) branchInput.value = 'main';
    `
  }
];

console.log('Capturing extension screenshots with Google Chrome headless...');

for (const t of tabsToCapture) {
  const htmlContent = generateHarnessHtml(t.tab, t.customScript || '');
  const tempPath = path.join(POPUP_DIR, `.__temp_${t.name}.html`);
  fs.writeFileSync(tempPath, htmlContent, 'utf8');

  const outPng = path.join(ASSETS_DIR, `${t.name}.png`);
  console.log(`[Chrome] Capturing ${t.title} -> ${outPng}`);

  const cmd = `google-chrome --headless=new --screenshot="${outPng}" --window-size=360,440 --virtual-time-budget=2500 "file://${tempPath}"`;
  execSync(cmd, { stdio: 'inherit' });

  try { fs.unlinkSync(tempPath); } catch (_) {}
}

// Mirror screenshot-recent.png to screenshot-queue.png for Chrome Web Store asset mapping
fs.copyFileSync(
  path.join(ASSETS_DIR, 'screenshot-recent.png'),
  path.join(ASSETS_DIR, 'screenshot-queue.png')
);

// Create Banner HTML referencing the captured images
const bannerHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>git the leet - Banner</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1280px;
      height: 640px;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: linear-gradient(135deg, #131417 0%, #1e2026 50%, #15171c 100%);
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      position: relative;
    }
    .background-decor {
      position: absolute;
      top: -120px;
      left: 20%;
      width: 600px;
      height: 350px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.18) 0%, rgba(139, 92, 246, 0) 70%);
      pointer-events: none;
      filter: blur(40px);
    }
    .header-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 32px 56px 14px 56px;
      position: relative;
      z-index: 2;
    }
    .brand-group {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .brand-logo {
      width: 64px;
      height: 64px;
      border-radius: 18px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
    }
    .brand-text h1 {
      font-size: 34px;
      font-weight: 800;
      letter-spacing: -0.6px;
      background: linear-gradient(90deg, #ffffff 0%, #c4b5fd 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .brand-text p {
      font-size: 14px;
      color: #94a3b8;
      margin-top: 3px;
      font-weight: 500;
    }
    .badges {
      display: flex;
      gap: 12px;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 7px 16px;
      border-radius: 24px;
      font-size: 13px;
      color: #e2e8f0;
      font-weight: 600;
    }
    .cards-row {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 28px;
      padding: 10px 48px 36px 48px;
      position: relative;
      z-index: 2;
    }
    .card-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .card-label {
      font-size: 12.5px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }
    .frame {
      width: 260px;
      height: 380px;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.1);
      background: #e0e5ec;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
  </style>
</head>
<body>
  <div class="background-decor"></div>
  <div class="header-bar">
    <div class="brand-group">
      <img src="../icons/icon-128.png" class="brand-logo" alt="git the leet">
      <div class="brand-text">
        <h1>git the leet</h1>
        <p>Effortless LeetCode to GitHub Backup & Portfolio Builder</p>
      </div>
    </div>
    <div class="badges">
      <span class="badge">⚡ Real-Time Sync</span>
      <span class="badge">🛡️ Contest Guard</span>
      <span class="badge">🌐 Universal Browser</span>
      <span class="badge">🔒 100% Local & Private</span>
    </div>
  </div>
  <div class="cards-row">
    <div class="card-wrap">
      <div class="card-label">Home Dashboard</div>
      <div class="frame">
        <img src="screenshot-home.png" alt="Home Dashboard">
      </div>
    </div>
    <div class="card-wrap">
      <div class="card-label">Recent Submissions</div>
      <div class="frame">
        <img src="screenshot-recent.png" alt="Recent Submissions">
      </div>
    </div>
    <div class="card-wrap">
      <div class="card-label">Historical Backfill</div>
      <div class="frame">
        <img src="screenshot-backfill.png" alt="Historical Backfill">
      </div>
    </div>
    <div class="card-wrap">
      <div class="card-label">Settings & Auth</div>
      <div class="frame">
        <img src="screenshot-settings.png" alt="Settings">
      </div>
    </div>
  </div>
</body>
</html>
`;

const tempBannerPath = path.join(ASSETS_DIR, '.__temp_banner.html');
fs.writeFileSync(tempBannerPath, bannerHtml, 'utf8');

const bannerPng = path.join(ASSETS_DIR, 'banner.png');
console.log(`[Chrome] Capturing Showcase Banner -> ${bannerPng}`);
const bannerCmd = `google-chrome --headless=new --screenshot="${bannerPng}" --window-size=1280,640 --virtual-time-budget=2000 "file://${tempBannerPath}"`;
execSync(bannerCmd, { stdio: 'inherit' });

try { fs.unlinkSync(tempBannerPath); } catch (_) {}

console.log('All screenshots and banner captured successfully in assets/ !');
