/**
 * Multi-Browser Distribution Build Script for "git the leet"
 *
 * Generates tailored packages and manifests for:
 * - Chromium: Google Chrome, Brave, Microsoft Edge, Opera
 * - Gecko: Mozilla Firefox, Zen, LibreWolf
 *
 * Usage:
 *   node scripts/build.js
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const CHROMIUM_DIR = path.join(DIST_DIR, 'chromium');
const FIREFOX_DIR = path.join(DIST_DIR, 'firefox');

// Files and directories to copy into each build target
const ASSET_DIRECTORIES = ['icons', 'res', 'src', 'styles'];
const ASSET_FILES = ['LICENSE', 'README.md'];

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function cleanAndPrepare() {
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(CHROMIUM_DIR, { recursive: true });
  fs.mkdirSync(FIREFOX_DIR, { recursive: true });
}

function copyCommonAssets(targetDir) {
  for (const dir of ASSET_DIRECTORIES) {
    const srcDir = path.join(ROOT_DIR, dir);
    if (fs.existsSync(srcDir)) {
      copyDirRecursive(srcDir, path.join(targetDir, dir));
    }
  }

  for (const file of ASSET_FILES) {
    const srcFile = path.join(ROOT_DIR, file);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(targetDir, file));
    }
  }
}

function build() {
  console.log('Building cross-browser distribution packages...');
  cleanAndPrepare();

  const baseManifestPath = path.join(ROOT_DIR, 'manifest.json');
  const baseManifest = JSON.parse(fs.readFileSync(baseManifestPath, 'utf8'));

  // ==========================================
  // 1. Build Chromium Target (Chrome, Brave, Edge)
  // ==========================================
  console.log('Building Chromium target (dist/chromium)...');
  copyCommonAssets(CHROMIUM_DIR);

  const chromiumManifest = {
    ...baseManifest,
    background: {
      service_worker: 'src/background.js'
    }
  };
  delete chromiumManifest.browser_specific_settings;

  fs.writeFileSync(
    path.join(CHROMIUM_DIR, 'manifest.json'),
    JSON.stringify(chromiumManifest, null, 2) + '\n'
  );

  // ==========================================
  // 2. Build Firefox Target (Gecko)
  // ==========================================
  console.log('Building Firefox target (dist/firefox)...');
  copyCommonAssets(FIREFOX_DIR);

  const firefoxManifest = {
    ...baseManifest,
    background: {
      scripts: [
        'src/platform/browser-adapter.js',
        'src/queue.js',
        'src/github-uploader.js',
        'src/background.js'
      ]
    }
  };

  fs.writeFileSync(
    path.join(FIREFOX_DIR, 'manifest.json'),
    JSON.stringify(firefoxManifest, null, 2) + '\n'
  );

  console.log('Build complete!');
  console.log(' - dist/chromium (Ready for Chrome, Brave, and Edge)');
  console.log(' - dist/firefox  (Ready for Mozilla Firefox)');
}

build();
