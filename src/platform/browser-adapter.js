/**
 * Universal Browser API Adapter for "git the leet"
 *
 * Provides a unified, decoupled abstraction layer over browser extension APIs.
 * Supports:
 * - Google Chrome
 * - Brave Browser
 * - Microsoft Edge
 * - Mozilla Firefox
 *
 * Normalizes:
 * - Storage (Promise-based get/set/onChanged)
 * - Messaging (runtime.sendMessage, runtime.onMessage)
 * - Navigation & Tabs (tabs.create)
 * - Runtime state & URL resolution (runtime.getURL, runtime.id)
 */

(function (root) {
  'use strict';

  // Detect available extension namespace (browser standard vs chrome legacy)
  const isBrowserDefined = typeof browser !== 'undefined' && Boolean(browser && browser.runtime);
  const isChromeDefined = typeof chrome !== 'undefined' && Boolean(chrome && chrome.runtime);
  const rawApi = isBrowserDefined ? browser : (isChromeDefined ? chrome : null);

  class BrowserAdapter {
    /**
     * Raw underlying browser API instance (either `browser` or `chrome`)
     */
    static get raw() {
      return rawApi;
    }

    /**
     * Checks if the extension context is active and valid (not invalidated by reload)
     */
    static isContextValid() {
      try {
        return Boolean(rawApi && rawApi.runtime && Boolean(rawApi.runtime.id));
      } catch (_) {
        return false;
      }
    }

    /**
     * Resolves extension-relative path to full browser URL (chrome-extension:// or moz-extension://)
     */
    static getURL(path) {
      if (!rawApi || !rawApi.runtime || !rawApi.runtime.getURL) return path;
      return rawApi.runtime.getURL(path);
    }

    /**
     * Storage operations (Promise-based across all browsers)
     */
    static storage = {
      async get(keys) {
        if (!BrowserAdapter.isContextValid() || !rawApi.storage || !rawApi.storage.local) {
          return {};
        }

        // Modern browsers (Firefox native, Chrome MV3) return promises when callback is omitted
        try {
          const res = rawApi.storage.local.get(keys);
          if (res && typeof res.then === 'function') {
            return await res;
          }
        } catch (_) {}

        // Fallback for callback-only environments
        return new Promise((resolve) => {
          try {
            rawApi.storage.local.get(keys, (items) => {
              const err = rawApi.runtime ? rawApi.runtime.lastError : null;
              if (err) {
                resolve({});
              } else {
                resolve(items || {});
              }
            });
          } catch (_) {
            resolve({});
          }
        });
      },

      async set(items) {
        if (!BrowserAdapter.isContextValid() || !rawApi.storage || !rawApi.storage.local) {
          return;
        }

        try {
          const res = rawApi.storage.local.set(items);
          if (res && typeof res.then === 'function') {
            return await res;
          }
        } catch (_) {}

        return new Promise((resolve, reject) => {
          try {
            rawApi.storage.local.set(items, () => {
              const err = rawApi.runtime ? rawApi.runtime.lastError : null;
              if (err) {
                reject(new Error(err.message));
              } else {
                resolve();
              }
            });
          } catch (e) {
            reject(e);
          }
        });
      },

      onChanged(listener) {
        if (rawApi && rawApi.storage && rawApi.storage.onChanged) {
          rawApi.storage.onChanged.addListener(listener);
        }
      }
    };

    /**
     * Messaging operations
     */
    static runtime = {
      sendMessage(message, options = {}) {
        const retries = options.retries !== undefined ? options.retries : 2;
        const retryDelay = options.retryDelay || 350;

        return new Promise((resolve, reject) => {
          const attemptSend = (attemptsLeft) => {
            if (!BrowserAdapter.isContextValid()) {
              return reject(new Error('Extension context invalidated.'));
            }

            try {
              rawApi.runtime.sendMessage(message, (response) => {
                const err = rawApi.runtime ? rawApi.runtime.lastError : null;
                if (err) {
                  const errMsg = err.message || '';
                  if (
                    attemptsLeft > 0 &&
                    (errMsg.includes('Could not establish connection') ||
                     errMsg.includes('Receiving end does not exist'))
                  ) {
                    setTimeout(() => attemptSend(attemptsLeft - 1), retryDelay);
                    return;
                  }
                  return reject(new Error(errMsg));
                }
                resolve(response);
              });
            } catch (syncErr) {
              const errMsg = syncErr.message || '';
              if (attemptsLeft > 0 && !errMsg.includes('Extension context invalidated')) {
                setTimeout(() => attemptSend(attemptsLeft - 1), retryDelay);
              } else {
                reject(syncErr);
              }
            }
          };

          attemptSend(retries);
        });
      },

      onMessage(listener) {
        if (rawApi && rawApi.runtime && rawApi.runtime.onMessage) {
          rawApi.runtime.onMessage.addListener(listener);
        }
      },

      getURL(path) {
        return BrowserAdapter.getURL(path);
      },

      isValid() {
        return BrowserAdapter.isContextValid();
      }
    };

    /**
     * Tab creation abstraction
     */
    static tabs = {
      create(options) {
        if (rawApi && rawApi.tabs && rawApi.tabs.create) {
          rawApi.tabs.create(options);
        } else if (typeof window !== 'undefined' && options && options.url) {
          window.open(options.url, '_blank');
        }
      }
    };
  }

  root.BrowserAdapter = BrowserAdapter;
})(typeof globalThis !== 'undefined' ? globalThis : this);
