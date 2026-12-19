/**
 * ============================================================================
 * ระบบจัดเก็บข้อมูล (IndexedDB + Fallback) และตัวสร้างโค้ดอัตโนมัติ
 * ============================================================================
 */

(function () {
  "use strict";

  const DB_NAME = "LokoWebsiteStudioDB";
  const DB_VERSION = 1;
  const STORE_NAME = "siteState";
  const STATE_KEY = "current_v5";
  const FALLBACK_KEY = "loko_studio_state_v5";
  const AUTH_KEY = "loko_admin_auth_v2";
  const SESSION_KEY = "loko_admin_session_v2";

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function getDefaults() {
    return {
      siteConfig: JSON.parse(JSON.stringify(window.SITE_CONFIG || {})),
      menus: JSON.parse(JSON.stringify(window.MENU_ITEMS || [])),
    };
  }

  async function loadSiteState() {
    const defaults = getDefaults();

    try {
      const db = await openDatabase();
      const result = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (result && result.siteConfig && Array.isArray(result.menus)) {
        return result;
      }
    } catch {
      // Fallback below
    }

    try {
      const raw = localStorage.getItem(FALLBACK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.siteConfig && Array.isArray(parsed.menus)) {
          return parsed;
        }
      }
    } catch {
      // Ignore
    }

    return defaults;
  }

  async function saveSiteState(state) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const req = tx.objectStore(STORE_NAME).put(state, STATE_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      return { ok: true, storage: "indexeddb" };
    } catch {
      try {
        localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
        return { ok: true, storage: "localstorage" };
      } catch (err) {
        return { ok: false, error: err };
      }
    }
  }

  async function clearSiteState() {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const req = tx.objectStore(STORE_NAME).delete(STATE_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // Ignore
    }
    try {
      localStorage.removeItem(FALLBACK_KEY);
    } catch {
      // Ignore
    }
  }

  function getAdminCredentials() {
    const defaults = { username: "admin", password: "loko1234" };
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.username && parsed.password) return parsed;
    } catch {
      // Ignore
    }
    return defaults;
  }

  function saveAdminCredentials(username, password) {
    try {
      localStorage.setItem(
        AUTH_KEY,
        JSON.stringify({
          username: String(username).trim() || "admin",
          password: String(password),
        })
      );
      return true;
    } catch {
      return false;
    }
  }

  function isAdminLoggedIn() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function setAdminLoggedIn(loggedIn) {
    try {
      if (loggedIn) sessionStorage.setItem(SESSION_KEY, "1");
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error || new Error("อ่านไฟล์ไม่สำเร็จ"));
      reader.readAsDataURL(file);
    });
  }

  function generateContentDataJs(state) {
    const cfgJson = JSON.stringify(state.siteConfig, null, 2);
    const menusJson = JSON.stringify(state.menus, null, 2);
    return `/**
 * ============================================================================
 * ไฟล์ข้อมูลเว็บไซต์ "ลอก้อ" (สร้างอัตโนมัติจากเมนูแอดมิน)
 * นำไฟล์นี้ไปวางทับ js/content-data.js เพื่อบันทึกการเปลี่ยนแปลงลงในโค้ดถาวร
 * ============================================================================
 */

window.SITE_CONFIG = ${cfgJson};

window.MENU_ITEMS = ${menusJson};
`;
  }

  async function saveCodeFile(filename, content, mimeType = "application/javascript;charset=utf-8") {
    if (window.showSaveFilePicker) {
      try {
        const ext = filename.endsWith(".json") ? ".json" : ".js";
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{ description: "Website File", accept: { [mimeType.split(";")[0]]: [ext] } }],
        });
        const writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
        return { method: "picker", saved: true };
      } catch (err) {
        if (err && err.name === "AbortError") {
          return { method: "picker", saved: false, cancelled: true };
        }
      }
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { method: "download", saved: true };
  }

  window.LokoStorage = {
    getDefaults,
    loadSiteState,
    saveSiteState,
    clearSiteState,
    getAdminCredentials,
    saveAdminCredentials,
    isAdminLoggedIn,
    setAdminLoggedIn,
    readFileAsDataUrl,
    generateContentDataJs,
    saveCodeFile,
  };
})();
