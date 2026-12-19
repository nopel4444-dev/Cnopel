(() => {
  (function applyInstantThemeBoot() {
    try {
      const urlShop = new URLSearchParams(window.location.search).get("shop");
      const cleanShop = (urlShop || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
      const prefix = cleanShop ? `SHOP_${cleanShop}_` : "";

      const raw = window.localStorage.getItem(prefix + "CNOPEL_SYSTEM_STATE_V8");
      if (raw) {
        const parsed = JSON.parse(raw);
        const appCfg = parsed && parsed.appearance;
        if (appCfg) {
          const r = document.documentElement;
          if (appCfg.primaryColor) r.style.setProperty("--primary", appCfg.primaryColor);
          if (appCfg.primaryHoverColor) r.style.setProperty("--primary-hover", appCfg.primaryHoverColor);
          if (appCfg.bgMain) r.style.setProperty("--bg-main", appCfg.bgMain);
          if (appCfg.bgSurface) r.style.setProperty("--bg-surface", appCfg.bgSurface);
          if (appCfg.bgCard) r.style.setProperty("--bg-card", appCfg.bgCard);
          if (appCfg.bgInput) r.style.setProperty("--bg-input", appCfg.bgInput);
        }
      }
    } catch (_) {}
  })();

  const ACTIVE_SHOP_ID = (new URLSearchParams(window.location.search).get("shop") || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "");
  const SHOP_STORAGE_PREFIX = ACTIVE_SHOP_ID ? `SHOP_${ACTIVE_SHOP_ID}_` : "";
  const BASE_DB_ROOT = ["https://", "cnopel-default-rtdb", ".firebaseio.com"].join("");
      const DB_ROOT = ACTIVE_SHOP_ID ? `${BASE_DB_ROOT}/saas_tenants/${ACTIVE_SHOP_ID}` : BASE_DB_ROOT;


  const STORAGE_KEY = SHOP_STORAGE_PREFIX + "CNOPEL_SYSTEM_STATE_V8";
  const LOCAL_AUTH_KEY = SHOP_STORAGE_PREFIX + "CNOPEL_LOCAL_AUTH_V8";
  const MEDIA_STORAGE_KEY = STORAGE_KEY + "_MEDIA";
  const BACKUP_SUFFIX = "_BACKUP";
  const IDB_NAME = SHOP_STORAGE_PREFIX + "CNOPEL_OFFLINE_DB_V1";
  const IDB_STORE = "kv";

  function getBranchStorageKey(branchId) {
    return `${STORAGE_KEY}_${branchId || "br-1"}`;
  }

  function readStorageJson(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw || raw === "null" || raw === "undefined") return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  function openOfflineDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("No IDB"));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbSet(key, val) {
    try {
      const db = await openOfflineDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(val, key);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
  }

  async function idbGet(key) {
    try {
      const db = await openOfflineDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }


  const THEME_PRESETS = [
    {
      id: "royal-purple", name: "بنفسجي ملكي",
      primary: "#7c3aed", hover: "#6d28d9",
      bgMain: "#090710", bgSurface: "#120f1e", bgCard: "#181428", bgInput: "#0e0b18"
    },
    {
      id: "ocean-blue", name: "أزرق محيطي",
      primary: "#2563eb", hover: "#1d4ed8",
      bgMain: "#060b16", bgSurface: "#0d1629", bgCard: "#13203b", bgInput: "#09101f"
    },
    {
      id: "emerald-mint", name: "أخضر زمردي",
      primary: "#059669", hover: "#047857",
      bgMain: "#05120e", bgSurface: "#0b211a", bgCard: "#102e25", bgInput: "#071712"
    },
    {
      id: "crimson-red", name: "أحمر قرمزي",
      primary: "#dc2626", hover: "#b91c1c",
      bgMain: "#140608", bgSurface: "#240c10", bgCard: "#301116", bgInput: "#1a080b"
    },
    {
      id: "amber-gold", name: "ذهبي عنبر",
      primary: "#d97706", hover: "#b45309",
      bgMain: "#140d05", bgSurface: "#24180a", bgCard: "#30200e", bgInput: "#1a1107"
    },
    {
      id: "cyan-neon", name: "سماوي عصري",
      primary: "#0891b2", hover: "#0e7490",
      bgMain: "#051116", bgSurface: "#0b1e26", bgCard: "#102933", bgInput: "#07161c"
    }
  ];

  const DEFAULT_PERMISSIONS = {
  page_home: true,
  page_reservations: true,
  page_devices: false,
  page_tables: false,
  page_rooms: false,
  page_cafe: false,
  page_buffet: false,
  page_reports: false,
  page_shifts: true,
  page_audit: false,
  page_settings: false,
  can_start_session: true,
  can_end_session: true,
  can_add_buffet: true,
  can_modify_buffet: false,
  can_cancel_session: false,
  can_manage_devices: false,
  can_manage_stock: false,
  can_manage_rooms: false,
  can_close_shift: true,
  can_view_financials: false,
  can_transfer_session: true,
  can_change_time: true,
  can_switch_mode: true
};


  function roundMoney(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 0;
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function formatMoney(val) {
    const rounded = roundMoney(val);
    if (Number.isInteger(rounded)) return String(rounded);
    return String(Number(rounded.toFixed(2)));
  }

  function normalizePsModel(model, category) {
    if (category !== "بلايستيشن") return "";
    const cleaned = String(model || "").trim().toUpperCase();
    if (cleaned === "PS 5" || cleaned === "PS5" || cleaned === "5") return "PS 5";
    return "PS 4";
  }

  function getUnitDisplayBadge(unit) {
    if (!unit) return "";
    if (unit.category === "بلايستيشن") {
      return normalizePsModel(unit.psModel, unit.category);
    }
    return unit.category;
  }

  function getEndOfCurrentMonthTimestamp(fromTs = Date.now()) {
    const d = new Date(fromTs);
    return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
  }

  function addThirtyDaysTimestamp(fromTs = Date.now()) {
    return fromTs + 30 * 24 * 60 * 60 * 1000;
  }

  function derivePaletteFromHex(hex) {
    const clean = (hex || "#7c3aed").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const mix = (factor) => {
      const nr = Math.round(r * factor);
      const ng = Math.round(g * factor);
      const nb = Math.round(b * factor);
      return `rgb(${nr}, ${ng}, ${nb})`;
    };
    return {
      bgMain: mix(0.08),
      bgSurface: mix(0.14),
      bgCard: mix(0.19),
      bgInput: mix(0.11)
    };
  }

  const DEFAULT_STATE = {
    editionMode: "owner_system",
    isLoggedIn: true,
    currentRole: "owner",
    currentEmployeeId: "emp-owner",
    activeMainTab: "home",
    activeUnitFilter: "الكل",
    activeSettingsTab: "profile",
    buffetCategoryFilter: "الكل",
    buffetSearchQuery: "",
    activeSessionUnitId: null,
    selectedPaymentMethod: "cash",
    activeBranchId: "br-1",
    shiftHistoryDateFilter: new Date().toISOString().slice(0, 10),
    reportFilterMode: "day",
    reportSelectedDate: new Date().toISOString().slice(0, 10),
    reportRangeStart: "",
    reportRangeEnd: "",

    profile: {
      ownerName: "Ozil PS — Owner",
      email: "nopel4444@gmail.com",
      businessName: "Ozil PS 2"
    },

    employees: [
      {
        id: "emp-owner",
        name: "Ozil PS — Owner (أنت)",
        role: "owner",
        pin: "1234",
        permissions: { ...DEFAULT_PERMISSIONS }
      },
      {
        id: "emp-cashier-1",
        name: "الكاشير",
        role: "cashier",
        pin: "0000",
        permissions: { ...DEFAULT_PERMISSIONS }
      }
    ],

    branches: [
      { id: "br-1", name: "Ozil PS 2", unlockedForClient: true },
      { id: "br-2", name: "الفرع الثاني", unlockedForClient: false },
      { id: "br-3", name: "الفرع الثالث", unlockedForClient: false },
      { id: "br-4", name: "الفرع الرابع", unlockedForClient: false }
    ],

    subscription: {
      enabledForClient: false,
      billingCycle: "30_days",
      expiresAt: addThirtyDaysTimestamp(Date.now())
    },

    appearance: {
      themeId: "royal-purple",
      primaryColor: "#7c3aed",
      primaryHoverColor: "#6d28d9",
      bgMain: "#090710",
      bgSurface: "#120f1e",
      bgCard: "#181428",
      bgInput: "#0e0b18",
      ownerOnlyWallpaperDataUrl: "",
      ownerOnlyWallpaperEnabled: false,
      wallpaperStrength: 50
    },

    settings: {
      permissions: { ...DEFAULT_PERMISSIONS },
      billing: {
        roundToFive: false,
        allowOvertimeOnFixed: false,
        allowDiscount: false,
        prepaidEnabled: true,
        gamePricingEnabled: false
      },
      shiftConfig: {
        requireShiftEnabled: true,
        hideShiftTotalFromCashier: false,
        hideShiftInvoicesFromCashier: false
      },
      qr: { enabled: true },
      invoice: {
        customEnabled: false,
        shopName: "Ozil PS 2",
        invoiceFooterNote: "شكراً لزيارتكم — نتمنى لكم وقتاً ممتعاً"
      },
      venue: {
        visibilityEnabled: true,
        venueName: "Ozil PS 2",
        address: "",
        storeOrMapUrl: "",
        features: ["شاشات كبيرة / 4K", "مكيف بالكامل", "مأكولات ومشروبات", "واي فاي / كروت نت"],
        extraNotes: "",
        photos: []
      }
    },

    units: [
      { id: "ps-1", name: "جهاز 1", category: "بلايستيشن", psModel: "PS 4", singleRate: 10, multiRate: 20, gameRate: 15, maintenance: false, session: null },
      { id: "ps-2", name: "جهاز 2", category: "بلايستيشن", psModel: "PS 4", singleRate: 10, multiRate: 20, gameRate: 15, maintenance: false, session: null },
      { id: "ps-3", name: "جهاز 3", category: "بلايستيشن", psModel: "PS 5", singleRate: 12, multiRate: 24, gameRate: 15, maintenance: false, session: null },
      { id: "pp-1", name: "بينج بونج", category: "بينج بونج", psModel: "", singleRate: 25, multiRate: 25, gameRate: 25, maintenance: false, session: null },
      
      { id: "bl-1", name: "بلياردو 1", category: "بلياردو", psModel: "", singleRate: 30, multiRate: 30, gameRate: 20, maintenance: false, session: null },
      { id: "rm-1", name: "غرفة VIP 1", category: "غرف", psModel: "", singleRate: 40, multiRate: 60, gameRate: 30, maintenance: false, session: null },
      { id: "cf-1", name: "طاولة كافيه 1", category: "كافيه", psModel: "", singleRate: 0, multiRate: 0, gameRate: 0, maintenance: false, session: null }
    ],

    buffetCatalog: [
      
      { id: "b5", name: "شاي", price: 10, category: "مشروبات", stock: 25 },
      { id: "b6", name: "قهوة", price: 20, category: "مشروبات", stock: 15 }
      ],

    qrOrders: [],
    activeShift: null,
    unshiftedInvoices: [],
    closedShiftsHistory: [],
    auditLogs: [],
    lastClosedInvoice: null,
    pendingCloudPush: false
  };

  let state = loadState();
  let lastCloudHash = "";
  let isPushingCloud = false;
  let lastLocalMutationTs = 0;
  let pendingPushTimer = null;
  let activeBuffetPickUnitId = null;
  let activeBuffetPickProdId = null;
  let activeBuffetPickQty = 1;
  let lastClosedInvoiceSession = null;
  let showProfilePin = false;
  let showProfileEmail = false;
  const warnedTenSecSessions = new Set();
  const expiredNotifiedSessions = new Set();
  let sharedAudioCtx = null;

  function unlockAudioContext() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
      if (sharedAudioCtx.state === "suspended") {
        sharedAudioCtx.resume();
      }
    } catch {}
  }

  document.addEventListener("pointerdown", unlockAudioContext, { passive: true });
  document.addEventListener("keydown", unlockAudioContext, { passive: true });

  function playTenSecLoudAlert(durationSec = 10) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
      if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume();

      const dur = Math.max(0.5, Number(durationSec) || 10);
      const now = sharedAudioCtx.currentTime;
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1046.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.85, now + 0.05);
      gain.gain.setValueAtTime(0.85, Math.max(now + 0.06, now + dur - 0.08));
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {}
  }

  function mergeLoadedState(parsed) {
    const merged = {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      activeShift: parsed.activeShift !== undefined ? parsed.activeShift : null,
      unshiftedInvoices: Array.isArray(parsed.unshiftedInvoices) ? parsed.unshiftedInvoices : [],
      lastClosedInvoice: parsed.lastClosedInvoice || null,
      profile: { ...structuredClone(DEFAULT_STATE.profile), ...(parsed.profile || {}) },
      employees: Array.isArray(parsed.employees) && parsed.employees.length > 0
        ? parsed.employees
        : structuredClone(DEFAULT_STATE.employees),
      branches: Array.isArray(parsed.branches) && parsed.branches.length > 0
        ? parsed.branches.slice(0, 4)
        : structuredClone(DEFAULT_STATE.branches),
      subscription: { ...structuredClone(DEFAULT_STATE.subscription), ...(parsed.subscription || {}) },
      appearance: { ...structuredClone(DEFAULT_STATE.appearance), ...(parsed.appearance || {}) },
      settings: {
        ...structuredClone(DEFAULT_STATE.settings),
        ...(parsed.settings || {}),
        permissions: { ...structuredClone(DEFAULT_STATE.settings.permissions), ...((parsed.settings && parsed.settings.permissions) || {}) },
        billing: { ...structuredClone(DEFAULT_STATE.settings.billing), ...((parsed.settings && parsed.settings.billing) || {}) },
        shiftConfig: { ...structuredClone(DEFAULT_STATE.settings.shiftConfig), ...((parsed.settings && parsed.settings.shiftConfig) || {}) },
        qr: { ...structuredClone(DEFAULT_STATE.settings.qr), ...((parsed.settings && parsed.settings.qr) || {}) },
        invoice: { ...structuredClone(DEFAULT_STATE.settings.invoice), ...((parsed.settings && parsed.settings.invoice) || {}) },
        venue: {
          ...structuredClone(DEFAULT_STATE.settings.venue),
          ...((parsed.settings && parsed.settings.venue) || {}),
          features: Array.isArray(parsed.settings?.venue?.features) ? parsed.settings.venue.features : structuredClone(DEFAULT_STATE.settings.venue.features),
          photos: Array.isArray(parsed.settings?.venue?.photos) ? parsed.settings.venue.photos : []
        }
      }
    };

    if (Array.isArray(merged.units)) {
      merged.units = merged.units.map((u) => ({
        ...u,
        psModel: u.category === "بلايستيشن" ? normalizePsModel(u.psModel, u.category) : ""
      }));
    }
        if ("buffetCatalog" in parsed) {
      merged.buffetCatalog = Array.isArray(parsed.buffetCatalog) ? parsed.buffetCatalog : [];
    } else if (Array.isArray(parsed.units)) {
      merged.buffetCatalog = [];
    }

    merged.pendingCloudPush = Boolean(parsed.pendingCloudPush);
    if (merged.lastClosedInvoice) {
      lastClosedInvoiceSession = merged.lastClosedInvoice;
    }
    return merged;
  }

      
    function saveLocalAuth() {
    try {
      const emp = (state.employees || []).find((e) => e.id === state.currentEmployeeId);
      localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify({
        isLoggedIn: state.isLoggedIn,
        currentRole: state.currentRole,
        currentEmployeeId: state.currentEmployeeId,
        currentEmployeeName: emp ? emp.name : (state.currentEmployeeName || ""),
        activeBranchId: state.activeBranchId,
        activeMainTab: state.activeMainTab || "home",
        activeUnitFilter: state.activeUnitFilter || "الكل",
        activeSettingsTab: state.activeSettingsTab || "profile",
        buffetCategoryFilter: state.buffetCategoryFilter || "الكل",
        reportFilterMode: state.reportFilterMode || "day",
        reportSelectedDate: state.reportSelectedDate || new Date().toISOString().slice(0, 10),
        shiftHistoryDateFilter: state.shiftHistoryDateFilter || new Date().toISOString().slice(0, 10)
      }));
    } catch {}
  }

  function persistStateLocally(targetState = state) {
    if (!targetState || typeof targetState !== "object") return;
    targetState.localSavedAt = Date.now();
    const branchId = targetState.activeBranchId || "br-1";
    const branchKey = getBranchStorageKey(branchId);

    const mediaPayload = {
      ownerOnlyWallpaperDataUrl: targetState.appearance?.ownerOnlyWallpaperDataUrl || "",
      venuePhotos: Array.isArray(targetState.settings?.venue?.photos) ? targetState.settings.venue.photos : []
    };

    const slimCopy = {
      ...targetState,
      appearance: { ...(targetState.appearance || {}), ownerOnlyWallpaperDataUrl: "" },
      settings: {
        ...(targetState.settings || {}),
        venue: { ...(targetState.settings?.venue || {}), photos: [] }
      }
    };

    const slimJson = JSON.stringify(slimCopy);
    try { localStorage.setItem(branchKey, slimJson); } catch {}
    try { localStorage.setItem(STORAGE_KEY, slimJson); } catch {}
    try { localStorage.setItem(branchKey + BACKUP_SUFFIX, slimJson); } catch {}
    try {
      if (mediaPayload.ownerOnlyWallpaperDataUrl || mediaPayload.venuePhotos.length > 0) {
        localStorage.setItem(MEDIA_STORAGE_KEY, JSON.stringify(mediaPayload));
      } else {
        localStorage.removeItem(MEDIA_STORAGE_KEY);
      }
    } catch {}

    try {
      idbSet(branchKey, structuredClone(targetState));
      idbSet(STORAGE_KEY, structuredClone(targetState));
    } catch {}
  }

  async function hydrateFromIndexedDB() {
    const branchId = state.activeBranchId || "br-1";
    const branchKey = getBranchStorageKey(branchId);
    const idbData = (await idbGet(branchKey)) || (await idbGet(STORAGE_KEY));
    if (!idbData || typeof idbData !== "object") return;

    const idbTs = Number(idbData.localSavedAt || 0);
    const memTs = Number(state.localSavedAt || 0);
    const hasLocal = Boolean(readStorageJson(branchKey) || readStorageJson(STORAGE_KEY));

    if (!hasLocal || idbTs > memTs) {
      const auth = readStorageJson(LOCAL_AUTH_KEY) || {};
      state = mergeLoadedState({
        ...idbData,
        isLoggedIn: auth.isLoggedIn !== undefined ? Boolean(auth.isLoggedIn) : state.isLoggedIn,
        currentRole: auth.currentRole || state.currentRole,
        currentEmployeeId: auth.currentEmployeeId || state.currentEmployeeId,
        currentEmployeeName: auth.currentEmployeeName || state.currentEmployeeName,
        activeBranchId: auth.activeBranchId || state.activeBranchId,
        activeMainTab: auth.activeMainTab || state.activeMainTab,
        activeUnitFilter: auth.activeUnitFilter || state.activeUnitFilter,
        activeSettingsTab: auth.activeSettingsTab || state.activeSettingsTab,
        buffetCategoryFilter: auth.buffetCategoryFilter || state.buffetCategoryFilter,
        reportFilterMode: auth.reportFilterMode || state.reportFilterMode,
        reportSelectedDate: auth.reportSelectedDate || state.reportSelectedDate,
        shiftHistoryDateFilter: auth.shiftHistoryDateFilter || state.shiftHistoryDateFilter
      });
      renderAll();
    } else {
      let mediaChanged = false;
      if (!state.appearance.ownerOnlyWallpaperDataUrl && idbData.appearance?.ownerOnlyWallpaperDataUrl) {
        state.appearance.ownerOnlyWallpaperDataUrl = idbData.appearance.ownerOnlyWallpaperDataUrl;
        mediaChanged = true;
      }
      if ((!state.settings.venue.photos || state.settings.venue.photos.length === 0) && Array.isArray(idbData.settings?.venue?.photos) && idbData.settings.venue.photos.length > 0) {
        state.settings.venue.photos = idbData.settings.venue.photos;
        mediaChanged = true;
      }
      if (mediaChanged) renderAll();
    }
  }

  function loadState() {
    try {
      const auth = readStorageJson(LOCAL_AUTH_KEY);
      const activeBranchId = (auth && auth.activeBranchId) || "br-1";
      const branchKey = getBranchStorageKey(activeBranchId);

      const parsed =
        readStorageJson(branchKey) ||
        readStorageJson(branchKey + BACKUP_SUFFIX) ||
        readStorageJson(STORAGE_KEY) ||
        readStorageJson(STORAGE_KEY + BACKUP_SUFFIX);

      const base = parsed ? mergeLoadedState(parsed) : structuredClone(DEFAULT_STATE);

      const mediaSaved = readStorageJson(MEDIA_STORAGE_KEY);
      if (mediaSaved) {
        if (!base.appearance.ownerOnlyWallpaperDataUrl && mediaSaved.ownerOnlyWallpaperDataUrl) {
          base.appearance.ownerOnlyWallpaperDataUrl = mediaSaved.ownerOnlyWallpaperDataUrl;
        }
        if ((!Array.isArray(base.settings.venue.photos) || base.settings.venue.photos.length === 0) && Array.isArray(mediaSaved.venuePhotos)) {
          base.settings.venue.photos = mediaSaved.venuePhotos;
        }
      }

      if (ACTIVE_SHOP_ID && !parsed) {
        let tenantCreds = null;
        try {
          tenantCreds = JSON.parse(localStorage.getItem(`SAAS_TENANT_CREDS_${ACTIVE_SHOP_ID}`) || "null");
        } catch {}
        const defUser = (tenantCreds && tenantCreds.defaultUser) || ACTIVE_SHOP_ID;
        const defPass = (tenantCreds && tenantCreds.defaultPass) || "1234";
        const defShop = (tenantCreds && tenantCreds.shopName) || ACTIVE_SHOP_ID;
        base.profile.ownerName = defUser;
        base.profile.email = "";
        base.profile.businessName = defShop;
        if (base.branches && base.branches[0]) base.branches[0].name = defShop;
        base.editionMode = "client_license";
        base.settings.invoice.shopName = defShop;
        base.settings.venue.venueName = defShop;
        base.employees = [{ id: "emp-owner", name: defUser, role: "owner", pin: defPass, permissions: { ...DEFAULT_PERMISSIONS } }];
      }

      if (auth) {
        base.isLoggedIn = Boolean(auth.isLoggedIn);
        if (auth.activeBranchId) base.activeBranchId = auth.activeBranchId;
        if (auth.currentEmployeeId) base.currentEmployeeId = auth.currentEmployeeId;
        if (auth.currentRole) {
          base.currentRole = auth.currentRole === "owner" ? "owner" : "cashier";
        }
        if (auth.currentEmployeeName) base.currentEmployeeName = auth.currentEmployeeName;
        if (auth.activeMainTab) base.activeMainTab = auth.activeMainTab;
        if (auth.activeUnitFilter) base.activeUnitFilter = auth.activeUnitFilter;
        if (auth.activeSettingsTab) base.activeSettingsTab = auth.activeSettingsTab;
        if (auth.buffetCategoryFilter) base.buffetCategoryFilter = auth.buffetCategoryFilter;
        if (auth.reportFilterMode) base.reportFilterMode = auth.reportFilterMode;
        if (auth.reportSelectedDate) base.reportSelectedDate = auth.reportSelectedDate;
        if (auth.shiftHistoryDateFilter) base.shiftHistoryDateFilter = auth.shiftHistoryDateFilter;
      } else if (ACTIVE_SHOP_ID) {
        base.isLoggedIn = false;
      }

      return base;
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }
  function getSharedCloudPayload() {
    const { pendingCloudPush, localSavedAt, ...restState } = state;
    return {
      updatedAt: Date.now(),
      editionMode: restState.editionMode,
      profile: restState.profile,
      employees: restState.employees,
      branches: restState.branches,
      subscription: restState.subscription,
      appearance: restState.appearance,
      settings: restState.settings,
      units: restState.units,
      buffetCatalog: restState.buffetCatalog,
      qrOrders: restState.qrOrders,
      activeShift: restState.activeShift,
      unshiftedInvoices: restState.unshiftedInvoices,
      closedShiftsHistory: restState.closedShiftsHistory,
      auditLogs: restState.auditLogs,
      lastClosedInvoice: restState.lastClosedInvoice
    };
  }

  function updateNetworkIndicator(status) {
    const dot = document.getElementById("netPulseDot");
    const txt = document.getElementById("netStatusText");
    if (!dot || !txt) return;
    if (!navigator.onLine || status === "offline") {
      dot.style.background = "#f59e0b";
      dot.style.boxShadow = "0 0 8px #f59e0b";
      txt.textContent = "أوفلاين";
      txt.style.color = "#fbbf24";
    } else {
      dot.style.background = "#22c55e";
      dot.style.boxShadow = "0 0 8px #22c55e";
      txt.textContent = "متصل";
      txt.style.color = "#4ade80";
    }
  }

  async function pushToFirebase() {
    state.pendingCloudPush = true;
    persistStateLocally(state);

    if (!navigator.onLine) {
      updateNetworkIndicator("offline");
      return false;
    }
    if (isPushingCloud) {
      if (pendingPushTimer) clearTimeout(pendingPushTimer);
      pendingPushTimer = setTimeout(() => pushToFirebase(), 350);
      return false;
    }
    isPushingCloud = true;
    lastLocalMutationTs = Date.now();
    updateNetworkIndicator("syncing");
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const branchKey = state.activeBranchId || "br-1";
      const payload = getSharedCloudPayload();
      lastCloudHash = JSON.stringify({
        editionMode: payload.editionMode,
        branches: payload.branches,
        subscription: payload.subscription,
        units: payload.units,
        buffetCatalog: payload.buffetCatalog,
        qrOrders: payload.qrOrders,
        activeShift: payload.activeShift,
        unshiftedInvoices: payload.unshiftedInvoices,
        closedShiftsHistory: payload.closedShiftsHistory,
        employees: payload.employees,
        profile: payload.profile,
        settings: payload.settings,
        appearance: payload.appearance,
        lastClosedInvoice: payload.lastClosedInvoice
      });
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${ACTIVE_SHOP_ID ? ACTIVE_SHOP_ID + "_" : ""}${branchKey}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      if (!res.ok) throw new Error("Sync failed");
      state.pendingCloudPush = false;
      persistStateLocally(state);
      updateNetworkIndicator("online");
      return true;
    } catch {
      state.pendingCloudPush = true;
      persistStateLocally(state);
      updateNetworkIndicator("offline");
      return false;
    } finally {
      clearTimeout(timeoutId);
      isPushingCloud = false;
      updateNetworkIndicator();
    }
  }

  async function pullFromFirebase(forceRender = false) {
    if (!navigator.onLine) {
      updateNetworkIndicator("offline");
      return;
    }
    if (state.pendingCloudPush) {
      await pushToFirebase();
      return;
    }
    if (isPushingCloud) return;
    if (typeof isOwner === "function" && isOwner() && Date.now() - lastLocalMutationTs < 15000) return;
    if (!forceRender && Date.now() - lastLocalMutationTs < 4000) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const branchKey = state.activeBranchId || "br-1";
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${ACTIVE_SHOP_ID ? ACTIVE_SHOP_ID + "_" : ""}${branchKey}.json?t=${Date.now()}`, {
        signal: controller.signal
      });
      if (!res.ok) return;
      const cloud = await res.json();
      updateNetworkIndicator("online");
      if (!cloud || !Array.isArray(cloud.units)) return;
      if (!forceRender && Date.now() - lastLocalMutationTs < 4000) return;
      const incomingHash = JSON.stringify({
        editionMode: cloud.editionMode,
        branches: cloud.branches,
        subscription: cloud.subscription,
        units: cloud.units,
        buffetCatalog: cloud.buffetCatalog,
        qrOrders: cloud.qrOrders,
        activeShift: cloud.activeShift,
        unshiftedInvoices: cloud.unshiftedInvoices,
        closedShiftsHistory: cloud.closedShiftsHistory,
        employees: cloud.employees,
        profile: cloud.profile,
        settings: cloud.settings,
        appearance: cloud.appearance,
        lastClosedInvoice: cloud.lastClosedInvoice
      });
      if (incomingHash !== lastCloudHash || forceRender) {
        lastCloudHash = incomingHash;
        state = mergeLoadedState({
          ...cloud,
          lastClosedInvoice: lastClosedInvoiceSession || cloud.lastClosedInvoice || null,
          pendingCloudPush: false,
          isLoggedIn: state.isLoggedIn,
          currentRole: state.currentRole,
          currentEmployeeId: state.currentEmployeeId,
          activeMainTab: state.activeMainTab,
          activeUnitFilter: state.activeUnitFilter,
          activeSettingsTab: state.activeSettingsTab,
          buffetCategoryFilter: state.buffetCategoryFilter,
          reportFilterMode: state.reportFilterMode,
          reportSelectedDate: state.reportSelectedDate,
          shiftHistoryDateFilter: state.shiftHistoryDateFilter,
          activeSessionUnitId: state.activeSessionUnitId,
          selectedPaymentMethod: state.selectedPaymentMethod,
          activeBranchId: state.activeBranchId
        });
        persistStateLocally(state);
        renderAll();
        if (state.activeSessionUnitId) {
          const u = state.units.find((x) => x.id === state.activeSessionUnitId);
          if (u && u.session) openSessionModal(u.id);
          else closeSessionModal();
        }
      }
    } catch {
      updateNetworkIndicator("offline");
    } finally {
      clearTimeout(timeoutId);
    }
  }

  function saveState() {
    lastLocalMutationTs = Date.now();
    state.pendingCloudPush = true;
    persistStateLocally(state);
    saveLocalAuth();
    updateNetworkIndicator();
    if (pendingPushTimer) clearTimeout(pendingPushTimer);
    pendingPushTimer = setTimeout(() => {
      pendingPushTimer = null;
      pushToFirebase();
    }, 60);
  }

  function flushOfflineStateNow() {
    saveLocalAuth();
    persistStateLocally(state);
  }
  window.addEventListener("pagehide", flushOfflineStateNow);
  window.addEventListener("beforeunload", flushOfflineStateNow);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushOfflineStateNow();
  });

  window.addEventListener("online", () => {
    updateNetworkIndicator("syncing");
    pushToFirebase().then((pushed) => {
      if (pushed) showToast("تم رفع البيانات وتحديث الحالة");
      pullFromFirebase(true);
    });
  });
  window.addEventListener("offline", () => {
    flushOfflineStateNow();
    updateNetworkIndicator("offline");
    showToast("انقطع الاتصال — العمل مستمر محلياً وسيتم الرفع عند عودة النت");
  });

  setInterval(() => {
    if (navigator.onLine && state.pendingCloudPush && !isPushingCloud) {
      pushToFirebase();
    } else {
      pullFromFirebase(false);
    }
  }, 4000);
  setTimeout(() => pullFromFirebase(true), 200);

    function getCurrentEmployee() {
    const found = (state.employees || []).find((e) => e.id === state.currentEmployeeId);
    if (found) return found;
    return {
      id: state.currentEmployeeId || "emp-cashier-fallback",
      name: state.currentEmployeeName || (isOwner() ? (state.profile.ownerName || "المالك") : "الكاشير"),
      role: isOwner() ? "owner" : "cashier",
      permissions: { ...state.settings.permissions }
    };
  }

  function isOwner() {
    return state.currentRole === "owner";
  }

  function hasPerm(permKey) {
    if (isOwner()) return true;
    const emp = getCurrentEmployee();
    if (emp && emp.permissions && permKey in emp.permissions) {
      return Boolean(emp.permissions[permKey]);
    }
    return Boolean(state.settings.permissions[permKey]);
  }

  function canOperateActiveShift() {
    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftEnabled);
    if (!reqShift) return true;

    if (!state.activeShift) {
      showToast("⛔ نظام الشيفتات مفعّل: يجب بدء شيفت أولاً قبل أي عملية!");
      state.activeMainTab = "shifts";
      renderAll();
      return false;
    }

    if (state.activeShift.openedByEmpId && state.activeShift.openedByEmpId !== state.currentEmployeeId) {
      showToast(`⛔ هذا الشيفت مفتوح باسم (${state.activeShift.openedByName}) ولا يمكن لأي شخص آخر التحكم فيه`);
      return false;
    }
    return true;
  }

  function isClientSubscriptionExpired(nowTs = Date.now()) {
    if (state.editionMode !== "client_license") return false;
    if (!state.subscription.enabledForClient) return false;
    return nowTs > Number(state.subscription.expiresAt || 0);
  }

  function getAvailableBranchesForCurrentMode() {
    if (state.editionMode === "owner_system" || isOwner()) {
      return state.branches.slice(0, 4);
    }
    const unlocked = state.branches.filter((b) => b.unlockedForClient);
    return unlocked.length > 0 ? unlocked.slice(0, 4) : [state.branches[0]];
  }

  function applyThemeAndWallpaper() {
  	    try {
      localStorage.setItem("FAST_THEME", JSON.stringify({
        p: state.appearance.primaryColor || "",
        ph: state.appearance.primaryHoverColor || "",
        bm: state.appearance.bgMain || "",
        bs: state.appearance.bgSurface || "",
        bc: state.appearance.bgCard || "",
        bi: state.appearance.bgInput || "",
        st: state.appearance.wallpaperStrength == null ? 50 : state.appearance.wallpaperStrength,
        wp: state.appearance.wallpaperDataUrl || state.appearance.customWallpaper || "",
        showWp: Boolean(state.editionMode === "owner_system" && state.appearance.ownerWallpaperEnabled)
      }));
    } catch (_) {}

    const appCfg = state.appearance;
    const root = document.documentElement;
    root.style.setProperty("--primary", appCfg.primaryColor || "#7c3aed");
    root.style.setProperty("--primary-hover", appCfg.primaryHoverColor || "#6d28d9");
    root.style.setProperty("--bg-main", appCfg.bgMain || "#090710");
    root.style.setProperty("--bg-surface", appCfg.bgSurface || "#120f1e");
    root.style.setProperty("--bg-card", appCfg.bgCard || "#181428");
    root.style.setProperty("--bg-input", appCfg.bgInput || "#0e0b18");

    const strength = Math.min(100, Math.max(10, Number(appCfg.wallpaperStrength ?? 50)));
    const wpOpacity = (strength / 100) * 0.9;
    const uiAlpha = Math.max(0.32, 0.96 - (strength / 100) * 0.58);
    root.style.setProperty("--wp-opacity", wpOpacity.toFixed(2));
    root.style.setProperty("--ui-alpha", uiAlpha.toFixed(2));

    const showOwnerWallpaper =
      state.editionMode === "owner_system" &&
      appCfg.ownerOnlyWallpaperEnabled &&
      Boolean(appCfg.ownerOnlyWallpaperDataUrl);

    if (showOwnerWallpaper) {
      document.body.classList.add("has-custom-wallpaper");
      root.style.setProperty("--custom-wallpaper-url", `url("${appCfg.ownerOnlyWallpaperDataUrl}")`);
    } else {
      document.body.classList.remove("has-custom-wallpaper");
      root.style.removeProperty("--custom-wallpaper-url");
    }
  }

  function openDrawer() {
    document.getElementById("sideDrawer")?.classList.add("open");
    document.getElementById("drawerBackdrop")?.classList.remove("hidden");
  }

  function closeDrawer() {
    document.getElementById("sideDrawer")?.classList.remove("open");
    document.getElementById("drawerBackdrop")?.classList.add("hidden");
  }

  function appendAuditEntry(action, details) {
    const emp = getCurrentEmployee();
    state.auditLogs.unshift({
      id: "log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      time: new Date().toLocaleTimeString("ar-EG"),
      dateIso: new Date().toISOString().slice(0, 10),
      role: emp ? emp.name : (isOwner() ? "المالك" : "الكاشير"),
      action,
      details
    });
    if (state.auditLogs.length > 250) state.auditLogs.length = 250;
  }

  function addAuditLog(action, details, skipSave = false) {
    appendAuditEntry(action, details);
    if (!skipSave) saveState();
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${r}`;
  }

  function formatMinutesHuman(sec) {
    const mins = Math.max(1, Math.round(sec / 60));
    return `${mins} د`;
  }

  function formatTimeOnly(ts) {
    return new Date(ts).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  }

  function roundTimeAmount(amount) {
    const cleanAmt = roundMoney(amount);
    if (cleanAmt <= 0) return 0;
    if (!state.settings.billing.roundToFive) return cleanAmt;
    return roundMoney(Math.ceil(cleanAmt / 5) * 5);
  }

  function getRateForMode(unit, mode) {
    return mode === "multi" ? roundMoney(unit.multiRate || 0) : roundMoney(unit.singleRate || 0);
  }

  function calculateEstimatedTimeCost(unit, mode, minutes) {
    if (mode === "game" && state.settings.billing.gamePricingEnabled) {
      return roundMoney(unit.gameRate || 0);
    }
    const rate = getRateForMode(unit, mode);
    if (rate <= 0 || minutes <= 0) return 0;
    return roundTimeAmount((minutes / 60) * rate);
  }

    function computeSessionBreakdown(unit, nowTs = Date.now()) {
    const s = unit.session;
    if (!s) {
      return {
        elapsedSec: 0, displayElapsedSec: 0, billableSec: 0, isFixed: false, fixedSec: 0,
        remainingFixedSec: null, remainingMinutesCeil: 0, isExpired: false,
        singleSec: 0, multiSec: 0, singleCost: 0, multiCost: 0,
        timeCost: 0, gameCount: 0, gameCost: 0, buffetCost: 0, discount: 0,
        prepaidAmount: 0, subtotal: 0, total: 0, remainingDue: 0
      };
    }

    const rawElapsedSec = Math.max(0, (nowTs - s.startedAt) / 1000);
    const isFixed = s.timeType === "fixed" && Number(s.fixedMinutes || 0) > 0;
    const fixedSec = isFixed ? Number(s.fixedMinutes) * 60 : 0;
    const remainingFixedSec = isFixed ? Math.max(0, fixedSec - rawElapsedSec) : null;
    const remainingMinutesCeil = isFixed ? Math.max(0, Math.ceil(remainingFixedSec / 60)) : 0;
    const stopAtFixedEnd = Boolean(state.settings.billing.allowOvertimeOnFixed);
    const isExpired = isFixed && stopAtFixedEnd && rawElapsedSec >= fixedSec;

    let billableTotalSec = rawElapsedSec;
    if (isFixed && stopAtFixedEnd) billableTotalSec = Math.min(rawElapsedSec, fixedSec);

    const displayElapsedSec = (isFixed && stopAtFixedEnd) ? Math.min(rawElapsedSec, fixedSec) : rawElapsedSec;
    const effectiveEndTs = (isFixed && stopAtFixedEnd) ? Math.min(nowTs, s.startedAt + fixedSec * 1000) : nowTs;

    let rawSingleCost = 0;
    let rawMultiCost = 0;
    let singleSec = 0;
    let multiSec = 0;

    const segments = Array.isArray(s.segments) && s.segments.length > 0
      ? s.segments
      : [{ mode: s.mode || "single", at: s.startedAt }];

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const segStart = Math.min(seg.at, effectiveEndTs);
      const isLast = i + 1 === segments.length;
      const segEnd = isLast ? effectiveEndTs : Math.min(segments[i + 1].at, effectiveEndTs);
      const durSec = Math.max(0, (segEnd - segStart) / 1000);
      const ratePerHour = getRateForMode(unit, seg.mode);
      const segCost = ratePerHour > 0 ? (durSec / 3600) * ratePerHour : 0;

      if (seg.mode === "multi") {
        multiSec += durSec;
        rawMultiCost = roundMoney(rawMultiCost + segCost);
      } else {
        singleSec += durSec;
        rawSingleCost = roundMoney(rawSingleCost + segCost);
      }
    }

    const singleCost = roundTimeAmount(rawSingleCost);
    const multiCost = roundTimeAmount(rawMultiCost);
    const timeCost = roundTimeAmount(roundMoney(rawSingleCost + rawMultiCost));

    const gameCount = Number(s.gameCount || 0);
    const gameCost = state.settings.billing.gamePricingEnabled
      ? roundMoney(gameCount * roundMoney(s.gameRateSnapshot ?? unit.gameRate ?? 0))
      : 0;

    const buffetCost = roundMoney(
      (s.buffetItems || []).reduce((sum, item) => roundMoney(sum + roundMoney(roundMoney(item.price) * Number(item.qty || 0))), 0)
    );
    const discount = state.settings.billing.allowDiscount ? roundMoney(s.discount || 0) : 0;
    const prepaidAmount = s.isPrepaid ? roundMoney(s.prepaidAmount || 0) : 0;

    const subtotal = roundMoney(timeCost + gameCost + buffetCost);
    const total = roundMoney(Math.max(0, subtotal - discount));
    const remainingDue = roundMoney(Math.max(0, total - prepaidAmount));

    return {
      elapsedSec: rawElapsedSec, displayElapsedSec, billableSec: billableTotalSec,
      isFixed, fixedSec, remainingFixedSec, remainingMinutesCeil, isExpired,
      singleSec, multiSec, singleCost, multiCost,
      timeCost, gameCount, gameCost, buffetCost, discount, prepaidAmount, subtotal, total, remainingDue
    };
  }


  let pendingStartDraft = {
    unitId: null,
    mode: "single",
    timeType: "open",
    fixedMinutes: 60,
    isPrepaid: false,
    prepaidPayMethod: "cash"
  };

  function openStartSessionModal(unitId) {
    unlockAudioContext();
    if (isClientSubscriptionExpired()) {
      showToast("انتهت فترة الاشتراك — يرجى التجديد للمتابعة");
      return;
    }
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_start_session")) {
      showToast("غير مسموح للكاشير ببدء جلسة جديدة");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || unit.session) return;
    if (unit.maintenance) {
      showToast("هذا الجهاز في وضع الصيانة حالياً");
      return;
    }

    pendingStartDraft = {
      unitId: unit.id,
      mode: "single",
      timeType: "open",
      fixedMinutes: 60,
      isPrepaid: false,
      prepaidPayMethod: "cash"
    };

    renderStartSessionModalContent();
    document.getElementById("startSessionModal").classList.remove("hidden");
  }

  function closeStartSessionModal() {
    document.getElementById("startSessionModal").classList.add("hidden");
  }

  function renderStartSessionModalContent() {
    const unit = state.units.find((u) => u.id === pendingStartDraft.unitId);
    if (!unit) return;
    const d = pendingStartDraft;
    const showGameOpt = state.settings.billing.gamePricingEnabled && Number(unit.gameRate || 0) > 0;
    const showPrepaidOpt = Boolean(state.settings.billing.prepaidEnabled);

    const estCost = d.timeType === "fixed"
      ? calculateEstimatedTimeCost(unit, d.mode, d.fixedMinutes)
      : (d.mode === "game" ? roundMoney(unit.gameRate || 0) : 0);

    const presets = [
      { label: "ربع ساعة", mins: 15 },
      { label: "تلت ساعة", mins: 20 },
      { label: "نص ساعة", mins: 30 },
      { label: "ساعة", mins: 60 },
      { label: "ساعة ونص", mins: 90 },
      { label: "ساعتين", mins: 120 }
    ];

    const box = document.getElementById("startSessionBox");
    box.innerHTML = `
      <div class="modal-header">
        <div>
          <h3>🎮 ابدأ الحجز</h3>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:2px;">
            <strong>${unit.name}</strong> (${getUnitDisplayBadge(unit)})
          </div>
        </div>
        <button class="icon-btn" onclick="window.closeStartSessionModal()">✕</button>
      </div>

      <label style="display:block;font-weight:800;margin-bottom:6px;font-size:0.86rem;">اختر النمط:</label>
      <div class="start-choice-grid" style="${showGameOpt ? "grid-template-columns:repeat(3,1fr);" : ""}">
        <button type="button" class="start-choice-card ${d.mode === "single" ? "active" : ""}"
          aria-label="سنجل"
          onclick="window.setStartDraftField('mode', 'single')">
          <div style="font-size:1.3rem;">👥</div>
          <div style="font-weight:800;margin-top:2px;font-size:0.88rem;">سنجل</div>
          <div style="font-size:0.76rem;color:#60a5fa;margin-top:2px;">${formatMoney(unit.singleRate)} ج.م/س</div>
        </button>

        <button type="button" class="start-choice-card ${d.mode === "multi" ? "active" : ""}"
          aria-label="ملتي"
          onclick="window.setStartDraftField('mode', 'multi')">
          <div style="font-size:1.3rem;">👥👥</div>
          <div style="font-weight:800;margin-top:2px;font-size:0.88rem;">ملتي</div>
          <div style="font-size:0.76rem;color:#60a5fa;margin-top:2px;">${formatMoney(unit.multiRate)} ج.م/س</div>
        </button>

        ${showGameOpt ? `
          <button type="button" class="start-choice-card ${d.mode === "game" ? "active" : ""}"
            onclick="window.setStartDraftField('mode', 'game')">
            <div style="font-size:1.3rem;">🎯</div>
            <div style="font-weight:800;margin-top:3px;">جيم</div>
            <div style="font-size:0.76rem;color:#fbbf24;margin-top:2px;">${formatMoney(unit.gameRate)} ج.م/جيم</div>
          </button>
        ` : ""}
      </div>

      <label style="display:block;font-weight:800;margin-bottom:6px;font-size:0.86rem;">نوع الوقت:</label>
      <div class="start-choice-grid">
        <button type="button" class="start-choice-card ${d.timeType === "open" ? "active" : ""}"
          onclick="window.setStartDraftField('timeType', 'open')">
          <div style="font-size:1.25rem;">⏱️</div>
          <div style="font-weight:800;margin-top:3px;">وقت مفتوح</div>
        </button>

        <button type="button" class="start-choice-card ${d.timeType === "fixed" ? "active" : ""}"
          onclick="window.setStartDraftField('timeType', 'fixed')">
          <div style="font-size:1.25rem;">⏳</div>
          <div style="font-weight:800;margin-top:3px;">وقت محدد</div>
        </button>
      </div>

      ${d.timeType === "fixed" ? `
        <div class="buffet-box">
          <div style="font-size:0.82rem;font-weight:800;color:var(--text-muted);">اختر المدة أو اكتب الدقائق:</div>
          <div class="duration-presets-grid">
            ${presets.map(p => `
              <button type="button" class="dur-preset-btn ${Number(d.fixedMinutes) === p.mins ? "active" : ""}"
                onclick="window.setStartDraftField('fixedMinutes', ${p.mins})">${p.label}</button>
            `).join("")}
          </div>
          <input id="startCustomMinsInput" type="number" min="1" step="1" class="input"
            value="${d.fixedMinutes}" placeholder="أو اكتب عدد الدقائق هنا..." />
          <div class="est-cost-pill" id="startEstCostLabel">
            التكلفة المحسوبة: <strong>${formatMoney(estCost)} ج.م</strong> (${d.fixedMinutes} دقيقة)
          </div>
        </div>
      ` : ""}

      ${showPrepaidOpt ? `
        <div class="setting-row" style="margin-bottom:10px;">
          <div>
            <div class="setting-title">💵 حاسب مقدماً (دفع قبل الجلوس)</div>
            <div class="setting-desc">فعّله فقط إذا دفع العميل الحساب مقدماً</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="chkStartPrepaid" ${d.isPrepaid ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>
        ${d.isPrepaid ? `
          <div class="pay-method-grid">
            <button type="button" class="pay-btn ${d.prepaidPayMethod === "cash" ? "active" : ""}"
              onclick="window.setStartDraftField('prepaidPayMethod', 'cash')">💵 كاش</button>
            <button type="button" class="pay-btn ${d.prepaidPayMethod === "instapay" ? "active" : ""}"
              onclick="window.setStartDraftField('prepaidPayMethod', 'instapay')">📱 إنستاباي</button>
          </div>
        ` : ""}
      ` : ""}

      <div class="footer-actions-row" style="margin-top:12px;">
        <button type="button" class="start-gradient-btn" onclick="window.confirmStartSessionFromModal()">ابدأ الحجز ▶</button>
        <button type="button" class="btn" onclick="window.closeStartSessionModal()">إلغاء</button>
      </div>
    `;

    const minsInput = document.getElementById("startCustomMinsInput");
    if (minsInput) {
      minsInput.oninput = (e) => {
        const parsed = parseInt(e.target.value, 10);
        const val = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
        pendingStartDraft.fixedMinutes = val;
        const newEst = calculateEstimatedTimeCost(unit, pendingStartDraft.mode, val);
        const lbl = document.getElementById("startEstCostLabel");
        if (lbl) lbl.innerHTML = `التكلفة المحسوبة: <strong>${formatMoney(newEst)} ج.م</strong> (${val} دقيقة)`;
      };
    }

    const chkPrepaid = document.getElementById("chkStartPrepaid");
    if (chkPrepaid) {
      chkPrepaid.onchange = (e) => {
        pendingStartDraft.isPrepaid = e.target.checked;
        renderStartSessionModalContent();
      };
    }
  }

  function setStartDraftField(field, value) {
    pendingStartDraft[field] = value;
    renderStartSessionModalContent();
  }

  function confirmStartSessionFromModal() {
    unlockAudioContext();
    const d = pendingStartDraft;
    const unit = state.units.find((u) => u.id === d.unitId);
    if (!unit) return;

    const estPrepaid = d.isPrepaid
      ? roundMoney(d.timeType === "fixed"
          ? calculateEstimatedTimeCost(unit, d.mode, d.fixedMinutes)
          : (d.mode === "game" ? roundMoney(unit.gameRate || 0) : roundMoney(getRateForMode(unit, d.mode) || 0)))
      : 0;

    closeStartSessionModal();
    startSession(d.unitId, {
      mode: d.mode === "game" ? "single" : d.mode,
      timeType: d.timeType,
      fixedMinutes: d.timeType === "fixed" ? Number(d.fixedMinutes || 60) : 0,
      initialGames: d.mode === "game" ? 1 : 0,
      isPrepaid: d.isPrepaid,
      prepaidAmount: estPrepaid,
      prepaidPayMethod: d.prepaidPayMethod
    });
  }

  function startSession(unitId, options = {}) {
    unlockAudioContext();
    if (isClientSubscriptionExpired()) {
      showToast("انتهت فترة الاشتراك — يرجى التجديد للمتابعة");
      return;
    }
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_start_session")) {
      showToast("غير مسموح للكاشير ببدء جلسة جديدة");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || unit.session) return;

    const now = Date.now();
    const sessionKey = `${unit.id}_${now}`;
    warnedTenSecSessions.delete(sessionKey);
    expiredNotifiedSessions.delete(sessionKey);

    const initialMode = options.mode === "multi" ? "multi" : "single";
    const timeType = options.timeType || "open";
    const fixedMinutes = Number(options.fixedMinutes || 0);
    const initialGames = Number(options.initialGames || 0);

    unit.session = {
      sessionKey,
      startedAt: now,
      mode: initialMode,
      timeType,
      fixedMinutes,
      gameCount: initialGames,
      gameRateSnapshot: roundMoney(unit.gameRate || 0),
      buffetItems: [],
      discount: 0,
      isPrepaid: Boolean(options.isPrepaid),
      prepaidAmount: roundMoney(options.prepaidAmount || 0),
      prepaidPayMethod: options.prepaidPayMethod || "cash",
      segments: [{ mode: initialMode, at: now }]
    };

    addAuditLog("بدء جلسة", `${unit.name} (${initialMode === "multi" ? "👥👥" : "👥"})${unit.session.isPrepaid ? " — مدفوع مقدماً" : ""}`, true);
    saveState();
    renderAll();
    openSessionModal(unit.id);
  }

  function switchSessionMode(unitId, newMode) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_switch_mode")) {
      showToast("غير مسموح للكاشير بتغيير النمط");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    if (unit.session.mode === newMode) {
      showToast(`الجهاز يعمل بالفعل على نمط ${newMode === "multi" ? "👥👥" : "👥"}`);
      return;
    }

    const now = Date.now();
    if (!Array.isArray(unit.session.segments) || unit.session.segments.length === 0) {
      unit.session.segments = [{ mode: unit.session.mode || "single", at: unit.session.startedAt }];
    }
    unit.session.mode = newMode;
    unit.session.segments.push({ mode: newMode, at: now });
    addAuditLog("تبديل نمط اللعب", `${unit.name} إلى ${newMode === "multi" ? "👥👥" : "👥"}`, true);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
    showToast(`تم التحويل إلى ${newMode === "multi" ? "👥👥" : "👥"} — الحساب يكمل بالسعر الجديد`);
  }

  function addGameToSession(unitId, delta = 1) {
    if (!canOperateActiveShift()) return;
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    unit.session.gameCount = Math.max(0, Number(unit.session.gameCount || 0) + delta);
    addAuditLog("تعديل عدد الألعاب", `${unit.name} — العدد الحالي: ${unit.session.gameCount}`, true);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
  }

  function openExtendTimeDialog(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_change_time")) {
      showToast("غير مسموح للكاشير بتمديد الوقت");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;

    if (unit.session.timeType !== "fixed") {
      const bd = computeSessionBreakdown(unit);
      const currentMins = Math.max(1, Math.ceil(bd.elapsedSec / 60));
      unit.session.timeType = "fixed";
      unit.session.fixedMinutes = currentMins;
    }

    const currentFixed = Math.max(0, Number(unit.session.fixedMinutes || 0));
    const quickAdd = [10, 15, 30, 60];

    openSubModal(`
      <div class="modal-header">
        <div>
          <h3>⏳ تمديد الوقت المحدد</h3>
          <div style="font-size:0.82rem;color:var(--text-muted);">${unit.name} — المدة الحالية: ${currentFixed} دقيقة</div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;">
        ${quickAdd.map(m => `<button type="button" class="dur-preset-btn" data-add-mins="${m}">+${m} د</button>`).join("")}
      </div>
      <label style="display:block;font-weight:700;margin-bottom:6px;">اكتب عدد الدقائق الإضافية بالأرقام:</label>
      <input id="extendMinsInput" type="number" min="1" step="1" class="input" value="15" style="margin-bottom:12px;" />
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button type="button" class="btn" onclick="window.closeSubModal()">إلغاء</button>
        <button type="button" class="btn btn-primary" id="confirmExtendTimeBtn">تأكيد التمديد</button>
      </div>
    `);

    const minsInput = document.getElementById("extendMinsInput");
    document.querySelectorAll("[data-add-mins]").forEach((btn) => {
      btn.onclick = () => {
        if (minsInput) minsInput.value = String(Number(btn.dataset.addMins));
      };
    });

    document.getElementById("confirmExtendTimeBtn").onclick = () => {
      const rawVal = parseInt(minsInput ? minsInput.value : "0", 10);
      const addMins = Number.isFinite(rawVal) && rawVal > 0 ? rawVal : 0;
      if (addMins <= 0) {
        showToast("يرجى إدخال عدد دقائق صحيح أكبر من صفر");
        return;
      }

      const newTotalMins = Math.max(1, Number(unit.session.fixedMinutes || 0) + addMins);
      unit.session.fixedMinutes = newTotalMins;

      if (unit.session.sessionKey) {
        warnedTenSecSessions.delete(unit.session.sessionKey);
        expiredNotifiedSessions.delete(unit.session.sessionKey);
      }

      addAuditLog("تمديد وقت محدد", `${unit.name} (+${addMins} د -> الإجمالي ${newTotalMins} د)`, true);
      saveState();
      closeSubModal();
      renderAll();
      if (state.activeSessionUnitId === unit.id) openSessionModal(unit.id);
      showToast(`تم تمديد الوقت +${addMins} دقيقة (الإجمالي ${newTotalMins} د)`);
    };
  }

    function openTransferDialog(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_transfer_session")) {
      showToast("غير مسموح للكاشير بنقل الحجز");
      return;
    }
    const sourceUnit = state.units.find((u) => u.id === unitId);
    if (!sourceUnit || !sourceUnit.session) return;

    const freeUnits = state.units.filter((u) => !u.session && !u.maintenance && u.id !== unitId);
    if (freeUnits.length === 0) {
      showToast("لا توجد أجهزة أو ترابيزات متاحة للنقل حالياً");
      return;
    }

    const getCatIcon = (cat) => {
      if (cat === "غرف") return "🛋️";
      if (cat === "بينج بونج" || cat === "بلياردو") return "🏓";
      if (cat === "كافيه") return "☕";
      return "🎮";
    };

    const rowsHtml = freeUnits.map((u) => {
      const badge = getUnitDisplayBadge(u);
      const rateVal = u.singleRate > 0 ? `${formatMoney(u.singleRate)} ج.م/س` : "بدون رسوم وقت";
      return `
        <div class="transfer-unit-row" data-target-id="${u.id}" role="button" tabindex="0"
          style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:14px;background:var(--bg-card);border:1px solid var(--border-subtle, rgba(255,255,255,0.08));cursor:pointer;transition:transform 0.12s ease, border-color 0.15s ease;">
          <div style="display:flex;align-items:center;gap:11px;min-width:0;">
            <div style="width:40px;height:40px;border-radius:11px;background:var(--bg-input);border:1px solid var(--border-subtle, rgba(255,255,255,0.08));display:flex;align-items:center;justify-content:center;font-size:1.25rem;flex-shrink:0;">
              ${getCatIcon(u.category)}
            </div>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.96rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${u.name}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${badge} • ${rateVal}</div>
            </div>
          </div>
          <span style="padding:7px 13px;border-radius:10px;background:color-mix(in srgb, var(--primary) 18%, transparent);border:1px solid color-mix(in srgb, var(--primary) 45%, transparent);color:#fff;font-weight:800;font-size:0.84rem;white-space:nowrap;flex-shrink:0;">
            نقل ←
          </span>
        </div>
      `;
    }).join("");

    openSubModal(`
      <div class="modal-header" style="margin-bottom:12px;">
        <div>
          <h3 style="display:flex;align-items:center;gap:6px;margin:0;">🔀 نقل الحجز</h3>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:3px;">
            اختر المكان الجديد — الحجز والبوفيه هيتنقلوا معاه
          </div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>

      <div id="transferUnitsList" style="display:flex;flex-direction:column;gap:9px;max-height:62vh;overflow-y:auto;padding-left:2px;">
        ${rowsHtml}
      </div>
    `);

    document.querySelectorAll("#transferUnitsList .transfer-unit-row").forEach((row) => {
      row.onclick = () => {
        const targetId = row.dataset.targetId;
        const targetUnit = state.units.find((u) => u.id === targetId);
        if (!targetUnit || targetUnit.session) return;

        targetUnit.session = sourceUnit.session;
        sourceUnit.session = null;
        addAuditLog("نقل حجز", `من ${sourceUnit.name} إلى ${targetUnit.name}`, true);
        saveState();
        closeSubModal();
        renderAll();
        openSessionModal(targetUnit.id);
        showToast(`تم نقل الجلسة إلى ${targetUnit.name}`);
      };
    });
  }


    function openChangeTimeDialog(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_change_time")) {
      showToast("غير مسموح للكاشير بتغيير الوقت");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    const s = unit.session;

    let selectedType = s.timeType === "fixed" ? "fixed" : "open";
    const initialMins = s.fixedMinutes && s.fixedMinutes > 0 ? s.fixedMinutes : 60;

    const presets = [
      { label: "ربع ساعه", mins: 15 },
      { label: "نص ساعه", mins: 30 },
      { label: "تلت ساعه", mins: 20 },
      { label: "ساعه", mins: 60 },
      { label: "ساعه ونص", mins: 90 },
      { label: "ساعتين", mins: 120 }
    ];

    openSubModal(`
      <div style="text-align:right;margin-bottom:14px;">
        <h3 style="display:flex;align-items:center;gap:6px;margin:0;font-size:1.15rem;">⏳ تغيير الوقت</h3>
        <div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">${unit.name}</div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
        <button type="button" id="btnTimeTypeOpen"
          style="padding:13px 10px;border-radius:13px;font-weight:800;font-size:0.92rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all 0.15s ease;">
          ⏱️ وقت مفتوح
        </button>
        <button type="button" id="btnTimeTypeFixed"
          style="padding:13px 10px;border-radius:13px;font-weight:800;font-size:0.92rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all 0.15s ease;">
          ⏳ وقت محدد
        </button>
      </div>

      <div id="fixedMinutesBox" style="display:${selectedType === "fixed" ? "block" : "none"};margin-bottom:16px;">
        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px;font-weight:700;">حدد المدة من الآن:</div>
        <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;margin-bottom:12px;">
          ${presets.map((p) => `
            <button type="button" class="time-preset-chip" data-set-mins="${p.mins}"
              style="padding:10px 6px;border-radius:11px;background:var(--bg-card);border:1px solid var(--border-subtle, rgba(255,255,255,0.08));color:#fff;font-weight:700;font-size:0.82rem;cursor:pointer;transition:all 0.15s ease;">
              ${p.label}
            </button>
          `).join("")}
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <input id="changeFixedMinutes" type="number" min="1" max="1440" value="${initialMins}" placeholder="أو اكتب وقت بالدقايق..."
            style="flex:1;padding:12px 14px;border-radius:12px;background:var(--bg-input);border:1px solid var(--border-subtle, rgba(255,255,255,0.1));color:#fff;font-weight:700;font-size:0.92rem;outline:none;" />
          <span style="font-size:0.85rem;color:var(--text-muted);font-weight:700;white-space:nowrap;">دقيقة</span>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:10px;margin-top:6px;">
        <button type="button" id="saveTimeChangeBtn"
          style="padding:13px;border-radius:13px;background:var(--primary);border:none;color:#fff;font-weight:900;font-size:0.96rem;cursor:pointer;">
          تأكيد
        </button>
        <button type="button" onclick="window.closeSubModal()"
          style="padding:13px;border-radius:13px;background:var(--bg-card);border:1px solid var(--border-subtle, rgba(255,255,255,0.1));color:#fff;font-weight:800;font-size:0.94rem;cursor:pointer;">
          إلغاء
        </button>
      </div>
    `);

    const btnOpen = document.getElementById("btnTimeTypeOpen");
    const btnFixed = document.getElementById("btnTimeTypeFixed");
    const fixedBox = document.getElementById("fixedMinutesBox");
    const fixedInp = document.getElementById("changeFixedMinutes");
    const chips = document.querySelectorAll(".time-preset-chip");

    function syncTimeButtonsUI() {
      const activeStyle = "background:color-mix(in srgb, var(--primary) 22%, var(--bg-card));border:1.5px solid var(--primary);color:#fff;box-shadow:0 0 0 1px color-mix(in srgb, var(--primary) 35%, transparent);";
      const idleStyle = "background:var(--bg-card);border:1px solid var(--border-subtle, rgba(255,255,255,0.08));color:var(--text-muted);box-shadow:none;";
      if (btnOpen) btnOpen.style.cssText += selectedType === "open" ? activeStyle : idleStyle;
      if (btnFixed) btnFixed.style.cssText += selectedType === "fixed" ? activeStyle : idleStyle;
      if (fixedBox) fixedBox.style.display = selectedType === "fixed" ? "block" : "none";
    }

    function syncPresetChipsUI() {
      const currentVal = Number(fixedInp ? fixedInp.value : 0);
      chips.forEach((chip) => {
        const isMatch = Number(chip.dataset.setMins) === currentVal;
        chip.style.borderColor = isMatch ? "var(--primary)" : "rgba(255,255,255,0.08)";
        chip.style.background = isMatch ? "color-mix(in srgb, var(--primary) 24%, var(--bg-card))" : "var(--bg-card)";
      });
    }

    if (btnOpen) {
      btnOpen.onclick = () => {
        selectedType = "open";
        syncTimeButtonsUI();
      };
    }

    if (btnFixed) {
      btnFixed.onclick = () => {
        selectedType = "fixed";
        syncTimeButtonsUI();
        syncPresetChipsUI();
      };
    }

    chips.forEach((chip) => {
      chip.onclick = () => {
        if (fixedInp) fixedInp.value = String(Number(chip.dataset.setMins) || 60);
        syncPresetChipsUI();
      };
    });

    if (fixedInp) {
      fixedInp.oninput = () => syncPresetChipsUI();
    }

    syncTimeButtonsUI();
    syncPresetChipsUI();

    document.getElementById("saveTimeChangeBtn").onclick = () => {
      s.timeType = selectedType;
      if (selectedType === "fixed") {
        const rawMins = parseInt(fixedInp ? fixedInp.value : "60", 10);
        s.fixedMinutes = Number.isFinite(rawMins) && rawMins > 0 ? rawMins : 60;
      } else {
        s.fixedMinutes = 0;
      }

      if (s.sessionKey) {
        warnedTenSecSessions.delete(s.sessionKey);
        expiredNotifiedSessions.delete(s.sessionKey);
      }

      addAuditLog("تغيير وقت الجلسة", `${unit.name} -> ${s.timeType === "fixed" ? s.fixedMinutes + " دقيقة" : "وقت مفتوح"}`, true);
      saveState();
      closeSubModal();
      renderAll();
      if (state.activeSessionUnitId === unit.id) openSessionModal(unit.id);
      showToast(s.timeType === "fixed" ? `تم ضبط الوقت على ${s.fixedMinutes} دقيقة` : "تم تحويل الجلسة إلى وقت مفتوح");
    };
  }


  function addBuffetItemToSession(unitId, catalogId, qtyToAdd = 1) {
    if (!canOperateActiveShift()) return false;
    if (!hasPerm("can_add_buffet")) {
      showToast("غير مسموح للكاشير بإضافة بوفيه");
      return false;
    }
    const unit = state.units.find((u) => u.id === unitId);
    const prod = state.buffetCatalog.find((p) => p.id === catalogId);
    if (!unit || !unit.session || !prod) {
      showToast("تعذر تحديد الجلسة أو الصنف");
      return false;
    }

    const qty = Math.max(1, Math.floor(Number(qtyToAdd) || 1));
    if (Number(prod.stock) < qty) {
      showToast(`الكمية المتاحة من "${prod.name}" هي ${prod.stock} فقط`);
      return false;
    }

    if (!Array.isArray(unit.session.buffetItems)) {
      unit.session.buffetItems = [];
    }

    prod.stock = Math.max(0, Number(prod.stock) - qty);
    const existing = unit.session.buffetItems.find((i) => i.id === prod.id);
    if (existing) {
      existing.qty += qty;
    } else {
      unit.session.buffetItems.push({
        id: prod.id,
        name: prod.name,
        price: roundMoney(prod.price),
        qty
      });
    }

       addAuditLog("إضافة بوفيه", `${prod.name} × ${qty} إلى ${unit.name}`, true);
    saveState();
    renderAll();

            try { closeAddBuffetModal(); } catch {}
    document.querySelectorAll(".modal, .modal-backdrop, [id*='buffet' i][id*='modal' i], [id*='Buffet']").forEach((el) => {
      if (el.id !== "sessionBuffetList" && !el.closest("#sessionModal")) {
        el.classList.add("hidden");
      }
    });

    state.activeSessionUnitId = unitId;
    openSessionModal(unitId);
    const _sessModal = document.getElementById("sessionModal");
    if (_sessModal) _sessModal.classList.remove("hidden");


    const curInvModal = document.getElementById("currentInvoiceModal");
    if (curInvModal && !curInvModal.classList.contains("hidden")) {
      openCurrentInvoiceModal(unitId);
    }

    showToast(`تمت إضافة ${qty} × ${prod.name} إلى ${unit.name}`);
    return true;

  }

  function changeSessionBuffetQty(unitId, itemId, delta) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_modify_buffet")) {
      showToast("هذه الصلاحية مقفولة على الكاشير من قِبل المالك");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    const idx = unit.session.buffetItems.findIndex((i) => i.id === itemId);
    if (idx === -1) return;

    const item = unit.session.buffetItems[idx];
    const prod = state.buffetCatalog.find((p) => p.id === itemId);

    if (delta > 0) {
      if (!prod || Number(prod.stock) <= 0) {
        showToast("نفذت الكمية المتاحة في المخزون");
        return;
      }
      prod.stock -= 1;
      item.qty += 1;
    } else if (delta < 0) {
      if (prod) prod.stock = Number(prod.stock) + 1;
      item.qty -= 1;
      if (item.qty <= 0) unit.session.buffetItems.splice(idx, 1);
    }

    addAuditLog("تعديل كمية بوفيه", `${item.name} في ${unit.name} (${delta > 0 ? "+1" : "-1"})`, true);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
  }

  function removeSessionBuffetItem(unitId, itemId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_modify_buffet")) {
      showToast("هذه الصلاحية مقفولة على الكاشير من قِبل المالك");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    const idx = unit.session.buffetItems.findIndex((i) => i.id === itemId);
    if (idx === -1) return;

    const item = unit.session.buffetItems[idx];
    const prod = state.buffetCatalog.find((p) => p.id === itemId);
    if (prod) prod.stock = Number(prod.stock) + Number(item.qty || 0);
    unit.session.buffetItems.splice(idx, 1);

    addAuditLog("حذف صنف بوفيه", `${item.name} من ${unit.name}`, true);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
  }
      function getLastClosedInvoice() {
    if (lastClosedInvoiceSession) return lastClosedInvoiceSession;
    if (state.lastClosedInvoice) return state.lastClosedInvoice;
    const all = getAllHistoricalInvoices();
    return all.length > 0 ? all[0] : null;
  }

  function ensureLastClosedInvoiceModal() {
    let modal = document.getElementById("lastClosedInvoiceModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "lastClosedInvoiceModal";
    modal.className = "modal-backdrop hidden";
    modal.innerHTML = `<div class="modal-card" id="lastClosedInvoiceBox"></div>`;
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeLastClosedInvoiceModal();
    });
    return modal;
  }

  function closeLastClosedInvoiceModal() {
    const modal = document.getElementById("lastClosedInvoiceModal");
    if (modal) modal.classList.add("hidden");
  }

  function openLastClosedInvoiceModal(specificInvoice = null) {
    const inv = specificInvoice || getLastClosedInvoice();
    if (!inv) {
      showToast("لا توجد فاتورة مغلقة لعرضها بعد");
      return;
    }

    const modal = ensureLastClosedInvoiceModal();
    const box = document.getElementById("lastClosedInvoiceBox");
    if (!box) return;

    const invCfg = state.settings.invoice || {};
    const playCost = roundMoney(roundMoney(inv.timeCost || 0) + roundMoney(inv.gameCost || 0));
    const buffetCost = roundMoney(inv.buffetCost || 0);
    const discount = roundMoney(inv.discount || 0);
    const total = roundMoney(inv.total || 0);
    const elapsedText = formatMinutesHuman(
      Number.isFinite(Number(inv.billableSec)) ? Number(inv.billableSec) : Number(inv.elapsedSec || 0)
    );

    const buffetLinesHtml = Array.isArray(inv.buffetItems) && inv.buffetItems.length > 0
      ? inv.buffetItems.map((it) => `
          <div class="summary-line" style="font-size:0.84rem;color:var(--text-muted);">
            <span>${it.qty}× ${it.name}</span>
            <span>${formatMoney(roundMoney(roundMoney(it.price) * Number(it.qty || 0)))} ج.م</span>
          </div>
        `).join("")
      : "";

    box.innerHTML = `
      <div class="modal-header">
        <div>
          <h3>🧾 الفاتورة</h3>
          <div style="font-size:0.78rem;color:var(--text-muted);">
            ${invCfg.customEnabled && invCfg.shopName ? `${invCfg.shopName} • ` : ""}${inv.id || ""}
          </div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeLastClosedInvoiceModal()">✕</button>
      </div>

      <div style="margin-bottom:10px;">
        <button type="button" class="mini-btn" onclick="window.closeLastClosedInvoiceModal()">✕ إغلاق</button>
      </div>

      <div style="text-align:center;margin:6px 0 14px;">
        <div style="width:46px;height:46px;margin:0 auto 8px;border-radius:12px;background:rgba(34,197,94,0.2);border:1px solid rgba(34,197,94,0.5);display:flex;align-items:center;justify-content:center;font-size:1.4rem;">✅</div>
        <div style="font-size:1.1rem;font-weight:800;">تم إغلاق الحجز</div>
        <div style="font-size:0.85rem;color:var(--text-muted);margin-top:2px;">${inv.unitName || ""}</div>
      </div>

      <div class="invoice-summary-box">
                ${Number(inv.singleSec || 0) > 0 ? `
          <div class="summary-line"><span>👥 لعب سنجل (${formatMinutesHuman(inv.singleSec)})</span><strong>${formatMoney(inv.singleCost || 0)} ج.م</strong></div>
        ` : ""}
        ${Number(inv.multiSec || 0) > 0 ? `
          <div class="summary-line"><span>👥👥 لعب ملتي (${formatMinutesHuman(inv.multiSec)})</span><strong>${formatMoney(inv.multiCost || 0)} ج.م</strong></div>
        ` : ""}
        <div class="summary-line"><span>🎮 إجمالي اللعب (${elapsedText})</span><strong style="color:#60a5fa;">${formatMoney(playCost)} ج.م</strong></div>

        ${buffetLinesHtml}
        <div class="summary-line"><span>☕ البوفيه</span><strong>${formatMoney(buffetCost)} ج.م</strong></div>
        ${discount > 0 ? `<div class="summary-line"><span>الخصم</span><strong>- ${formatMoney(discount)} ج.م</strong></div>` : ""}
        <div class="summary-line"><span>طريقة الدفع</span><strong>${inv.paymentMethod === "instapay" ? "📱 إنستاباي" : "💵 كاش"}</strong></div>
        <div class="summary-line total"><span>الإجمالي</span><span>${formatMoney(total)} ج.م</span></div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;">
        <button type="button" class="btn" onclick="window.print()">🖨️ طباعة</button>
        <button type="button" class="btn" onclick="window.print()">📄 PDF</button>
        <button type="button" class="btn btn-primary" id="btnNewBookingFromLastInv">🎮 حجز جديد</button>
      </div>
    `;

    const newBookingBtn = document.getElementById("btnNewBookingFromLastInv");
    if (newBookingBtn) {
      newBookingBtn.onclick = () => {
        closeLastClosedInvoiceModal();
        if (inv.unitId) {
          const targetUnit = state.units.find((u) => u.id === inv.unitId);
          if (targetUnit && !targetUnit.session && !targetUnit.maintenance) {
            openStartSessionModal(targetUnit.id);
          }
        }
      };
    }

    modal.classList.remove("hidden");
  }

  function confirmPaymentAndClose(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_end_session")) {
      showToast("غير مسموح للكاشير بإنهاء الجلسات");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) {
      closeSessionModal();
      return;
    }

    if (unit.session.sessionKey) {
      warnedTenSecSessions.delete(unit.session.sessionKey);
      expiredNotifiedSessions.delete(unit.session.sessionKey);
    }

    const bd = computeSessionBreakdown(unit);
    const closedAt = Date.now();
    const inv = {
      id: "INV-" + closedAt.toString().slice(-6),
      unitId: unit.id,
      unitName: unit.name,
      category: unit.category,
      psModel: unit.psModel || "",
      mode: unit.session.mode,
      startedAt: unit.session.startedAt,
      closedAt,
      billableSec: bd.billableSec,
      elapsedSec: bd.elapsedSec,
      dateIso: new Date(closedAt).toISOString().slice(0, 10),
      timeCost: roundMoney(bd.timeCost),
            singleSec: bd.singleSec,
      multiSec: bd.multiSec,
      singleCost: roundMoney(bd.singleCost),
      multiCost: roundMoney(bd.multiCost),

      gameCount: bd.gameCount,
      gameCost: roundMoney(bd.gameCost),
      buffetCost: roundMoney(bd.buffetCost),
      buffetItems: structuredClone(unit.session.buffetItems || []),
      discount: roundMoney(bd.discount),
      prepaidAmount: roundMoney(bd.prepaidAmount),
      total: roundMoney(bd.total),
      remainingDue: roundMoney(bd.remainingDue),
      paymentMethod: state.selectedPaymentMethod
    };

    lastClosedInvoiceSession = structuredClone(inv);
    state.lastClosedInvoice = structuredClone(inv);

    if (state.activeShift) {
      if (!Array.isArray(state.activeShift.closedInvoices)) state.activeShift.closedInvoices = [];
      state.activeShift.closedInvoices.unshift(inv);
    } else {
      if (!Array.isArray(state.unshiftedInvoices)) state.unshiftedInvoices = [];
      state.unshiftedInvoices.unshift(inv);
    }

    addAuditLog(
      "تأكيد الدفع وإغلاق",
      `${unit.name} — الإجمالي ${formatMoney(inv.total)} ج.م (${inv.paymentMethod === "instapay" ? "إنستاباي" : "كاش"})`,
      true
    );
    unit.session = null;
    state.activeSessionUnitId = null;
    closeSessionModal();
    saveState();
    renderAll();
    showToast(`تم تحصيل ${formatMoney(inv.remainingDue)} ج.م وإغلاق ${unit.name}`);
  }

  function cancelSession(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_cancel_session")) {
      showToast("غير مسموح للكاشير بإلغاء الجلسة");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;

    if (unit.session.sessionKey) {
      warnedTenSecSessions.delete(unit.session.sessionKey);
      expiredNotifiedSessions.delete(unit.session.sessionKey);
    }

    (unit.session.buffetItems || []).forEach((item) => {
      const prod = state.buffetCatalog.find((p) => p.id === item.id);
      if (prod) prod.stock = Number(prod.stock) + Number(item.qty || 0);
    });

    const bd = computeSessionBreakdown(unit);
    if (state.activeShift) {
      if (!Array.isArray(state.activeShift.cancelledSessions)) state.activeShift.cancelledSessions = [];
      state.activeShift.cancelledSessions.unshift({
        id: "CNL-" + Date.now().toString().slice(-6),
        unitName: unit.name,
        cancelledAt: Date.now(),
        estimatedAmount: roundMoney(bd.total)
      });
    }

    addAuditLog("إلغاء جلسة", `${unit.name} (قيمة مقدرة ${formatMoney(bd.total)} ج.م)`, true);
    unit.session = null;
    state.activeSessionUnitId = null;
    closeSessionModal();
    saveState();
    renderAll();
    showToast(`تم إلغاء جلسة ${unit.name}`);
  }

  function openSessionModal(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;

    state.activeSessionUnitId = unitId;
    const s = unit.session;
    const bd = computeSessionBreakdown(unit);
    const canModBuffet = hasPerm("can_modify_buffet");

        const buffetRowsHtml =
      !s.buffetItems || s.buffetItems.length === 0
        ? `<div style="color:var(--text-muted);font-size:0.84rem;">لم يتم طلب أصناف بوفيه بعد</div>`
        : s.buffetItems
            .map((item) => {
              const lineTotal = roundMoney(roundMoney(item.price) * Number(item.qty || 0));
              return `
                <div class="buffet-item-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    ${canModBuffet ? `
                                            <button type="button" style="background:rgba(239,68,68,0.16);color:#f87171;border:1px solid rgba(239,68,68,0.35);border-radius:6px;width:22px;height:22px;font-size:${Number(item.qty) > 1 ? "0.95rem" : "0.75rem"};font-weight:900;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;" onclick="window.changeSessionBuffetQty('${unit.id}','${item.id}',-1)">${Number(item.qty) > 1 ? "-" : "×"}</button>
                      <button type="button" style="background:rgba(34,197,94,0.16);color:#4ade80;border:1px solid rgba(34,197,94,0.35);border-radius:6px;width:22px;height:22px;font-size:0.85rem;font-weight:900;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;" onclick="window.changeSessionBuffetQty('${unit.id}','${item.id}',1)">+</button>

                    ` : ""}
                    <strong>${item.name}</strong>
                    <span style="background:rgba(56,189,248,0.18);color:#38bdf8;font-weight:800;padding:2px 8px;border-radius:999px;font-size:0.82rem;">${item.qty}</span>
                  </div>
                  <strong style="color:#fbbf24;">${formatMoney(lineTotal)} ج.م</strong>
                </div>
              `;
            })
            .join("");


    const gameBoxHtml = state.settings.billing.gamePricingEnabled
      ? `
        <div class="buffet-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <strong>سعر الجيم</strong>
            <div style="font-size:0.8rem;color:var(--text-muted);">
              عدد الألعاب: <strong>${bd.gameCount}</strong> — الإجمالي: <strong>${formatMoney(bd.gameCost)} ج.م</strong>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-primary" onclick="window.addGameToSession('${unit.id}', 1)">+1 جيم</button>
            ${
              bd.gameCount > 0
                ? `<button type="button" class="btn" onclick="window.addGameToSession('${unit.id}', -1)">-1</button>`
                : ""
            }
          </div>
        </div>
      `
      : "";

    const discountBoxHtml = state.settings.billing.allowDiscount
      ? `
        <div class="buffet-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <strong>الخصم (ج.م)</strong>
            <div style="font-size:0.78rem;color:var(--text-muted);">يُخصم من الإجمالي النهائي</div>
          </div>
          <input id="sessionDiscountInput" type="number" min="0" step="0.5" class="input" style="width:100px;text-align:center;" value="${formatMoney(bd.discount)}" />
        </div>
      `
      : "";

    const prepaidToggleHtml = state.settings.billing.prepaidEnabled
      ? `
        <div class="setting-row" style="margin-bottom:10px;">
          <div>
            <div class="setting-title">💵 حاسب مقدماً</div>
            <div style="font-size:0.78rem;color:var(--text-muted);">${s.isPrepaid ? `مدفوع مقدماً: ${formatMoney(bd.prepaidAmount)} ج.م` : "فعّله إذا دفع العميل الحساب مقدماً"}</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="modalPrepaidToggle" ${s.isPrepaid ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>
      `
      : "";

    const box = document.getElementById("sessionModalBox");
    box.innerHTML = `
      <div class="modal-header">
        <div>
          <div style="font-size:0.8rem;color:var(--text-muted);">الفاتورة</div>
          <h2 style="font-size:1.2rem;">${unit.name}</h2>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <span>بدأ ${formatTimeOnly(s.startedAt)}</span>
            ${bd.isFixed ? `<span class="hourglass-badge" id="modalHourglassBadge">⏳ ${bd.remainingMinutesCeil} د</span>` : ""}
            ${s.isPrepaid ? `<span class="prepaid-badge">✅ مدفوع مقدماً</span>` : ""}
          </div>
        </div>
        <div style="text-align:left;">
          <div id="liveModalClock" style="font-size:1.25rem;font-weight:800;font-variant-numeric:tabular-nums;">${formatClock(bd.displayElapsedSec)}</div>
          <span class="unit-cat-pill" style="font-size:0.9rem;">${s.mode === "multi" ? "👥👥 ملتي" : "👥 سنجل"}</span>
          <button type="button" class="icon-btn" style="margin-right:6px;" onclick="window.closeSessionModal()">✕</button>
        </div>
      </div>

      <div class="mode-switch-bar">
        <button type="button" class="mode-btn ${s.mode === "single" ? "active" : ""} ${hasPerm("can_switch_mode") ? "" : "btn-disabled"}"
          style="font-size:1.05rem;padding:10px;"
          aria-label="سنجل"
          onclick="window.switchSessionMode('${unit.id}', 'single')">👥 سنجل</button>
        <button type="button" class="mode-btn ${s.mode === "multi" ? "active" : ""} ${hasPerm("can_switch_mode") ? "" : "btn-disabled"}"
          style="font-size:1.05rem;padding:10px;"
          aria-label="ملتي"
          onclick="window.switchSessionMode('${unit.id}', 'multi')">👥👥 ملتي</button>
      </div>

      <div class="action-strip-3" style="${bd.isFixed ? "" : "grid-template-columns:1fr 1fr;"}">
        <button type="button" class="btn ${hasPerm("can_transfer_session") ? "" : "btn-disabled"}" onclick="window.openTransferDialog('${unit.id}')">نقل الحجز</button>
        <button type="button" class="btn ${hasPerm("can_change_time") ? "" : "btn-disabled"}" onclick="window.openChangeTimeDialog('${unit.id}')">تغيير الوقت</button>
        ${bd.isFixed ? `<button type="button" class="btn btn-warn ${hasPerm("can_change_time") ? "" : "btn-disabled"}" onclick="window.openExtendTimeDialog('${unit.id}')">⏳ تمديد الوقت</button>` : ""}
      </div>

      ${gameBoxHtml}

      <div class="buffet-box">
        <div style="font-weight:800;margin-bottom:6px;">البوفيه</div>
        <div id="sessionBuffetList">${buffetRowsHtml}</div>
        <button type="button" class="btn btn-primary ${hasPerm("can_add_buffet") ? "" : "btn-disabled"}"
          style="width:100%;margin-top:9px;" onclick="window.openAddBuffetModal('${unit.id}')">
          + أضف بوفيه
        </button>
      </div>

      ${discountBoxHtml}
      ${prepaidToggleHtml}

      <div class="invoice-summary-box">
        <div class="summary-line" style="cursor:pointer;" onclick="window.openCurrentInvoiceModal('${unit.id}')">
          <strong>عرض الفاتورة الحالية</strong>
          <strong style="color:#c4b5fd;" id="liveModalTotalBadge">${formatMoney(bd.total)} ج.م</strong>
        </div>
        ${s.isPrepaid ? `
          <div class="summary-line" style="color:#86efac;font-size:0.86rem;">
            <span>مدفوع مقدماً:</span>
            <strong>- ${formatMoney(bd.prepaidAmount)} ج.م</strong>
          </div>
          <div class="summary-line" style="font-weight:800;">
            <span>المتبقي للتحصيل الآن:</span>
            <strong id="liveModalRemainingBadge">${formatMoney(bd.remainingDue)} ج.م</strong>
          </div>
        ` : ""}
        <div class="pay-method-grid" style="margin-top:9px;margin-bottom:0;">
          <button type="button" class="pay-btn ${state.selectedPaymentMethod === "cash" ? "active" : ""}"
            onclick="window.setPaymentMethod('${unit.id}', 'cash')">كاش</button>
          <button type="button" class="pay-btn ${state.selectedPaymentMethod === "instapay" ? "active" : ""}"
            onclick="window.setPaymentMethod('${unit.id}', 'instapay')">إنستاباي</button>
        </div>
      </div>

      <div class="footer-actions-row">
        <button type="button" class="btn btn-success" onclick="window.confirmPaymentAndClose('${unit.id}')">تأكيد الدفع وإغلاق</button>
        <button type="button" class="btn btn-danger ${hasPerm("can_cancel_session") ? "" : "btn-disabled"}"
          onclick="window.cancelSession('${unit.id}')">إلغاء</button>
      </div>
    `;

    const discInp = document.getElementById("sessionDiscountInput");
    if (discInp) {
      discInp.onchange = (e) => {
        s.discount = Math.max(0, roundMoney(e.target.value || 0));
        saveState();
        renderAll();
        openSessionModal(unit.id);
      };
    }

    const prepTgl = document.getElementById("modalPrepaidToggle");
    if (prepTgl) {
      prepTgl.onchange = (e) => {
        s.isPrepaid = e.target.checked;
        if (s.isPrepaid && !s.prepaidAmount) {
          s.prepaidAmount = roundMoney(bd.timeCost + bd.gameCost);
        }
        saveState();
        renderAll();
        openSessionModal(unit.id);
      };
    }

    document.getElementById("sessionModal").classList.remove("hidden");
  }

  function closeSessionModal() {
    state.activeSessionUnitId = null;
    document.getElementById("sessionModal").classList.add("hidden");
  }

  function setPaymentMethod(unitId, method) {
    state.selectedPaymentMethod = method;
    saveState();
    openSessionModal(unitId);
  }

  function openCurrentInvoiceModal(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    const s = unit.session;
    const bd = computeSessionBreakdown(unit);
    const invCfg = state.settings.invoice;
    const canModBuffet = hasPerm("can_modify_buffet");

        const buffetDetailHtml =
      !s.buffetItems || s.buffetItems.length === 0
        ? `<div style="color:var(--text-muted);font-size:0.84rem;">لا توجد طلبات بوفيه</div>`
        : s.buffetItems
            .map(
              (item) => `
              <div class="buffet-item-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${canModBuffet ? `
                                          <button type="button" style="background:rgba(239,68,68,0.16);color:#f87171;border:1px solid rgba(239,68,68,0.35);border-radius:6px;width:22px;height:22px;font-size:${Number(item.qty) > 1 ? "0.95rem" : "0.75rem"};font-weight:900;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;" onclick="window.changeSessionBuffetQty('${unit.id}','${item.id}',-1)">${Number(item.qty) > 1 ? "-" : "×"}</button>
                      <button type="button" style="background:rgba(34,197,94,0.16);color:#4ade80;border:1px solid rgba(34,197,94,0.35);border-radius:6px;width:22px;height:22px;font-size:0.85rem;font-weight:900;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;" onclick="window.changeSessionBuffetQty('${unit.id}','${item.id}',1)">+</button>

                  ` : ""}
                  <strong>${item.name}</strong>
                  <span style="background:rgba(56,189,248,0.18);color:#38bdf8;font-weight:800;padding:2px 8px;border-radius:999px;font-size:0.82rem;">${item.qty}</span>
                </div>
                <strong style="color:#fbbf24;">${formatMoney(roundMoney(roundMoney(item.price) * Number(item.qty || 0)))} ج.م</strong>
              </div>
            `
            )
            .join("");


    const box = document.getElementById("currentInvoiceBox");
    box.innerHTML = `
      <div class="modal-header">
        <div>
          <h3>الفاتورة الحالية</h3>
          <div style="font-size:0.82rem;color:var(--text-muted);">
            ${invCfg.customEnabled ? `<strong>${invCfg.shopName}</strong> • ` : ""}${unit.name} • بدأ ${formatTimeOnly(s.startedAt)}
          </div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeCurrentInvoiceModal()">✕</button>
      </div>

      <div class="invoice-summary-box">
                <div style="font-weight:800;color:#c4b5fd;margin-bottom:6px;">تفاصيل اللعب</div>
        ${bd.singleSec > 0 ? `
          <div class="summary-line">
            <span>👥 لعب سنجل (${formatMinutesHuman(bd.singleSec)})</span>
            <strong>${formatMoney(bd.singleCost)} ج.م</strong>
          </div>
        ` : ""}
        ${bd.multiSec > 0 ? `
          <div class="summary-line">
            <span>👥👥 لعب ملتي (${formatMinutesHuman(bd.multiSec)})</span>
            <strong>${formatMoney(bd.multiCost)} ج.م</strong>
          </div>
        ` : ""}
        ${bd.gameCount > 0 ? `<div class="summary-line"><span>ألعاب (${bd.gameCount} جيم)</span><strong>${formatMoney(bd.gameCost)} ج.م</strong></div>` : ""}
        <div class="summary-line" style="border-top:1px dashed var(--border-subtle);padding-top:6px;margin-top:4px;">
          <span>إجمالي اللعب</span>
          <strong style="color:#60a5fa;">${formatMoney(roundMoney(bd.timeCost + bd.gameCost))} ج.م</strong>
        </div>


      </div>

      <div class="invoice-summary-box">
        <div style="font-weight:800;color:#c4b5fd;margin-bottom:6px;">البوفيه</div>
        ${buffetDetailHtml}
      </div>

      <div class="invoice-summary-box">
        <div class="summary-line"><span>اللعب</span><strong>${formatMoney(roundMoney(bd.timeCost + bd.gameCost))} ج.م</strong></div>
        <div class="summary-line"><span>البوفيه</span><strong>${formatMoney(bd.buffetCost)} ج.م</strong></div>
        ${bd.discount > 0 ? `<div class="summary-line" style="color:#fca5a5;"><span>الخصم</span><strong>- ${formatMoney(bd.discount)} ج.م</strong></div>` : ""}
        ${s.isPrepaid ? `<div class="summary-line" style="color:#86efac;"><span>مدفوع مقدماً</span><strong>- ${formatMoney(bd.prepaidAmount)} ج.م</strong></div>` : ""}
        <div class="summary-line total"><span>المطلوب تحصيله</span><span>${formatMoney(bd.remainingDue)} ج.م</strong></div>
        <div class="summary-line">
          <span>طريقة الدفع</span>
          <strong>${state.selectedPaymentMethod === "instapay" ? "إنستاباي" : "كاش"}</strong>
        </div>
      </div>

      ${
        invCfg.customEnabled && invCfg.invoiceFooterNote
          ? `<div style="text-align:center;font-size:0.82rem;color:var(--text-muted);margin-bottom:10px;">${invCfg.invoiceFooterNote}</div>`
          : ""
      }

      <button type="button" class="btn btn-primary" style="width:100%;" onclick="window.closeCurrentInvoiceModal()">إغلاق</button>
    `;

    document.getElementById("currentInvoiceModal").classList.remove("hidden");
  }

  function closeCurrentInvoiceModal() {
    document.getElementById("currentInvoiceModal").classList.add("hidden");
  }

  function renderBuffetCatalogGrid(unitId) {
    const grid = document.getElementById("addBuffetCatalogGrid");
    if (!grid) return;

    if (activeBuffetPickUnitId === unitId && activeBuffetPickProdId) {
      const prod = state.buffetCatalog.find((p) => p.id === activeBuffetPickProdId);
      if (prod && Number(prod.stock) > 0) {
        const maxQty = Math.max(1, Number(prod.stock) || 1);
        activeBuffetPickQty = Math.min(maxQty, Math.max(1, Number(activeBuffetPickQty) || 1));
        const lineTotal = roundMoney(roundMoney(prod.price) * activeBuffetPickQty);

                grid.style.cssText = "display:flex !important;justify-content:center !important;align-items:center !important;width:100% !important;";
        grid.innerHTML = `
          <div class="buffet-box" style="width:215px !important;max-width:215px !important;margin:10px auto !important;padding:12px !important;text-align:center !important;border-radius:16px !important;box-sizing:border-box !important;">
            <div style="font-size:0.95rem;font-weight:800;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${prod.name}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:8px;">${formatMoney(prod.price)} ج.م × الكمية</div>

            <div style="display:flex;align-items:center;justify-content:center;gap:6px;margin-bottom:8px;">
              <button type="button" class="btn" id="pickQtyPlusBtn" style="width:32px;height:32px;padding:0;font-size:1.1rem;font-weight:800;display:flex;align-items:center;justify-content:center;">+</button>
              <div style="min-width:50px;padding:4px 8px;border-radius:8px;background:var(--bg-input);border:1px solid var(--border-strong);font-size:0.95rem;font-weight:800;">
                ${activeBuffetPickQty}
              </div>
              <button type="button" class="btn" id="pickQtyMinusBtn" style="width:32px;height:32px;padding:0;font-size:1.1rem;font-weight:800;display:flex;align-items:center;justify-content:center;">-</button>
            </div>

            <div style="font-size:0.85rem;font-weight:800;color:#60a5fa;margin-bottom:10px;">
              الإجمالي: ${formatMoney(lineTotal)} ج.م
            </div>

            <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:6px;">
              <button type="button" class="btn btn-primary" id="confirmPickBuffetQtyBtn" style="padding:7px 4px;font-size:0.8rem;white-space:nowrap;">✅ إضافة ${activeBuffetPickQty}</button>
              <button type="button" class="btn" id="cancelPickBuffetQtyBtn" style="padding:7px 4px;font-size:0.8rem;">إلغاء</button>
            </div>
          </div>
        `;


        document.getElementById("pickQtyPlusBtn").onclick = () => {
          if (activeBuffetPickQty < maxQty) {
            activeBuffetPickQty += 1;
            renderBuffetCatalogGrid(unitId);
          } else {
            showToast(`الحد الأقصى المتاح في المخزون هو ${maxQty}`);
          }
        };

        document.getElementById("pickQtyMinusBtn").onclick = () => {
          if (activeBuffetPickQty > 1) {
            activeBuffetPickQty -= 1;
            renderBuffetCatalogGrid(unitId);
          }
        };

                        document.getElementById("confirmPickBuffetQtyBtn").onclick = () => {
          const ok = addBuffetItemToSession(unitId, prod.id, activeBuffetPickQty);
          if (ok) {
            activeBuffetPickProdId = null;
            activeBuffetPickQty = 1;
            closeAddBuffetModal();
            const _abModal = document.getElementById("addBuffetModal");
            if (_abModal) _abModal.classList.add("hidden");
            openSessionModal(unitId);
          }
        };




        document.getElementById("cancelPickBuffetQtyBtn").onclick = () => {
          activeBuffetPickProdId = null;
          activeBuffetPickQty = 1;
          renderBuffetCatalogGrid(unitId);
        };
        return;
      }
      activeBuffetPickProdId = null;
    }

    grid.style.display = "";
    const unit = state.units.find((u) => u.id === unitId);
    const sessionItems = (unit && unit.session && Array.isArray(unit.session.buffetItems)) ? unit.session.buffetItems : [];

    const filtered = state.buffetCatalog.filter((item) => {
      const matchCat = state.buffetCategoryFilter === "الكل" || item.category === state.buffetCategoryFilter;
      const q = (state.buffetSearchQuery || "").trim().toLowerCase();
      const matchQ = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:16px 0;">لا توجد منتجات مطابقة</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const isOut = Number(item.stock) <= 0;
        const inSession = sessionItems.find((i) => i.id === item.id);
        const addedQty = inSession ? Number(inSession.qty || 0) : 0;
        return `
          <div class="catalog-card ${isOut ? "sold-out" : ""}" data-pick-prod-id="${item.id}" role="button" tabindex="0">
            <div style="font-weight:800;">${item.name}</div>
            <div style="color:#c4b5fd;font-weight:700;margin-top:4px;">${formatMoney(item.price)} ج.م</div>
            ${
              isOut
                ? `<span class="sold-out-badge">نفذ</span>`
                                : (() => { const metaParts = []; if (isOwner()) metaParts.push(`متاح: ${item.stock}`); if (addedQty > 0) metaParts.push(`مضاف: ${addedQty}`); return metaParts.length > 0 ? `<div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${metaParts.join(" • ")}</div>` : ""; })()

            }
          </div>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-pick-prod-id]").forEach((card) => {
      card.onclick = () => {
        const prodId = card.dataset.pickProdId;
        if (!prodId) return;
        pickBuffetProduct(unitId, prodId);
      };
    });
  }

  function openAddBuffetModal(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_add_buffet")) {
      showToast("غير مسموح للكاشير بإضافة بوفيه");
      return;
    }

    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) {
      showToast("لا توجد جلسة نشطة لإضافة بوفيه إليها");
      return;
    }

    activeBuffetPickUnitId = unitId;
    activeBuffetPickProdId = null;
    activeBuffetPickQty = 1;

    const cats = ["الكل", "مشروبات", "وجبات", "أخرى"];
    const counts = {
      الكل: state.buffetCatalog.length,
      مشروبات: state.buffetCatalog.filter((i) => i.category === "مشروبات").length,
      وجبات: state.buffetCatalog.filter((i) => i.category === "وجبات").length,
      أخرى: state.buffetCatalog.filter((i) => i.category === "أخرى").length
    };

    const box = document.getElementById("addBuffetBox");
    box.innerHTML = `
      <div class="modal-header">
        <div>
          <h3>أضف بوفيه — ${unit.name}</h3>
          <div style="font-size:0.78rem;color:var(--text-muted);">اضغط على الصنف لتحديد الكمية وإضافته إلى الفاتورة</div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeAddBuffetModal()">✕</button>
      </div>

      <div class="filter-row" id="addBuffetFilterRow">
        ${cats
          .map((c) => {
            const label = c === "الكل" ? "الكل" : `${c} (${counts[c] || 0})`;
            return `<button type="button" class="filter-chip ${state.buffetCategoryFilter === c ? "active" : ""}" data-bcat="${c}">${label}</button>`;
          })
          .join("")}
      </div>

      <input id="buffetSearchInput" class="input" placeholder="ابحث عن منتج..." value="${state.buffetSearchQuery || ""}" />

      <div class="catalog-grid" id="addBuffetCatalogGrid"></div>

    
    `;

    box.querySelectorAll("[data-bcat]").forEach((btn) => {
      btn.onclick = () => {
        activeBuffetPickProdId = null;
        activeBuffetPickQty = 1;
        state.buffetCategoryFilter = btn.dataset.bcat || "الكل";
        box.querySelectorAll("[data-bcat]").forEach((b) => {
          b.classList.toggle("active", b.dataset.bcat === state.buffetCategoryFilter);
        });
        renderBuffetCatalogGrid(unitId);
      };
    });

    const searchInput = document.getElementById("buffetSearchInput");
    searchInput.oninput = (e) => {
      activeBuffetPickProdId = null;
      activeBuffetPickQty = 1;
      state.buffetSearchQuery = e.target.value;
      renderBuffetCatalogGrid(unitId);
    };

    renderBuffetCatalogGrid(unitId);
    document.getElementById("addBuffetModal").classList.remove("hidden");
  }

  function closeAddBuffetModal() {
    activeBuffetPickUnitId = null;
    activeBuffetPickProdId = null;
    activeBuffetPickQty = 1;
    document.getElementById("addBuffetModal").classList.add("hidden");
  }

  function setBuffetFilter(unitId, cat) {
    state.buffetCategoryFilter = cat;
    renderBuffetCatalogGrid(unitId);
  }

  function pickBuffetProduct(unitId, prodId) {
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod || Number(prod.stock) <= 0) {
      showToast(`الصنف "${prod ? prod.name : ""}" نفذ ولا يمكن طلبه`);
      return;
    }
    activeBuffetPickUnitId = unitId;
    activeBuffetPickProdId = prodId;
    activeBuffetPickQty = 1;
    renderBuffetCatalogGrid(unitId);
  }

  function openQrModal(unitId = null) {
    if (!state.settings.qr.enabled) {
      showToast("الطلب بالكود (QR) متوقف من الإعدادات");
      return;
    }

    const availableProducts = state.buffetCatalog.filter((p) => Number(p.stock) > 0);
    const box = document.getElementById("qrModalBox");

    if (unitId) {
      const unit = state.units.find((u) => u.id === unitId);
      box.innerHTML = `
        <div class="modal-header">
          <div>
            <h3>الطلب بالكود (QR) — ${unit ? unit.name : ""}</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">يمسح العميل الكود ويطلب من مكانه، ثم يوافق الموظف على الطلب</div>
          </div>
          <button type="button" class="icon-btn" onclick="window.closeQrModal()">✕</button>
        </div>

        <label style="display:block;font-weight:700;margin-bottom:6px;">اختر صنفاً ليطلبه العميل:</label>
        <select id="qrProdSelect" class="select" style="margin-bottom:10px;">
          ${availableProducts.map((p) => `<option value="${p.id}">${p.name} — ${formatMoney(p.price)} ج.م (متاح ${p.stock})</option>`).join("")}
        </select>

        <label style="display:block;font-weight:700;margin-bottom:6px;">الكمية</label>
        <input id="qrQtyInput" type="number" min="1" max="20" class="input" value="1" style="margin-bottom:12px;" />

        <button type="button" class="btn btn-primary" style="width:100%;" id="submitCustomerQrBtn">إرسال طلب العميل عبر QR</button>
      `;

      document.getElementById("submitCustomerQrBtn").onclick = () => {
        const prodId = document.getElementById("qrProdSelect").value;
        const qty = Math.max(1, Number(document.getElementById("qrQtyInput").value || 1));
        const prod = state.buffetCatalog.find((p) => p.id === prodId);
        if (!prod || Number(prod.stock) < qty) {
          showToast("الكمية المطلوبة غير متوفرة أو الصنف نفذ");
          return;
        }
        state.qrOrders.unshift({
          id: "QR-" + Date.now().toString().slice(-5),
          unitId: unit.id,
          unitName: unit.name,
          prodId: prod.id,
          prodName: prod.name,
          price: roundMoney(prod.price),
          qty,
          status: "pending"
        });
        saveState();
        closeQrModal();
        renderAll();
        showToast("تم إرسال طلب QR بانتظار موافقة الموظف");
      };
    } else {
      const pending = state.qrOrders.filter((o) => o.status === "pending");
      box.innerHTML = `
        <div class="modal-header">
          <h3>طلبات الكود (QR) الواردة</h3>
          <button type="button" class="icon-btn" onclick="window.closeQrModal()">✕</button>
        </div>
        ${
          pending.length === 0
            ? `<p style="color:var(--text-muted);">لا توجد طلبات QR معلقة حالياً</p>`
            : pending
                .map(
                  (o) => `
                  <div class="buffet-item-row">
                    <div>
                      <strong>${o.unitName}</strong>: ${o.prodName} × ${o.qty} (${formatMoney(roundMoney(roundMoney(o.price) * Number(o.qty || 0)))} ج.م)
                    </div>
                    <div style="display:flex;gap:6px;">
                      <button type="button" class="btn btn-success" onclick="window.approveQrOrder('${o.id}')">موافقة</button>
                      <button type="button" class="btn btn-danger" onclick="window.rejectQrOrder('${o.id}')">رفض</button>
                    </div>
                  </div>
                `
                )
                .join("")
        }
      `;
    }

    document.getElementById("qrModal").classList.remove("hidden");
  }

  function closeQrModal() {
    document.getElementById("qrModal").classList.add("hidden");
  }

  function approveQrOrder(orderId) {
    if (!canOperateActiveShift()) return;
    const order = state.qrOrders.find((o) => o.id === orderId);
    if (!order || order.status !== "pending") return;

    const unit = state.units.find((u) => u.id === order.unitId);
    const prod = state.buffetCatalog.find((p) => p.id === order.prodId);
    if (!prod || Number(prod.stock) < order.qty) {
      showToast("المخزون غير كافٍ أو الصنف نفذ");
      return;
    }

    if (unit && !unit.session) {
      startSession(unit.id, { mode: "single", timeType: "open" });
    }

    addBuffetItemToSession(order.unitId, order.prodId, order.qty);

    order.status = "approved";
    addAuditLog("موافقة طلب QR", `${order.unitName} — ${order.prodName} × ${order.qty}`, true);
    saveState();
    renderAll();
    openQrModal();
  }

  function rejectQrOrder(orderId) {
    const order = state.qrOrders.find((o) => o.id === orderId);
    if (!order) return;
    order.status = "rejected";
    addAuditLog("رفض طلب QR", `${order.unitName} — ${order.prodName}`, true);
    saveState();
    renderAll();
    openQrModal();
  }

  function openLoginModal(forceLock = false, branchSwitchOnly = false) {
  	const loginModalEl = document.getElementById("loginModal");
    if (forceLock && loginModalEl && !loginModalEl.classList.contains("hidden") && document.getElementById("loginCustomNameInput")) {
      return;
    }
    const allowedBranches = getAvailableBranchesForCurrentMode();
    if (!allowedBranches.some((b) => b.id === state.activeBranchId)) {
      state.activeBranchId = allowedBranches[0].id;
    }

    const emps = state.employees || [];
    const box = document.getElementById("loginModalBox");
    box.innerHTML = `
      <div class="modal-header">
        <div style="flex:1;text-align:center;">
          
        </div>
        ${forceLock ? "" : `<button type="button" class="icon-btn" onclick="window.closeLoginModal()">✕</button>`}
      </div>

            <div style="text-align:center;padding:6px 4px 2px;">
        <div style="width:58px;height:58px;margin:0 auto 12px;border-radius:16px;background:rgba(255,255,255,0.06);display:flex;align-items:center;justify-content:center;font-size:1.6rem;">🎮</div>
        <h2 style="margin:0 0 4px;font-size:1.45rem;font-weight:800;letter-spacing:0.5px;">C.Nopel</h2>
                <p style="margin:0 0 18px;font-size:0.85rem;color:var(--text-muted);">تسجيل الدخول</p>


        <div style="text-align:right;">
          <label style="display:block;font-weight:700;font-size:0.88rem;margin-bottom:6px;">اسم الدخول أو البريد</label>
          <input id="loginCustomNameInput" list="savedLoginNamesList" type="text" class="input" value="" autocomplete="off" style="width:100%;margin-bottom:14px;border-radius:12px;" />
          <datalist id="savedLoginNamesList">
            ${(JSON.parse(localStorage.getItem(SHOP_STORAGE_PREFIX + "SAVED_LOGIN_NAMES") || "[]")).map((n) => `<option value="${n}"></option>`).join("")}
          </datalist>

          <label style="display:block;font-weight:700;font-size:0.88rem;margin-bottom:6px;">كلمة المرور</label>
          <div style="position:relative;margin-bottom:18px;">
            <input id="loginPinInput" type="password" class="input" autocomplete="off" style="width:100%;border-radius:12px;padding-left:40px;" />
            <button type="button" id="toggleLoginPassBtn" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1rem;">👁</button>
          </div>
        </div>
        ${branchSwitchOnly ? `
          <div style="text-align:right;margin-bottom:14px;">
            <label style="display:block;font-weight:700;font-size:0.88rem;margin-bottom:6px;">اختر الفرع</label>
            <select id="loginBranchSelect" class="select" style="width:100%;border-radius:12px;">
              ${(Array.isArray(state.branches) && state.branches.length > 0
                ? state.branches
                : [
                    { id: "br-1", name: "الفرع الأول" },
                    { id: "br-2", name: "الفرع الثاني" }
                  ]
              ).map((b) => `<option value="${b.id}" ${b.id === state.activeBranchId ? "selected" : ""}>${b.name}</option>`).join("")}
            </select>
          </div>
        ` : ""}

        <button type="button" id="submitLoginBtn" class="btn btn-primary" style="width:100%;border-radius:14px;padding:13px;font-size:1rem;font-weight:800;">
          تسجيل الدخول
        </button>
        <p style="margin:12px 0 0;font-size:0.85rem;color:var(--text-muted);">كابتن نوبل</p>
      </div>
    `;

    document.getElementById("toggleLoginPassBtn").onclick = () => {
      const inp = document.getElementById("loginPinInput");
      inp.type = inp.type === "password" ? "text" : "password";
    };

            document.getElementById("submitLoginBtn").onclick = async () => {
      const branchEl = document.getElementById("loginBranchSelect");
      const selectedBranch = branchEl ? branchEl.value : state.activeBranchId;

            if (branchSwitchOnly) {
        if (pendingPushTimer) {
          clearTimeout(pendingPushTimer);
          pendingPushTimer = null;
        }
        persistStateLocally(state);
        const nextBranch = selectedBranch || "br-1";
        state.activeBranchId = nextBranch;
        try {
          const prevLock = JSON.parse(localStorage.getItem(SHOP_STORAGE_PREFIX + "CASHIER_LOCK") || "null");
          if (prevLock) {
            prevLock.branchId = nextBranch;
            localStorage.setItem(SHOP_STORAGE_PREFIX + "CASHIER_LOCK", JSON.stringify(prevLock));
          }
        } catch {}
        saveLocalAuth();

        const cachedBranch =
          readStorageJson(getBranchStorageKey(nextBranch)) ||
          readStorageJson(getBranchStorageKey(nextBranch) + BACKUP_SUFFIX);

        if (cachedBranch) {
          state = mergeLoadedState({
            ...cachedBranch,
            isLoggedIn: state.isLoggedIn,
            currentRole: state.currentRole,
            currentEmployeeId: state.currentEmployeeId,
            currentEmployeeName: state.currentEmployeeName,
            activeBranchId: nextBranch,
            activeMainTab: state.activeMainTab,
            activeUnitFilter: state.activeUnitFilter,
            activeSettingsTab: state.activeSettingsTab
          });
        } else {
          state.pendingCloudPush = false;
        }

        lastCloudHash = "";
        closeLoginModal();
        if (navigator.onLine) {
          await pullFromFirebase(true);
        } else {
          await hydrateFromIndexedDB();
        }
        renderAll();
        showToast("تم التبديل إلى الفرع بنجاح");
        return;
      }
        


      const enteredName = (document.getElementById("loginCustomNameInput")?.value || "").trim();
      const enteredPin = (document.getElementById("loginPinInput")?.value || "").trim();

      const toEnDigits = (s) =>
        String(s || "")
          .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
          .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

      const norm = (s) =>
        toEnDigits(s)
          .trim()
          .replace(/[أإآ]/g, "ا")
          .replace(/ى/g, "ي")
          .replace(/ة/g, "ه")
          .replace(/\s+/g, " ")
          .toLowerCase();

      const q = norm(enteredName);
      const cleanPin = toEnDigits(enteredPin).trim();

      if (!q || !cleanPin) {
        showToast("اكتب الاسم وكلمة المرور!");
        return;
      }

      const branchIds = Array.from(
        new Set([
          "br-1",
          "br-2",
          "br-3",
          "br-4",
          ...(Array.isArray(state.branches) ? state.branches.map((b) => b.id) : [])
        ])
      ).filter(Boolean);

      const remoteEmps = [];
      await Promise.all(
        branchIds.map(async (bId) => {
          try {
                        const res = await fetch(`${DB_ROOT}/cnopel_sync_${ACTIVE_SHOP_ID ? ACTIVE_SHOP_ID + "_" : ""}${bId}.json?t=${Date.now()}`);

            if (!res.ok) return;
            const data = await res.json();
            if (data && Array.isArray(data.employees)) {
              data.employees.forEach((e) => {
                if (e && typeof e === "object") {
                  remoteEmps.push({ ...e, _nodeBranch: bId });
                }
              });
            }
          } catch (_) {}
        })
      );

      let pool =
        remoteEmps.length > 0
          ? remoteEmps
          : (state.employees || []).map((e) => ({
              ...e,
              _nodeBranch: state.activeBranchId || "br-1"
            }));
      let needsInitialSave = false;
      if (ACTIVE_SHOP_ID && remoteEmps.length === 0) {
        try {
          const hasSavedLocal = Boolean(localStorage.getItem(STORAGE_KEY));
          const curName = state.employees?.[0]?.name || "";
          if (!hasSavedLocal || (!state.pendingCloudPush && (curName === "Ozil PS — Owner (أنت)" || curName === ACTIVE_SHOP_ID))) {
            const regRes = await fetch(`${BASE_DB_ROOT}/saas_registry/tenants/${ACTIVE_SHOP_ID}.json?t=${Date.now()}`);
            if (regRes.ok) {
              const tData = await regRes.json();
              if (tData) {
                const defUser = (tData.defaultUser || tData.arabicName || ACTIVE_SHOP_ID).trim();
                const defPass = String(tData.defaultPass || "1234").trim();
                const defShop = (tData.nameLang === "ar" && tData.arabicName) ? tData.arabicName : (tData.slug || ACTIVE_SHOP_ID);
                state.profile.ownerName = defUser;
                state.profile.email = "";
                state.profile.businessName = defShop;
                if (state.branches && state.branches[0]) state.branches[0].name = defShop;
                state.settings.invoice.shopName = defShop;
                state.settings.venue.venueName = defShop;
                const ownerObj = { id: "emp-owner", name: defUser, role: "owner", pin: defPass, permissions: { ...DEFAULT_PERMISSIONS }, _nodeBranch: "br-1" };
                state.employees = [ownerObj];
                pool = [ownerObj];
                needsInitialSave = true;
              }
            }
          }
        } catch (_) {}
      }



      const matchEmployee = (e) => {
        if (toEnDigits(e.pin).trim() !== cleanPin) return false;
        const n = norm(e.name);
        const em = norm(e.email || "");
        const un = norm(e.username || "");
        const isOwnerAlias =
          e.role === "owner" &&
          (q === "owner" || q === "مالك" || q === "المالك" || q === "admin");
        return (
          isOwnerAlias ||
          n === q ||
          (em && em === q) ||
          (un && un === q)
        );
      };

      const emp =
        pool.find(matchEmployee) ||
        pool.find((e) => {
          if (toEnDigits(e.pin).trim() !== cleanPin) return false;
          const n = norm(e.name);
          return q.length >= 2 && n && (n.includes(q) || q.includes(n));
        });

      if (!emp) {
        showToast("الموظف غير مسجل أو كلمة المرور غير صحيحة!");
        return;
      }

      const finalRole = emp.role === "owner" ? "owner" : "cashier";
      const finalName = emp.name || enteredName;
      const finalId = emp.id;
            const targetBranchId =
        emp._nodeBranch ||
        (emp.branchId && emp.branchId !== "all" ? emp.branchId : "") ||
        state.activeBranchId ||
        "br-1";


      if (pendingPushTimer) {
        clearTimeout(pendingPushTimer);
        pendingPushTimer = null;
      }
      state.pendingCloudPush = false;
      state.currentEmployeeId = finalId;
      state.currentRole = finalRole;
      state.currentEmployeeName = finalName;
      state.activeBranchId = targetBranchId;
      state.isLoggedIn = true;

      localStorage.setItem(SHOP_STORAGE_PREFIX + 

        "CASHIER_LOCK",
        JSON.stringify({
          id: finalId,
          role: finalRole,
          name: finalName,
          branchId: targetBranchId
        })
      );

      const savedNames = JSON.parse(localStorage.getItem(SHOP_STORAGE_PREFIX + "SAVED_LOGIN_NAMES") || "[]");
      if (!savedNames.includes(finalName)) {
        savedNames.push(finalName);
        localStorage.setItem(SHOP_STORAGE_PREFIX + "SAVED_LOGIN_NAMES", JSON.stringify(savedNames));
      }

      if (!isOwner() && state.activeMainTab === "settings") {
        state.activeMainTab = "home";
      }

      saveLocalAuth();
      if (needsInitialSave) {
        saveState();
      }
      lastCloudHash = "";
      closeLoginModal();
      await pullFromFirebase(true);
      renderAll();
      showToast(`تم تسجيل الدخول — ${targetBranchId}`);
    };


    document.getElementById("loginModal").classList.remove("hidden");
  }

  function closeLoginModal() {
    if (!state.isLoggedIn) return;
    document.getElementById("loginModal").classList.add("hidden");
  }

  function logoutSystem() {
    state.isLoggedIn = false;
    localStorage.removeItem(SHOP_STORAGE_PREFIX +"CASHIER_LOCK");

    saveLocalAuth();
    closeDrawer();
    openLoginModal(true, false);
    showToast("تم تسجيل الخروج");
  }

  function renderHomeView(container) {
    if (isClientSubscriptionExpired()) {
      const expStr = new Date(state.subscription.expiresAt).toLocaleDateString("ar-EG");
      container.innerHTML = `
        <div class="panel" style="border-color:rgba(239,68,68,0.6);">
          <h3 style="color:#fca5a5;">انتهت فترة الاشتراك الشهري</h3>
          <p class="setting-desc" style="margin-top:6px;">
            انتهت صلاحية الاشتراك بتاريخ <strong>${expStr}</strong>. يرجى تجديد الاشتراك لإعادة فتح التشغيل.
          </p>
          ${
            isOwner()
              ? `<button type="button" class="btn btn-success" style="margin-top:12px;" onclick="window.renewClientSubscription()">تجديد الاشتراك الآن</button>`
              : ""
          }
        </div>
      `;
      return;
    }

    if (!hasPerm("page_home")) {
      container.innerHTML = `<div class="panel"><h3>الصفحة مقفولة</h3><p class="setting-desc">ليس لديك صلاحية الوصول للرئيسية.</p></div>`;
      return;
    }

    const categories = ["الكل", "بلايستيشن", "بينج بونج", "بلياردو", "غرف", "كافيه"];
    const filteredUnits = state.units.filter(
      (u) => state.activeUnitFilter === "الكل" || u.category === state.activeUnitFilter
    );
    const busyCount = state.units.filter((u) => Boolean(u.session)).length;
    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftEnabled);

    const cardsHtml = filteredUnits
      .map((u) => {
        const isBusy = Boolean(u.session);
        const bd = computeSessionBreakdown(u);
        const badgeText = getUnitDisplayBadge(u);

        return `
          <div class="unit-card ${isBusy ? "busy" : ""} ${bd.isExpired ? "expired-alert" : ""} ${u.maintenance ? "maintenance-card" : ""}">
            <div class="unit-top">
              <span class="unit-cat-pill">${badgeText}</span>
              <div style="display:flex;align-items:center;gap:5px;">
                ${isBusy && bd.isFixed ? `<span class="hourglass-badge live-card-hourglass" data-unit-id="${u.id}" title="الوقت المتبقي">⏳ ${bd.remainingMinutesCeil} د</span>` : ""}
                <span class="status-dot-indicator ${isBusy ? "busy" : ""}"></span>
              </div>
            </div>

            <div class="unit-name">${u.name}</div>

            ${isBusy && u.session.isPrepaid ? `<div><span class="prepaid-badge">✅ مدفوع مقدماً</span></div>` : ""}

            ${
              isBusy
                ? `
                  <div class="unit-live-box">
                    <div style="display:flex;justify-content:center;align-items:center;font-weight:800;">
                      <span class="live-card-clock" data-unit-id="${u.id}" style="font-size:1.05rem;font-variant-numeric:tabular-nums;">${formatClock(bd.displayElapsedSec)}</span>
                    </div>
                  </div>
                `
                : ""
            }

            <div class="unit-actions">
              ${
                u.maintenance
                  ? `<button type="button" class="btn btn-warn btn-disabled" style="flex:1;">🔧 صيانة</button>`
                  : isBusy
                    ? `<button type="button" class="start-gradient-btn" onclick="window.openSessionModal('${u.id}')">الفاتورة ◀</button>`
                    : `<button type="button" class="start-gradient-btn ${hasPerm("can_start_session") ? "" : "btn-disabled"}" onclick="window.openStartSessionModal('${u.id}')">ابدأ الحجز ▶</button>`
              }
            </div>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      ${reqShift && !state.activeShift ? `
        <div class="alert-banner" style="background:rgba(239,68,68,0.18);border-color:rgba(239,68,68,0.5);">
          <span>⛔ نظام الشيفتات مفعّل — افتح شيفت أولاً لبدء العمل</span>
          <button type="button" class="btn btn-primary" onclick="window.navigateMainTab('shifts')">فتح الشيفت</button>
        </div>
      ` : ""}

      <div class="filter-row" id="homeFilterRow">
        ${categories
          .map((cat) => {
            const count =
              cat === "الكل"
                ? state.units.length
                : state.units.filter((u) => u.category === cat).length;
            return `<button type="button" class="filter-chip ${state.activeUnitFilter === cat ? "active" : ""}"
              onclick="window.setUnitFilter('${cat}')">${cat} (${count})</button>`;
          })
          .join("")}
      </div>

      <div class="status-strip-center">
        <div class="status-pill-muted">
          ${busyCount > 0 ? `🟢 يوجد ${busyCount} حجوزات نشطة حالياً` : "• لا يوجد حجوزات"}
        </div>
      </div>

      <div class="section-header-line">
        <span>${state.activeUnitFilter} (${filteredUnits.length})</span>
      </div>

      <div class="units-grid">${cardsHtml}</div>
    `;
      try {
    if (state && state.appearance) {
            const cs = getComputedStyle(document.documentElement);
      localStorage.setItem("CNOPEL_ACTIVE_THEME_NOW", JSON.stringify({
        p: cs.getPropertyValue("--primary").trim(),
        ph: cs.getPropertyValue("--primary-hover").trim(),
        bm: cs.getPropertyValue("--bg-main").trim(),
        bs: cs.getPropertyValue("--bg-surface").trim(),
        bc: cs.getPropertyValue("--bg-card").trim(),
        bi: cs.getPropertyValue("--bg-input").trim()
      }));

    }
    if (state.activeUnitFilter === "الكل") {
      const grid = container.querySelector(".units-grid");
      if (grid) {
        const cards = Array.from(grid.querySelectorAll(".unit-card"));
        const isRoom = (t) => /غرف/i.test(t);
        const isTable = (t) => /ترابيز|بينج|بنج|بلياردو/i.test(t);
        const isCafe = (t) => /كافيه|طاول/i.test(t);
        const groups = [
          { title: "🎮 الأجهزة", items: [] },
          { title: "🛋️ الغرف", items: [] },
          { title: "🏓 الترابيزات", items: [] },
          { title: "☕ كافيه", items: [] }
        ];
        cards.forEach((c) => {
          const b = c.querySelector(".unit-cat-pill")?.textContent || "";
          if (isRoom(b)) groups[1].items.push(c);
          else if (isTable(b)) groups[2].items.push(c);
          else if (isCafe(b)) groups[3].items.push(c);
          else groups[0].items.push(c);
        });
        const active = groups.filter((g) => g.items.length > 0);
        if (active.length > 1) {
          const wrap = document.createElement("div");
          active.forEach((g) => {
            const div = document.createElement("div");
            div.className = "home-group-divider";
            div.innerHTML = `<span>${g.title}</span><span class="home-group-count">${g.items.length}</span>`;
            wrap.appendChild(div);
            const sub = document.createElement("div");
            sub.className = "units-grid";
            g.items.forEach((c) => sub.appendChild(c));
            wrap.appendChild(sub);
          });
          grid.replaceWith(wrap);
        }
      }
    }
  } catch (e) {}

  }

  function renderManageUnitsView(container, manageType) {
    const typeMap = {
      manage_devices: { title: "الأجهزة", permPage: "page_devices", permEdit: "can_manage_devices", cats: ["بلايستيشن"], defaultCat: "بلايستيشن", addLabel: "+ جهاز جديد" },
      manage_tables: { title: "الترابيزات", permPage: "page_tables", permEdit: "can_manage_devices", cats: ["بينج بونج", "بلياردو"], defaultCat: "بينج بونج", addLabel: "+ ترابيزة جديدة" },
      manage_rooms: { title: "الغرف", permPage: "page_rooms", permEdit: "can_manage_rooms", cats: ["غرف"], defaultCat: "غرف", addLabel: "+ غرفة جديدة" },
      manage_cafe: { title: "طاولات الكافيه", permPage: "page_cafe", permEdit: "can_manage_devices", cats: ["كافيه"], defaultCat: "كافيه", addLabel: "+ طاولة جديدة" }
    };
    const cfg = typeMap[manageType] || typeMap.manage_devices;

    if (!hasPerm(cfg.permPage)) {
      container.innerHTML = `<div class="panel"><h3>الصفحة مقفولة</h3><p class="setting-desc">ليس لديك صلاحية الوصول إلى ${cfg.title}.</p></div>`;
      return;
    }

    const canEdit = hasPerm(cfg.permEdit);
    const list = state.units.filter((u) => cfg.cats.includes(u.category));

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div>
          <strong style="font-size:1.1rem;">${cfg.title}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${list.length} مسجل</div>
        </div>
        ${canEdit ? `<button type="button" class="btn btn-primary" onclick="window.openUnitEditorModal(null, '${cfg.defaultCat}')">${cfg.addLabel}</button>` : ""}
      </div>

      <div class="units-grid">
        ${list.map((u) => {
          const isBusy = Boolean(u.session);
          const badgeText = getUnitDisplayBadge(u);
          return `
            <div class="manage-unit-card">
              <div class="unit-top">
                <span class="unit-cat-pill">${badgeText}</span>
                <span style="font-size:0.75rem;font-weight:800;color:${u.maintenance ? "#fbbf24" : (isBusy ? "#4ade80" : "#94a3b8")};">
                  ${u.maintenance ? "🔧 صيانة" : (isBusy ? "🟢 مشغول" : "متاح")}
                </span>
              </div>
              <div class="unit-name">${u.name}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);">
                👥 <strong style="color:#60a5fa;">${formatMoney(u.singleRate)} ج.م/س</strong> •
                👥👥 <strong style="color:#60a5fa;">${formatMoney(u.multiRate)} ج.م/س</strong>
              </div>
              ${canEdit ? `
                <div class="manage-actions-bar">
                  <button type="button" class="mini-btn" onclick="window.openUnitEditorModal('${u.id}', '${u.category}')">✏️ تعديل</button>
                  <button type="button" class="mini-btn" onclick="window.toggleUnitMaintenance('${u.id}')" title="صيانة">🔧</button>
                  <button type="button" class="mini-btn" style="color:#fca5a5;" onclick="window.deleteUnitItem('${u.id}')" title="مسح">🗑️</button>
                </div>
              ` : ""}
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function openUnitEditorModal(unitId, defaultCategory) {
    const existing = unitId ? state.units.find((u) => u.id === unitId) : null;
    const allCats = ["بلايستيشن", "بينج بونج", "بلياردو", "غرف", "كافيه"];
    const selectedCat = existing ? existing.category : defaultCategory;
    const selectedPsModel = existing ? normalizePsModel(existing.psModel, existing.category) || "PS 4" : "PS 4";

    openSubModal(`
      <div class="modal-header">
        <h3>${existing ? `تعديل — ${existing.name}` : "إضافة عنصر جديد"}</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">الاسم</label>
          <input id="editUnitName" class="input" placeholder="مثال: جهاز 4 أو غرفة VIP 2" value="${existing ? existing.name : ""}" />
        </div>
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">القسم</label>
          <select id="editUnitCat" class="select">
            ${allCats.map(c => `<option value="${c}" ${selectedCat === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
        </div>
        <div id="editUnitPsModelRow" class="${selectedCat === "بلايستيشن" ? "" : "hidden"}">
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">موديل PS (اختر 4 أو 5)</label>
          <select id="editUnitPsModel" class="select">
            <option value="PS 4" ${selectedPsModel === "PS 4" ? "selected" : ""}>PS 4</option>
            <option value="PS 5" ${selectedPsModel === "PS 5" ? "selected" : ""}>PS 5</option>
          </select>
        </div>
        <div class="grid-2">
          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.82rem;">سعر الساعة 👥 (0 مسموح)</label>
            <input id="editUnitSingle" type="number" min="0" step="0.5" class="input" value="${existing ? existing.singleRate : 10}" />
          </div>
          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.82rem;">سعر الساعة 👥👥 (0 مسموح)</label>
            <input id="editUnitMulti" type="number" min="0" step="0.5" class="input" value="${existing ? existing.multiRate : 20}" />
          </div>
        </div>
        <button type="button" class="btn btn-primary" id="saveUnitEditorBtn">حفظ التعديلات</button>
      </div>
    `);

    const catSelect = document.getElementById("editUnitCat");
    if (catSelect) {
      catSelect.onchange = () => {
        const psRow = document.getElementById("editUnitPsModelRow");
        if (psRow) psRow.classList.toggle("hidden", catSelect.value !== "بلايستيشن");
      };
    }

    document.getElementById("saveUnitEditorBtn").onclick = () => {
      const name = document.getElementById("editUnitName").value.trim();
      if (!name) {
        showToast("يرجى كتابة الاسم");
        return;
      }
      const category = document.getElementById("editUnitCat").value;
      const psModel = category === "بلايستيشن"
        ? normalizePsModel(document.getElementById("editUnitPsModel")?.value || "PS 4", category)
        : "";
      const singleRate = Math.max(0, roundMoney(document.getElementById("editUnitSingle").value || 0));
      const multiRate = Math.max(0, roundMoney(document.getElementById("editUnitMulti").value || 0));

      if (existing) {
        existing.name = name;
        existing.category = category;
        existing.psModel = psModel;
        existing.singleRate = singleRate;
        existing.multiRate = multiRate;
        addAuditLog("تعديل جهاز/مكان", `${name}${psModel ? ` (${psModel})` : ""} (👥 ${formatMoney(singleRate)} / 👥👥 ${formatMoney(multiRate)})`, true);
      } else {
        state.units.push({
          id: "u-" + Date.now(),
          name,
          category,
          psModel,
          singleRate,
          multiRate,
          gameRate: 0,
          maintenance: false,
          session: null
        });
        addAuditLog("إضافة جهاز/مكان", `${name} (${psModel || category})`, true);
      }

      saveState();
      closeSubModal();
      renderAll();
      showToast("تم الحفظ بنجاح");
    };
  }

  function toggleUnitMaintenance(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit) return;
    if (unit.session) {
      showToast("لا يمكن وضع الجهاز في الصيانة أثناء وجود حجز شغال");
      return;
    }
    unit.maintenance = !unit.maintenance;
    addAuditLog("حالة الصيانة", `${unit.name}: ${unit.maintenance ? "صيانة" : "متاح"}`, true);
    saveState();
    renderAll();
    showToast(unit.maintenance ? `تم وضع ${unit.name} في الصيانة` : `${unit.name} متاح الآن`);
  }

  function deleteUnitItem(unitId) {
    const idx = state.units.findIndex((u) => u.id === unitId);
    if (idx === -1) return;
    const unit = state.units[idx];
    if (unit.session) {
      showToast("لا يمكن مسح جهاز عليه جلسة مفتوحة حالياً");
      return;
    }
    state.units.splice(idx, 1);
    addAuditLog("حذف جهاز/مكان", unit.name, true);
    saveState();
    renderAll();
    showToast(`تم حذف ${unit.name}`);
  }

    function deleteBuffetCatalogItem(prodId) {
    if (!hasPerm("can_manage_stock")) {
      showToast("غير مسموح بحذف منتجات البوفيه");
      return;
    }
    const idx = state.buffetCatalog.findIndex((p) => p.id === prodId);
    if (idx === -1) return;
    const removed = state.buffetCatalog[idx];
    state.buffetCatalog.splice(idx, 1);
    addAuditLog("حذف منتج بوفيه", removed.name, true);
    saveState();
    if (pendingPushTimer) {
      clearTimeout(pendingPushTimer);
      pendingPushTimer = null;
    }
    pushToFirebase();
    renderAll();
    showToast(`تم حذف "${removed.name}"`);
  }


  function renderBuffetView(container) {
    if (!hasPerm("page_buffet")) {
      container.innerHTML = `<div class="panel"><h3>البوفيه مقفول</h3><p class="setting-desc">ليس لديك صلاحية الوصول للبوفيه.</p></div>`;
      return;
    }

    const canStock = hasPerm("can_manage_stock");
    const lowStockItems = state.buffetCatalog.filter((p) => Number(p.stock) <= 5);
    const lowStockBanner =
      lowStockItems.length > 0
        ? `<div class="low-stock-banner">⚠️ مخزون منخفض / نافذ: ${lowStockItems.map((i) => i.name).join(" ، ")}</div>`
        : "";

    const cats = ["الكل", "مشروبات", "وجبات", "أخرى"];
    const filtered = state.buffetCatalog.filter(
      (p) => state.buffetCategoryFilter === "الكل" || p.category === state.buffetCategoryFilter
    );

    container.innerHTML = `
      ${lowStockBanner}

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div>
          <strong style="font-size:1.1rem;">المنتجات</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${state.buffetCatalog.length} منتج مسجل</div>
        </div>
        ${canStock ? `<button type="button" class="btn btn-primary" id="btnAddNewCatalogItem">+ إضافة منتج</button>` : ""}
      </div>

      <div class="filter-row">
        ${cats
          .map(
            (c) => `<button type="button" class="filter-chip ${state.buffetCategoryFilter === c ? "active" : ""}"
              onclick="window.setBuffetViewFilter('${c}')">${c}</button>`
          )
          .join("")}
      </div>

      <div class="buffet-cards-grid">
        ${filtered
          .map((p) => {
            const isOut = Number(p.stock) <= 0;
            return `
              <div class="buffet-prod-card">
                <div class="unit-top">
                  <span class="unit-cat-pill">${p.category}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    ${isOut ? `<span class="sold-out-badge">نفذ</span>` : ""}
                    ${canStock ? `<button type="button" class="mini-btn" style="color:#fca5a5;border-color:rgba(239,68,68,0.45);" onclick="window.deleteBuffetCatalogItem('${p.id}')" title="حذف المنتج">🗑️</button>` : ""}
                  </div>
                </div>
                <div class="unit-name">${p.name}</div>
                <div style="font-size:1.05rem;font-weight:800;color:#fff;">${formatMoney(p.price)} ج.م</div>
                <div style="font-size:0.8rem;color:${isOut ? "#fca5a5" : "#4ade80"};font-weight:700;">
                  ${p.stock} قطعة
                </div>
                ${
                  canStock
                    ? `<div style="margin-top:auto;">
                        <button type="button" class="mini-btn" style="width:100%;" onclick="window.openStockAdjustModal('${p.id}')">📦 تعديل المخزون</button>
                      </div>`
                    : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    const addBtn = document.getElementById("btnAddNewCatalogItem");
    if (addBtn) {
      addBtn.onclick = () => {
        openSubModal(`
          <div class="modal-header">
            <h3>إضافة صنف بوفيه</h3>
            <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <input id="newProdName" class="input" placeholder="اسم الصنف" />
            <select id="newProdCat" class="select">
              <option value="مشروبات">مشروبات</option>
              <option value="وجبات">وجبات</option>
              <option value="أخرى">أخرى</option>
            </select>
            <input id="newProdPrice" type="number" min="0" step="0.5" class="input" placeholder="السعر (ج.م)" />
            <input id="newProdStock" type="number" min="0" class="input" placeholder="الكمية في المخزون" />
            <button type="button" class="btn btn-primary" id="saveNewProdBtn">حفظ الصنف</button>
          </div>
        `);

        document.getElementById("saveNewProdBtn").onclick = () => {
          const name = document.getElementById("newProdName").value.trim();
          const category = document.getElementById("newProdCat").value;
          const price = Math.max(0, roundMoney(document.getElementById("newProdPrice").value || 0));
          const stock = Math.max(0, Number(document.getElementById("newProdStock").value || 0));
          if (!name) return;

          state.buffetCatalog.push({ id: "b-" + Date.now(), name, category, price, stock });
          addAuditLog("إضافة صنف بوفيه", `${name} — ${formatMoney(price)} ج.م (مخزون ${stock})`, true);
          saveState();
          closeSubModal();
          renderAll();
        };
      };
    }
  }
      function openStockAdjustModal(prodId) {
    if (!hasPerm("can_manage_stock")) return;
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod) return;

    openSubModal(`
      <div class="modal-header">
        <div>
          <h3>📦 تعديل المخزون — ${prod.name}</h3>
          <div style="font-size:0.8rem;color:var(--text-muted);">المخزون الحالي: <strong>${prod.stock} قطعة</strong></div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.82rem;">اكتب الكمية للإضافة أو الخصم (مثال: 10 أو 25):</label>
          <input id="customStockDeltaInput" type="number" min="1" class="input" placeholder="اكتب الرقم هنا..." value="1" />
        </div>
        <div class="grid-2">
          <button type="button" class="btn btn-success" id="btnApplyAddStock">+ إضافة للمخزون</button>
          <button type="button" class="btn btn-danger" id="btnApplySubStock">- خصم من المخزون</button>
        </div>
        <div style="border-top:1px solid var(--border-subtle);padding-top:10px;">
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.82rem;">تعديل السعر (ج.م):</label>
          <div style="display:flex;gap:8px;">
            <input id="editProdPriceInput" type="number" min="0" step="0.5" class="input" value="${formatMoney(prod.price)}" />
            <button type="button" class="btn btn-primary" id="btnSaveProdPrice">حفظ السعر</button>
          </div>
        </div>
      </div>
    `);

    document.getElementById("btnApplyAddStock").onclick = () => {
      const raw = Math.abs(Number(document.getElementById("customStockDeltaInput").value || 0));
      if (raw <= 0) return;
      prod.stock = Number(prod.stock || 0) + raw;
      addAuditLog("إضافة مخزون بوفيه", `${prod.name} (+${raw} -> ${prod.stock})`, true);
      saveState();
      closeSubModal();
      renderAll();
      showToast(`تمت إضافة ${raw} إلى ${prod.name}`);
    };

    document.getElementById("btnApplySubStock").onclick = () => {
      const raw = Math.abs(Number(document.getElementById("customStockDeltaInput").value || 0));
      if (raw <= 0) return;
      prod.stock = Math.max(0, Number(prod.stock || 0) - raw);
      addAuditLog("خصم مخزون بوفيه", `${prod.name} (-${raw} -> ${prod.stock})`, true);
      saveState();
      closeSubModal();
      renderAll();
      showToast(`تم خصم ${raw} من ${prod.name}`);
    };

      const savePriceBtn = document.getElementById("btnSaveProdPrice");
  if (savePriceBtn) {
    savePriceBtn.onclick = () => {
      const inp = document.getElementById("editProdPriceInput");
      const newVal = Math.max(0, roundMoney(inp ? inp.value : 0));
      const targetProd = state.buffetCatalog.find((p) => p.id === prodId);
      if (targetProd) {
        targetProd.price = newVal;
        addAuditLog("تعديل سعر بوفيه", `${targetProd.name} -> ${newVal} ج.م`);
        saveState();
        if (typeof pushToFirebase === "function") pushToFirebase();
        closeSubModal();
        renderAll();
        showToast(`تم تحديث سعر ${targetProd.name} إلى ${newVal} ج.م`);
      }
    };
  }

  }

      function renderShiftsView(container) {
    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftEnabled);
    if (!isOwner() && !reqShift && state.settings.permissions.page_shifts === false) {
      container.innerHTML = `<div class="panel"><p>ليس لديك صلاحية الوصول للشيفت.</p></div>`;
      return;
    }

    const active = state.activeShift;
    const hideTotal = !isOwner() && Boolean(state.settings.shiftConfig?.hideShiftTotalFromCashier);
    const hideInvs = !isOwner() && Boolean(state.settings.shiftConfig?.hideShiftInvoicesFromCashier);
    const canViewReports = isOwner() || hasPerm("page_reports") || hasPerm("can_view_financials");

    let activeBoxHtml = "";
    if (!active) {
      activeBoxHtml = `
        <div class="panel" style="text-align:center;padding:24px 16px;">
          <div style="font-size:1.05rem;font-weight:800;margin-bottom:4px;">⚫ لا يوجد شيفت مفتوح</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:16px;">اضغط للبدء والسماح بفتح الحجوزات</div>
          <button type="button" class="start-gradient-btn" style="width:100%;max-width:340px;padding:12px;font-size:0.95rem;" onclick="window.openNewShift()">▶ بدء الشيفت</button>
        </div>
      `;
    } else {
      const invoices = active.closedInvoices || [];
      const cashSum = roundMoney(invoices.filter(i => i.paymentMethod === "cash").reduce((s, i) => roundMoney(s + roundMoney(i.total)), 0));
      const instapaysSum = roundMoney(invoices.filter(i => i.paymentMethod === "instapay").reduce((s, i) => roundMoney(s + roundMoney(i.total)), 0));
      const totalSum = roundMoney(cashSum + instapaysSum);

      activeBoxHtml = `
        <div class="panel" style="border-color:rgba(74,222,128,0.45);">
          <div class="panel-title">
            <div>
              <span style="color:#4ade80;">● شيفت مفتوح (${active.id})</span>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">المسؤول: <strong>${active.openedByName}</strong> • بدأ: ${formatTimeOnly(active.openedAt)}</div>
            </div>
            <button type="button" class="btn btn-danger" onclick="window.closeCurrentShift()">🔒 إغلاق الشيفت</button>
          </div>
          ${hideTotal ? `
            <div style="font-size:0.82rem;color:var(--text-muted);padding:6px 0;">
              الشيفت نشط حالياً — تفاصيل المبالغ مخفية عن الكاشير.
            </div>
          ` : `
            <div class="summary-line"><span>🧾 عدد الفواتير</span><strong>${invoices.length}</strong></div>
            <div class="summary-line"><span>💵 الكاش</span><strong style="color:#4ade80;">${formatMoney(cashSum)} ج.م</strong></div>
            <div class="summary-line"><span>📱 إنستاباي</span><strong style="color:#38bdf8;">${formatMoney(instapaysSum)} ج.م</strong></div>
            <div class="summary-line total"><span>إجمالي الشيفت</span><span>${formatMoney(totalSum)} ج.م</span></div>
          `}
          ${!hideInvs && invoices.length > 0 ? `
            <div style="margin-top:10px;border-top:1px dashed var(--border-subtle);padding-top:8px;">
              <div style="font-size:0.8rem;font-weight:800;margin-bottom:6px;">فواتير الشيفت:</div>
              ${invoices.map(inv => `
                <div class="buffet-item-row" style="font-size:0.82rem;">
                  <span>${inv.unitName} (${formatTimeOnly(inv.closedAt)})</span>
                  <strong>${hideTotal ? "••••" : `${formatMoney(inv.total)} ج.م`}</strong>
                </div>
              `).join("")}
            </div>
          ` : ""}
        </div>
      `;
    }

    const filterDate = state.shiftHistoryDateFilter || new Date().toISOString().slice(0, 10);
    const matchingShifts = (state.closedShiftsHistory || []).filter((sh) => {
      const shDate = (sh.dateIso || "").slice(0, 10);
      return !filterDate || shDate === filterDate;
    });

    const historyHtml = !canViewReports
      ? `<div class="shifts-empty-state">سجل الشيفتات السابقة متاح للمالك فقط</div>`
      : matchingShifts.length === 0
        ? `<div class="shifts-empty-state">لا توجد شيفتات لهذا اليوم</div>`
        : matchingShifts.map((sh) => `
            <div class="buffet-box" style="margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${sh.id} • ${sh.openedByName}</strong>
                <strong style="color:#4ade80;">${hideTotal ? "••••" : `${formatMoney(sh.total)} ج.م`}</strong>
              </div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">
                📅 ${(sh.dateIso || "").slice(0, 10)} • ⏰ من ${formatTimeOnly(sh.openedAt)} إلى ${formatTimeOnly(sh.closedAt)} • (${sh.invoicesCount} فاتورة)
              </div>
              ${hideTotal ? "" : `
                <div style="font-size:0.78rem;margin-top:4px;">
                  💵 كاش: <strong>${formatMoney(sh.cashSum)} ج.م</strong> • 📱 إنستاباي: <strong>${formatMoney(sh.instapaySum)} ج.م</strong>
                </div>
              `}
            </div>
          `).join("");

    container.innerHTML = `
      ${activeBoxHtml}

      <div class="shifts-history-header">
        <span class="shifts-history-title">سجل جميع الشيفتات</span>
        <input id="shiftHistoryDateInput" type="date" class="shift-date-pill" value="${filterDate}" />
      </div>

      ${historyHtml}
    `;

    document.getElementById("shiftHistoryDateInput")?.addEventListener("change", (e) => {
      state.shiftHistoryDateFilter = e.target.value;
      renderAll();
    });
  }



  function openNewShift() {
    if (state.activeShift) {
      showToast("يوجد شيفت مفتوح بالفعل ولا يمكن فتح شيفتين معاً");
      return;
    }
    const emp = getCurrentEmployee();
    const now = Date.now();
    state.activeShift = {
      id: "SHF-" + now.toString().slice(-5),
      openedAt: now,
      openedByEmpId: emp ? emp.id : state.currentEmployeeId,
      openedByRole: state.currentRole,
      openedByName: emp ? emp.name : (isOwner() ? "المالك" : "الكاشير"),
      closedInvoices: [],
      cancelledSessions: []
    };
    addAuditLog("بدء شيفت جديد", `بواسطة ${state.activeShift.openedByName}`, true);
    saveState();
    renderAll();
    showToast("تم فتح الشيفت بنجاح");
  }

  let isClosingShift = false;
  function closeCurrentShift() {
    if (isClosingShift || !state.activeShift) return;
    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftEnabled);
    if (reqShift) {
          if (!isOwner() && state.activeShift.openedByEmpId !== state.currentEmployeeId && String(state.activeShift.openedByName || "").trim().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").toLowerCase() !== String(state.currentEmployeeName || "").trim().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").toLowerCase()) {

        showToast(`⛔ هذا الشيفت مفتوح باسم (${state.activeShift.openedByName}) ولا يمكن إغلاقه إلا بواسطته`);
        return;
      }
    } else if (!hasPerm("can_close_shift")) {
      showToast("إغلاق الشيفت مقفول على الكاشير من قِبل المالك");
      return;
    }

    isClosingShift = true;
    try {
      const shiftSnapshot = state.activeShift;
      const invoices = Array.isArray(shiftSnapshot.closedInvoices) ? shiftSnapshot.closedInvoices : [];
      const cashSum = roundMoney(invoices.filter((i) => i.paymentMethod === "cash").reduce((s, i) => roundMoney(s + roundMoney(i.total || 0)), 0));
      const instapaySum = roundMoney(invoices.filter((i) => i.paymentMethod === "instapay").reduce((s, i) => roundMoney(s + roundMoney(i.total || 0)), 0));
      const total = roundMoney(cashSum + instapaySum);
      const closedAt = Date.now();
      const slash = String.fromCharCode(47);
      const waMsg = encodeURIComponent(
        `📊 تقرير إغلاق شيفت — ${state.profile.businessName || "Ozil PS 2"}\n` +
        `👤 المسؤول: ${shiftSnapshot.openedByName || "المالك"}\n` +
        `🧾 عدد الحجوزات: ${invoices.length}\n` +
        `💵 كاش: ${formatMoney(cashSum)} ج.م\n` +
        `📱 إنستاباي: ${formatMoney(instapaySum)} ج.م\n` +
        `💰 الإجمالي الكلي: ${formatMoney(total)} ج.م`
      );
     


      state.closedShiftsHistory.unshift({
        id: shiftSnapshot.id || ("SHF-" + closedAt.toString().slice(-5)),
        dateIso: new Date(shiftSnapshot.openedAt || closedAt).toISOString().slice(0, 10),
        openedAt: shiftSnapshot.openedAt || closedAt,
        closedAt,
        openedByName: shiftSnapshot.openedByName || "المالك",
        invoicesCount: invoices.length,
        cashSum,
        instapaySum,
        total,
        invoices: invoices.map((inv) => ({ ...inv }))
      });

      appendAuditEntry("إغلاق شيفت", `عدد الحجوزات: ${invoices.length} — الإجمالي: ${formatMoney(total)} ج.م`);
      state.activeShift = null;
      saveState();
      renderAll();
      showToast("تم إغلاق الشيفت وحفظه في السجل");
    } finally {
      isClosingShift = false;
    }
  }

  function getAllHistoricalInvoices() {
    const activeInvs = (state.activeShift && state.activeShift.closedInvoices) ? state.activeShift.closedInvoices : [];
    const unshifted = Array.isArray(state.unshiftedInvoices) ? state.unshiftedInvoices : [];
    const pastInvs = (state.closedShiftsHistory || []).flatMap((sh) => sh.invoices || []);
    const map = new Map();
    [...activeInvs, ...unshifted, ...pastInvs].forEach((inv) => {
      if (inv && inv.id) map.set(inv.id, inv);
    });
    return Array.from(map.values()).sort((a, b) => Number(b.closedAt || 0) - Number(a.closedAt || 0));
  }

  function renderReportsView(container) {
    if (!hasPerm("page_reports") && !hasPerm("can_view_financials")) {
            container.innerHTML = "";

      return;
    }

    const allInvoices = getAllHistoricalInvoices();
    const selDay = state.reportSelectedDate || new Date().toISOString().slice(0, 10);

    let filteredInvoices = [];
    if (state.reportFilterMode === "range" && state.reportRangeStart && state.reportRangeEnd) {
      const startTs = new Date(state.reportRangeStart).getTime();
      const endTs = new Date(state.reportRangeEnd).getTime();
      filteredInvoices = allInvoices.filter((inv) => {
        const t = Number(inv.closedAt || 0);
        return t >= startTs && t <= endTs;
      });
    } else {
      filteredInvoices = allInvoices.filter((inv) => {
        const dIso = inv.dateIso || new Date(inv.closedAt || Date.now()).toISOString().slice(0, 10);
        return dIso === selDay;
      });
    }

    const playSum = roundMoney(filteredInvoices.reduce((s, i) => roundMoney(s + roundMoney(roundMoney(i.timeCost || 0) + roundMoney(i.gameCost || 0))), 0));
    const buffetSum = roundMoney(filteredInvoices.reduce((s, i) => roundMoney(s + roundMoney(i.buffetCost || 0)), 0));
    const totalSum = roundMoney(filteredInvoices.reduce((s, i) => roundMoney(s + roundMoney(i.total || 0)), 0));

    const cashInvs = filteredInvoices.filter((i) => i.paymentMethod === "cash");
    const instaInvs = filteredInvoices.filter((i) => i.paymentMethod === "instapay");
    const cashSum = roundMoney(cashInvs.reduce((s, i) => roundMoney(s + roundMoney(i.total || 0)), 0));
    const instaSum = roundMoney(instaInvs.reduce((s, i) => roundMoney(s + roundMoney(i.total || 0)), 0));

    const sourceMap = {};
    filteredInvoices.forEach((inv) => {
      const key = inv.unitName || "غير محدد";
      if (!sourceMap[key]) sourceMap[key] = { name: key, count: 0, amount: 0 };
      sourceMap[key].count += 1;
      sourceMap[key].amount = roundMoney(sourceMap[key].amount + roundMoney(inv.total || 0));
    });
    const sourcesList = Object.values(sourceMap).sort((a, b) => b.amount - a.amount);
    const maxSourceAmt = sourcesList.length > 0 ? Math.max(1, sourcesList[0].amount) : 1;

    const prodSalesMap = {};
    let totalSoldPieces = 0;
    filteredInvoices.forEach((inv) => {
      (inv.buffetItems || []).forEach((item) => {
        const key = item.name;
        if (!prodSalesMap[key]) prodSalesMap[key] = { name: key, qty: 0, revenue: 0 };
        prodSalesMap[key].qty += Number(item.qty || 0);
        prodSalesMap[key].revenue = roundMoney(prodSalesMap[key].revenue + roundMoney(roundMoney(item.price || 0) * Number(item.qty || 0)));
        totalSoldPieces += Number(item.qty || 0);
      });
    });
    const topProducts = Object.values(prodSalesMap).sort((a, b) => b.qty - a.qty);

    container.innerHTML = `
      <div class="mode-switch-bar">
        <button type="button" class="mode-btn ${state.reportFilterMode === "day" ? "active" : ""}" onclick="window.setReportMode('day')">اليوم</button>
        <button type="button" class="mode-btn ${state.reportFilterMode === "range" ? "active" : ""}" onclick="window.setReportMode('range')">نطاق مخصص 📅</button>
      </div>

      ${state.reportFilterMode === "day" ? `
        <div style="margin-bottom:12px;">
          <input id="reportDayInput" type="date" class="input" value="${selDay}" />
        </div>
      ` : `
        <div class="panel">
          <div class="grid-2">
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">من تاريخ ووقت:</label>
              <input id="reportStartDt" type="datetime-local" class="input" value="${state.reportRangeStart || ""}" />
            </div>
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">إلى تاريخ ووقت:</label>
              <input id="reportEndDt" type="datetime-local" class="input" value="${state.reportRangeEnd || ""}" />
            </div>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%;margin-top:10px;" id="applyReportRangeBtn">عرض تقرير النطاق</button>
        </div>
      `}

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">🎮</span>
          <div style="font-size:1.3rem;font-weight:800;color:#60a5fa;font-variant-numeric:tabular-nums;">${filteredInvoices.length}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">عدد الحجوزات</div>
        </div>
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">⏱️</span>
          <div style="font-size:1.25rem;font-weight:800;color:#4ade80;font-variant-numeric:tabular-nums;">${formatMoney(playSum)} ج.م</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">إيرادات اللعب</div>
        </div>
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">🧃</span>
          <div style="font-size:1.25rem;font-weight:800;color:#fbbf24;font-variant-numeric:tabular-nums;">${formatMoney(buffetSum)} ج.م</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">إيرادات البوفيه</div>
        </div>
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">💰</span>
          <div style="font-size:1.25rem;font-weight:800;color:#c084fc;font-variant-numeric:tabular-nums;">${formatMoney(totalSum)} ج.م</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">إجمالي الفترة</div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title"><span>إيرادات حسب المصدر</span></div>
        ${sourcesList.length === 0
          ? `<div style="text-align:center;color:var(--text-muted);font-size:0.85rem;">لا يوجد بيانات</div>`
          : sourcesList.map((src) => {
              const pct = Math.round((src.amount / maxSourceAmt) * 100);
              return `
                <div style="margin-bottom:10px;">
                  <div style="display:flex;justify-content:space-between;font-size:0.86rem;">
                    <span><strong>${src.name}</strong> (${src.count} حجز)</span>
                    <strong style="color:#60a5fa;">${formatMoney(src.amount)} ج.م</strong>
                  </div>
                  <div class="source-bar-track"><div class="source-bar-fill" style="width:${pct}%;"></div></div>
                </div>
              `;
            }).join("")}
      </div>

      <div class="panel">
        <div class="panel-title"><span>طرق الدفع</span></div>
        <div class="summary-line">
          <span>💵 كاش (${cashInvs.length} حجز)</span>
          <strong>${formatMoney(cashSum)} ج.م</strong>
        </div>
        <div class="summary-line">
          <span>📱 إنستاباي (${instaInvs.length} حجز)</span>
          <strong>${formatMoney(instaSum)} ج.م</strong>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">
          <span>أكثر منتجات البوفيه مبيعاً</span>
          <button type="button" class="mini-btn" onclick="window.navigateMainTab('buffet')">🛒 بيع بوفيه</button>
        </div>
        ${topProducts.length === 0
          ? `<div style="text-align:center;color:var(--text-muted);font-size:0.85rem;">لا توجد مبيعات بوفيه</div>`
          : topProducts.map((p, idx) => `
              <div class="buffet-item-row">
                <div><strong>#${idx + 1} ${p.name}</strong> (${p.qty} قطعة)</div>
                <strong style="color:#fbbf24;">${formatMoney(p.revenue)} ج.م</strong>
              </div>
            `).join("")}
      </div>

      <div class="panel">
        <div class="panel-title"><span>المنتجات المباعة</span></div>
        <div class="summary-line"><span>إجمالي الأصناف المباعة</span><strong>${topProducts.length} صنف</strong></div>
        <div class="summary-line"><span>إجمالي القطع المباعة</span><strong>${totalSoldPieces} قطعة</strong></div>
      </div>

      <div class="panel">
        <div class="panel-title"><span>🧾 الفواتير (${filteredInvoices.length})</span></div>
        ${filteredInvoices.length === 0
          ? `<div style="text-align:center;color:var(--text-muted);font-size:0.85rem;">لا توجد فواتير في هذه الفترة</div>`
          : filteredInvoices.map((inv) => `
              <div class="buffet-box" style="margin-bottom:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${inv.unitName} (${inv.mode === "multi" ? "👥👥" : "👥"})</strong>
                  <strong style="color:#4ade80;">${formatMoney(inv.total)} ج.م</strong>
                </div>
                <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px;">
                  ${inv.id} • ${formatTimeOnly(inv.closedAt)} • ${inv.paymentMethod === "instapay" ? "📱 إنستاباي" : "💵 كاش"}
                </div>
                <div style="font-size:0.78rem;margin-top:4px;">
                  اللعب: <strong>${formatMoney(roundMoney(Number(inv.timeCost || 0) + Number(inv.gameCost || 0)))} ج.م</strong> •
                  البوفيه: <strong>${formatMoney(inv.buffetCost || 0)} ج.م</strong>
                </div>
              </div>
            `).join("")}
      </div>
    `;

    document.getElementById("reportDayInput")?.addEventListener("change", (e) => {
      state.reportSelectedDate = e.target.value;
      renderAll();
    });

    document.getElementById("applyReportRangeBtn")?.addEventListener("click", () => {
      state.reportRangeStart = document.getElementById("reportStartDt").value;
      state.reportRangeEnd = document.getElementById("reportEndDt").value;
      renderAll();
    });
  }

  function renderAuditView(container) {
    if (!hasPerm("page_audit")) {
      container.innerHTML = `<div class="panel"><h3>سجل المراقبة مقفول</h3><p class="setting-desc">متاح للمالك أو لمن مُنح الصلاحية.</p></div>`;
      return;
    }

    container.innerHTML = `
      <div class="panel">
        <div class="panel-title"><span>سجل مراقبة العمليات</span></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الوقت</th>
                <th>المستخدم</th>
                <th>العملية</th>
                <th>التفاصيل</th>
              </tr>
            </thead>
            <tbody>
              ${
                state.auditLogs.length === 0
                  ? `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);">لا توجد عمليات مسجلة بعد</td></tr>`
                  : state.auditLogs
                      .map(
                        (log) => `
                        <tr>
                          <td>${log.time}</td>
                          <td>${log.role}</td>
                          <td><strong>${log.action}</strong></td>
                          <td>${log.details}</td>
                        </tr>
                      `
                      )
                      .join("")
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renewClientSubscription() {
    if (!isOwner()) return;
    const now = Date.now();
    state.subscription.expiresAt =
      state.subscription.billingCycle === "calendar_month"
        ? getEndOfCurrentMonthTimestamp(now)
        : addThirtyDaysTimestamp(now);
    addAuditLog("تجديد اشتراك العميل", `حتى ${new Date(state.subscription.expiresAt).toLocaleDateString("ar-EG")}`, true);
    saveState();
    renderAll();
    showToast("تم تجديد الاشتراك بنجاح");
  }

  function renderSettingsView(container) {
    if (!isOwner() && !hasPerm("page_settings")) {
      container.innerHTML = `<div class="panel"><h3>الإعدادات مخصصة للمالك</h3><p class="setting-desc">لا يستطيع الكاشير تعديل الصلاحيات أو الإعدادات.</p></div>`;
      return;
    }

    const tabs = [
      { id: "profile", label: "👤 الملف الشخصي" },
      { id: "employees", label: "👥 الموظفون" },
      { id: "permissions", label: "🔑 الصلاحيات" },
      { id: "shift_security", label: "🕒 الشيفتات" },
      { id: "billing", label: "💰 الحسابات" },
      { id: "branches_sub", label: "🏢 الفروع والاشتراك" },
      { id: "appearance", label: "🎨 الألوان والخلفية" },
      { id: "qr", label: "📱 الطلب بالكود" },
      { id: "invoice", label: "🧾 الفاتورة" },
      { id: "venue", label: "📍 المكان" }
    ];

    const pagePerms = [
      ["page_home", "🏠 لوحة الكاشير (الرئيسية)"],
      ["page_devices", "🎮 الأجهزة"],
      ["page_tables", "🏓 الترابيزات"],
      ["page_rooms", "🛋️ الغرف"],
      ["page_cafe", "☕ كافيه"],
      ["page_buffet", "🛒 البوفيه"],
      ["page_reports", "📊 التقارير"],
      ["page_shifts", "🕒 الشيفت"],
      ["page_audit", "📋 سجل المراقبة"],
      ["page_settings", "⚙️ الإعدادات"]
    ];

    const actionPerms = [
      ["can_start_session", "▶️ بدء حجز"],
      ["can_end_session", "⏹️ إنهاء / تأكيد الدفع"],
      ["can_add_buffet", "➕ إضافة منتجات للبوفيه"],
      ["can_modify_buffet", "✏️ مسح / تعديل البوفيه"],
      ["can_cancel_session", "🗑️ إلغاء حجز"],
      ["can_manage_devices", "🔧 إدارة الأجهزة"],
      ["can_manage_stock", "📦 إدارة المخزون"],
      ["can_manage_rooms", "🚪 إدارة الغرف"],
      ["can_close_shift", "🔒 إغلاق الشيفت"],
      ["can_view_financials", "👁️ عرض التقارير المالية"],
      ["can_transfer_session", "🔄 نقل الحجز"],
      ["can_change_time", "⏱️ تغيير / تمديد الوقت"],
      ["can_switch_mode", "👥 تبديل النمط"]
    ];

    let bodyHtml = "";
if (state.activeSettingsTab === "profile") {
      const prof = state.profile || {};
      const ownerEmp = (state.employees || []).find((e) => e.id === "emp-owner" || e.role === "owner");
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>👤 الملف الشخصي</span></div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;color:var(--text-muted);">اسم الدخول / المالك</label>
              <input id="profOwnerName" class="input" value="${prof.ownerName || (ownerEmp ? ownerEmp.name : "")}" />
            </div>
            ${isOwner() ? `
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;color:var(--text-muted);">كلمة المرور للدخول</label>
              <div style="position:relative;">
                <input id="profOwnerPin" type="${showProfilePin ? "text" : "password"}" class="input" autocomplete="new-password" style="padding-inline-end:42px;" value="${ownerEmp ? (ownerEmp.pin || "") : ""}" placeholder="اكتب كلمة المرور الجديدة" />
                <button type="button" id="toggleProfPinBtn" title="${showProfilePin ? "إخفاء" : "إظهار"}" aria-label="${showProfilePin ? "إخفاء" : "إظهار"}" style="position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--text-muted);cursor:pointer;padding:4px 6px;display:inline-flex;align-items:center;justify-content:center;font-size:1.05rem;">
                  <span class="cn-ico ${showProfilePin ? "cn-ico-eyeOpen" : "cn-ico-eyeClosed"}"></span>
                </button>
              </div>
            </div>
            ` : ""}
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;color:var(--text-muted);">البريد الإلكتروني</label>
              <div style="position:relative;">
                <input id="profEmail" type="${showProfileEmail ? "email" : "password"}" class="input" autocomplete="off" style="padding-inline-end:42px;" value="${prof.email || ""}" />
                <button type="button" id="toggleProfEmailBtn" title="${showProfileEmail ? "إخفاء" : "إظهار"}" aria-label="${showProfileEmail ? "إخفاء" : "إظهار"}" style="position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--text-muted);cursor:pointer;padding:4px 6px;display:inline-flex;align-items:center;justify-content:center;font-size:1.05rem;">
                  <span class="cn-ico ${showProfileEmail ? "cn-ico-eyeOpen" : "cn-ico-eyeClosed"}"></span>
                </button>
              </div>
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;color:var(--text-muted);">الدور</label>
              <input class="input" value="${isOwner() ? "مالك" : "كاشير"}" disabled style="opacity:0.75;" />
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;color:var(--text-muted);">النشاط التجاري</label>
              <input id="profBusinessName" class="input" value="${prof.businessName || ""}" />
            </div>
            <button type="button" class="start-gradient-btn" style="width:100%;padding:12px;margin-top:4px;" id="saveProfileBtn">حفظ التغييرات</button>
          </div>
        </div>
      `;
    }
     else if (state.activeSettingsTab === "employees") {
      const emps = state.employees || [];
      bodyHtml = `
        <div class="panel">
          <div class="panel-title">
            <span>👥 الموظفون</span>
            <button type="button" class="btn btn-primary" onclick="window.openEmployeeEditorModal(null)">+ موظف جديد</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${emps.map(e => `
              <div class="setting-row" style="margin-bottom:0;">
                <div>
                  <div class="setting-title">${e.name}</div>
                  <div class="setting-desc">
                    الدور: <strong>${e.role === "owner" ? "👑 مالك" : "🛡️ كاشير"}</strong> • الرقم السري: <strong>${e.pin}</strong>
                  </div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="mini-btn" onclick="window.openEmployeeEditorModal('${e.id}')">✏️ تعديل</button>
                  ${e.id !== "emp-owner" ? `<button type="button" class="mini-btn" style="color:#fca5a5;" onclick="window.deleteEmployeeItem('${e.id}')">🗑️</button>` : ""}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    } else if (state.activeSettingsTab === "permissions") {
      bodyHtml = `
        <div class="panel">
          <div class="panel-title">
            <div>
              <span>🔑 صلاحيات الكاشير الافتراضية</span>
              <div style="font-size:0.78rem;color:var(--text-muted);font-weight:500;">اختر ما يمكن للكاشير فعله</div>
            </div>
          </div>

          <div style="font-size:0.84rem;font-weight:800;color:var(--text-muted);margin-bottom:8px;">الصفحات</div>
          <div class="grid-2" style="margin-bottom:14px;">
            ${pagePerms.map(([key, label]) => `
              <div class="setting-row" style="margin-bottom:0;padding:10px;">
                <span style="font-size:0.82rem;font-weight:700;">${label}</span>
                <label class="switch">
                  <input type="checkbox" class="perm-toggle" data-perm-key="${key}" ${state.settings.permissions[key] ? "checked" : ""} />
                  <span class="slider"></span>
                </label>
              </div>
            `).join("")}
          </div>

          <div style="font-size:0.84rem;font-weight:800;color:var(--text-muted);margin-bottom:8px;">الإجراءات</div>
          <div class="grid-2" style="margin-bottom:14px;">
            ${actionPerms.map(([key, label]) => `
              <div class="setting-row" style="margin-bottom:0;padding:10px;">
                <span style="font-size:0.82rem;font-weight:700;">${label}</span>
                <label class="switch">
                  <input type="checkbox" class="perm-toggle" data-perm-key="${key}" ${state.settings.permissions[key] ? "checked" : ""} />
                  <span class="slider"></span>
                </label>
              </div>
            `).join("")}
          </div>

          <button type="button" class="start-gradient-btn" style="width:100%;padding:12px;" id="savePermissionsBtn">حفظ الصلاحيات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "shift_security") {
      const sc = state.settings.shiftConfig || {};
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>🕒 إدارة الشيفتات</span></div>

          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل نظام الشيفتات</div>
              <div class="setting-desc">
                عند التفعيل، يجب بدء شيفت قبل فتح أي حجز. يظهر زر الشيفت في الشريط الجانبي.
                <div style="color:#fbbf24;margin-top:3px;font-weight:700;">ملاحظة: لن يتمكن من فتح حجز بدون شيفت مفتوح.</div>
              </div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRequireShift" ${sc.requireShiftEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">إخفاء إجمالي الشيفت عن الكاشير</div>
              <div class="setting-desc">عند التفعيل، لا يرى الكاشير المبلغ الإجمالي عند عرض شيفتاته — يظل ظاهراً للمالك والمدير فقط.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgHideShiftTotal" ${sc.hideShiftTotalFromCashier ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">إخفاء الفواتير عن الكاشير</div>
              <div class="setting-desc">عند التفعيل، لا يرى الكاشير قائمة فواتير شيفته التفصيلية — يظل ظاهراً للمالك والمدير فقط.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgHideShiftInvoices" ${sc.hideShiftInvoicesFromCashier ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <button type="button" class="start-gradient-btn" style="width:100%;padding:12px;margin-top:8px;" id="saveShiftSecurityBtn">💾 حفظ الإعدادات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "billing") {
      const b = state.settings.billing;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>💰 التحكم في حساب الإجمالي</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تقريب حساب الحجز لأقرب 5 جنيه</div>
              <div class="setting-desc">يُطبق على الوقت فقط دون البوفيه.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRoundFive" ${b.roundToFive ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">⏳ حساب الوقت الإضافي في الوقت المحدد</div>
              <div class="setting-desc">عند الإيقاف، يتوقف الوقت والحساب تلقائياً عند انتهاء الوقت المحدد ولا يكمل بعده.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgOvertimeFixed" ${b.allowOvertimeOnFixed ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">🏷️ السماح بالخصم</div>
              <div class="setting-desc">يسمح بإدخال خصم بالجنيه داخل الفاتورة عند تفعيله.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgAllowDiscount" ${b.allowDiscount ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">💵 الدفع المسبق</div>
              <div class="setting-desc">يسمح بتحصيل قيمة الحجز مقدماً عند بدء الجلسة.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgPrepaidEnabled" ${b.prepaidEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">🎯 التسعير بسعر الجيم</div>
              <div class="setting-desc">تفعيل إضافة وحساب سعر الجيم داخل الفاتورة.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgGamePricing" ${b.gamePricingEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <button type="button" class="start-gradient-btn" style="width:100%;padding:12px;margin-top:8px;" id="saveBillingBtn">💾 حفظ الإعدادات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "branches_sub") {
      const sub = state.subscription;
      const expDateText = new Date(sub.expiresAt || Date.now()).toLocaleDateString("ar-EG");

      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>إدارة الفروع (حتى 4 فروع)</span></div>
          <label style="display:block;font-weight:700;margin-bottom:6px;">نوع النسخة</label>
          <select id="cfgEditionMode" class="select" style="margin-bottom:12px;">
            <option value="owner_system" ${state.editionMode === "owner_system" ? "selected" : ""}>نسختي الخاصة (لا تُقفل أبداً)</option>
            <option value="client_license" ${state.editionMode === "client_license" ? "selected" : ""}>نسخة عميل (تخضع للفروع المفعّلة والاشتراك)</option>
          </select>

          ${state.branches
            .slice(0, 4)
            .map(
              (br, idx) => `
              <div class="setting-row">
                <div style="flex:1;">
                  <input class="input branch-name-input" data-branch-id="${br.id}" value="${br.name}" style="margin-bottom:4px;" />
                  <div class="setting-desc">تفعيل هذا الفرع للعميل</div>
                </div>
                <label class="switch">
                  <input type="checkbox" class="branch-unlock-toggle" data-branch-id="${br.id}"
                    ${idx === 0 || br.unlockedForClient ? "checked" : ""} />
                  <span class="slider"></span>
                </label>
              </div>
            `
            )
            .join("")}

          <div class="panel-title" style="margin-top:14px;"><span>اشتراك العميل</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل القفل عند انتهاء اشتراك العميل</div>
              <div class="setting-desc">ينتهي بتاريخ: <strong>${expDateText}</strong></div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgSubEnabled" ${sub.enabledForClient ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="grid-2" style="margin-top:10px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">نظام المدة</label>
              <select id="cfgSubCycle" class="select">
               
 <option value="3_days" ${sub.billingCycle === "3_days" ? "selected" : ""}>3 أيام (عرض تجريبي)</option>
<option value="7_days" ${sub.billingCycle === "7_days" ? "selected" : ""}>7 أيام (أسبوع)</option>
<option value="30_days" ${sub.billingCycle === "30_days" ? "selected" : ""}>30 يوماً</option>
<option value="calendar_month" ${sub.billingCycle === "calendar_month" ? "selected" : ""}>نهاية الشهر</option>

              </select>
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn btn-success" style="width:100%;" id="btnRenewSubNow">تجديد الاشتراك</button>
            </div>
          </div>

          <button type="button" class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveBranchesSubBtn">حفظ الفروع والاشتراك</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "appearance") {
      const appCfg = state.appearance;
      const wpStrength = Number(appCfg.wallpaperStrength ?? 50);

      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>تغيير لون التطبيق بالكامل</span></div>
          <div class="theme-swatches-grid">
            ${THEME_PRESETS.map(
              (t) => `
              <div class="theme-swatch-card ${appCfg.primaryColor === t.primary ? "active" : ""}"
                onclick="window.selectThemePreset('${t.id}')">
                <span class="swatch-dot" style="background:${t.primary};"></span>
                <span>${t.name}</span>
              </div>
            `
            ).join("")}
          </div>

          <div class="grid-2" style="margin-top:12px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">لون مخصص للتطبيق بالكامل</label>
              <input id="cfgCustomPrimaryColor" type="color" class="input" style="height:42px;padding:4px;" value="${appCfg.primaryColor || "#7c3aed"}" />
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn" style="width:100%;" id="btnResetThemeColor">اللون الافتراضي</button>
            </div>
          </div>

          <div class="panel-title" style="margin-top:16px;"><span>خلفية نسختك والكاشير</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل صورة الخلفية لنسختك فقط</div>
              <div class="setting-desc">تظهر عندك وعند الكاشير التابع لنظامك ولا تنتقل للعملاء.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgWallpaperEnabled" ${appCfg.ownerOnlyWallpaperEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="buffet-box" style="margin-top:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong>درجة وضوح الخلفية وشفافية الواجهة</strong>
              <strong style="color:#c4b5fd;" id="wpStrengthLabel">${wpStrength}%</strong>
            </div>
            <input id="cfgWallpaperStrength" type="range" min="10" max="100" step="5" value="${wpStrength}" style="width:100%;" />
            <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--text-muted);margin-top:3px;">
              <span>واجهة أوضح</span>
              <span>خلفية أقوى</span>
            </div>
          </div>

          <input id="cfgWallpaperFile" type="file" accept="image/*" class="input" style="margin-top:8px;" />
          <div class="grid-2" style="margin-top:12px;">
            <button type="button" class="btn btn-primary" id="saveAppearanceBtn">حفظ الألوان والخلفية</button>
            <button type="button" class="btn btn-danger" id="btnRemoveWallpaper">حذف الخلفية</button>
          </div>
        </div>
      `;
    } else if (state.activeSettingsTab === "qr") {
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>الطلب بالكود (QR)</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل الطلب بالكود</div>
              <div class="setting-desc">يظهر زر QR في كروت الأجهزة ليطلب العميل من مكانه.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgQrEnabled" ${state.settings.qr.enabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%;margin-top:8px;" id="saveQrBtn">حفظ التغييرات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "invoice") {
      const inv = state.settings.invoice;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>تخصيص الفاتورة</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تخصيص بيانات الفاتورة</div>
              <div class="setting-desc">تغيير اسم المحل وعبارة الترحيب في الفاتورة.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgInvCustom" ${inv.customEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="grid-2" style="margin-top:10px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">اسم المحل</label>
              <input id="cfgShopName" class="input" value="${inv.shopName || ""}" />
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">نص الفاتورة</label>
              <input id="cfgInvNote" class="input" value="${inv.invoiceFooterNote || ""}" />
            </div>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveInvoiceBtn">حفظ التغييرات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "venue") {
      const v = state.settings.venue;
      const allFeatures = [
        "شاشات كبيرة / 4K",
        "مكيف بالكامل",
        "مأكولات ومشروبات",
        "واي فاي / كروت نت",
        "أجهزة PS5 / PS4",
        "غرف VIP خاصة"
      ];
      const activeFeatures = Array.isArray(v.features) ? v.features : [];
      const photos = Array.isArray(v.photos) ? v.photos : [];

      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>📍 بيانات المكان والإمكانيات والصور</span></div>

          <div class="grid-2">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">اسم المكان</label>
              <input id="cfgVenueName" class="input" value="${v.venueName || ""}" />
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">العنوان</label>
              <input id="cfgVenueAddr" class="input" value="${v.address || ""}" />
            </div>
          </div>

          <div style="margin-top:10px;">
            <label style="display:block;font-weight:700;margin-bottom:6px;">رابط الموقع / الخريطة</label>
            <input id="cfgVenueUrl" class="input" placeholder="https://..." value="${v.storeOrMapUrl || ""}" />
          </div>

          <div style="margin-top:14px;">
            <label style="display:block;font-weight:800;margin-bottom:8px;">إمكانيات ومميزات المكان:</label>
            <div class="grid-2">
              ${allFeatures.map(f => `
                <div class="setting-row" style="margin-bottom:0;padding:10px;">
                  <span style="font-size:0.82rem;font-weight:700;">${f}</span>
                  <label class="switch">
                    <input type="checkbox" class="venue-feat-chk" value="${f}" ${activeFeatures.includes(f) ? "checked" : ""} />
                    <span class="slider"></span>
                  </label>
                </div>
              `).join("")}
            </div>
          </div>

          <div style="margin-top:12px;">
            <label style="display:block;font-weight:700;margin-bottom:6px;">ملاحظات ومميزات إضافية للمكان:</label>
            <input id="cfgVenueExtraNotes" class="input" placeholder="اكتب أي تفاصيل أو مواصفات إضافية..." value="${v.extraNotes || ""}" />
          </div>

          <div class="panel-title" style="margin-top:16px;"><span>📸 صور المكان (${photos.length})</span></div>
          <input id="cfgVenuePhotoInput" type="file" accept="image/*" multiple class="input" style="margin-bottom:10px;" />

          ${photos.length > 0 ? `
            <div class="grid-2" style="margin-bottom:12px;">
              ${photos.map((src, idx) => `
                <div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--border-subtle);">
                  <img src="${src}" style="width:100%;height:110px;object-fit:cover;display:block;" />
                  <button type="button" class="btn btn-danger" style="position:absolute;top:6px;left:6px;padding:3px 8px;font-size:0.72rem;"
                    onclick="window.removeVenuePhoto(${idx})">حذف</button>
                </div>
              `).join("")}
            </div>
          ` : `<div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:10px;">لم يتم إضافة صور للمكان بعد</div>`}

          <button type="button" class="start-gradient-btn" style="width:100%;padding:12px;" id="saveVenueBtn">💾 حفظ بيانات وصور المكان</button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="settings-tabs" id="settingsTabsBar">
        ${tabs
          .map(
            (t) => `<button type="button" class="filter-chip ${state.activeSettingsTab === t.id ? "active" : ""}" data-stab="${t.id}"
              onclick="window.setSettingsTab('${t.id}')">${t.label}</button>`
          )
          .join("")}
      </div>
      ${bodyHtml}
    `;

    const activeTabBtn = document.querySelector(`#settingsTabsBar .filter-chip[data-stab="${state.activeSettingsTab}"]`);
    if (activeTabBtn && activeTabBtn.scrollIntoView) {
      activeTabBtn.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });
    }
document.getElementById("toggleProfPinBtn")?.addEventListener("click", () => {
      showProfilePin = !showProfilePin;
      const inp = document.getElementById("profOwnerPin");
      const btn = document.getElementById("toggleProfPinBtn");
      if (inp) inp.type = showProfilePin ? "text" : "password";
      if (btn) {
        btn.title = showProfilePin ? "إخفاء" : "إظهار";
        btn.setAttribute("aria-label", btn.title);
        btn.innerHTML = `<span class="cn-ico ${showProfilePin ? "cn-ico-eyeOpen" : "cn-ico-eyeClosed"}"></span>`;
      }
    });

    document.getElementById("toggleProfEmailBtn")?.addEventListener("click", () => {
      showProfileEmail = !showProfileEmail;
      const inp = document.getElementById("profEmail");
      const btn = document.getElementById("toggleProfEmailBtn");
      if (inp) inp.type = showProfileEmail ? "email" : "password";
      if (btn) {
        btn.title = showProfileEmail ? "إخفاء" : "إظهار";
        btn.setAttribute("aria-label", btn.title);
        btn.innerHTML = `<span class="cn-ico ${showProfileEmail ? "cn-ico-eyeOpen" : "cn-ico-eyeClosed"}"></span>`;
      }
    });
    document.getElementById("saveProfileBtn")?.addEventListener("click", () => {
      const newOwnerName = document.getElementById("profOwnerName").value.trim() || "المدير";
      const newPinEl = document.getElementById("profOwnerPin");
      const newPin = newPinEl ? newPinEl.value.trim() : "";

      state.profile.ownerName = newOwnerName;
      state.profile.email = document.getElementById("profEmail").value.trim();
      const biz = document.getElementById("profBusinessName").value.trim();
      if (biz) {
        state.profile.businessName = biz;
        if (state.branches && state.branches[0]) state.branches[0].name = biz;
      }
      const ownerEmp = state.employees.find((e) => e.id === "emp-owner" || e.role === "owner");
      if (ownerEmp) {
        ownerEmp.name = newOwnerName;
        if (newPin) ownerEmp.pin = newPin;
      }
      if (isOwner()) {
        state.currentEmployeeName = newOwnerName;
        try {
          const lk = JSON.parse(localStorage.getItem(SHOP_STORAGE_PREFIX + "CASHIER_LOCK") || "null");
          if (lk) {
            lk.name = newOwnerName;
            localStorage.setItem(SHOP_STORAGE_PREFIX + "CASHIER_LOCK", JSON.stringify(lk));
          }
        } catch {}
      }
      addAuditLog("تحديث الملف الشخصي", state.profile.ownerName, true);
      saveState();
      renderAll();
      showToast("تم حفظ بيانات الملف الشخصي وكلمة المرور");
    });

    document.getElementById("savePermissionsBtn")?.addEventListener("click", () => {
      document.querySelectorAll(".perm-toggle").forEach((el) => {
        state.settings.permissions[el.dataset.permKey] = el.checked;
      });
      (state.employees || []).forEach((emp) => {
        if (emp.role === "cashier") {
          emp.permissions = { ...state.settings.permissions };
        }
      });
      addAuditLog("تحديث صلاحيات الكاشير", "تم حفظ الصلاحيات بواسطة المالك", true);
      saveState();
      renderAll();
      showToast("تم حفظ صلاحيات الكاشير");
    });

    document.getElementById("saveShiftSecurityBtn")?.addEventListener("click", () => {
      state.settings.shiftConfig.requireShiftEnabled = document.getElementById("cfgRequireShift").checked;
      state.settings.shiftConfig.hideShiftTotalFromCashier = document.getElementById("cfgHideShiftTotal").checked;
      state.settings.shiftConfig.hideShiftInvoicesFromCashier = document.getElementById("cfgHideShiftInvoices").checked;
      addAuditLog("تحديث إدارة الشيفتات", state.settings.shiftConfig.requireShiftEnabled ? "الشيفت إلزامي" : "الشيفت اختياري", true);
      saveState();
      renderAll();
      showToast("تم حفظ إعدادات الشيفتات");
    });

    document.getElementById("saveBranchesSubBtn")?.addEventListener("click", () => {
      const mode = document.getElementById("cfgEditionMode").value;
      state.editionMode = mode;

      document.querySelectorAll(".branch-name-input").forEach((inp) => {
        const br = state.branches.find((b) => b.id === inp.dataset.branchId);
        if (br && inp.value.trim()) br.name = inp.value.trim();
      });

      document.querySelectorAll(".branch-unlock-toggle").forEach((chk, idx) => {
        const br = state.branches.find((b) => b.id === chk.dataset.branchId);
        if (br) br.unlockedForClient = idx === 0 ? true : chk.checked;
      });

      const enabledSub = document.getElementById("cfgSubEnabled").checked;
      const cycle = document.getElementById("cfgSubCycle").value;
      const prevCycle = state.subscription.billingCycle;
      state.subscription.enabledForClient = enabledSub;
      state.subscription.billingCycle = cycle;

      if (enabledSub && prevCycle !== cycle) {
          state.subscription.expiresAt =
    cycle === "3_days"
      ? Date.now() + 3 * 24 * 60 * 60 * 1000
      : cycle === "7_days"
      ? Date.now() + 7 * 24 * 60 * 60 * 1000
      : cycle === "calendar_month"
      ? getEndOfCurrentMonthTimestamp(Date.now())
      : addThirtyDaysTimestamp(Date.now());

      }

      const allowed = getAvailableBranchesForCurrentMode();
      if (!allowed.some((b) => b.id === state.activeBranchId)) {
        state.activeBranchId = allowed[0].id;
      }

      addAuditLog("تحديث الفروع والاشتراك", mode === "owner_system" ? "نسخة المالك" : "نسخة عميل", true);
      saveState();
      renderAll();
      showToast("تم حفظ الفروع والاشتراك");
    });

    document.getElementById("btnRenewSubNow")?.addEventListener("click", () => {
      state.subscription.billingCycle = document.getElementById("cfgSubCycle").value;
      renewClientSubscription();
        const cNow = state.subscription.billingCycle;
  if (cNow === "3_days") { state.subscription.expiresAt = Date.now() + 3 * 24 * 60 * 60 * 1000; saveState(); renderAll(); }
  else if (cNow === "7_days") { state.subscription.expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; saveState(); renderAll(); }

    });

    document.getElementById("btnResetThemeColor")?.addEventListener("click", () => {
      selectThemePreset("royal-purple");
    });
    const customColorInp = document.getElementById("cfgCustomPrimaryColor");
    if (customColorInp) {
      customColorInp.oninput = (e) => {
        const picked = e.target.value;
        const derived = derivePaletteFromHex(picked);
        state.appearance.themeId = "custom";
        state.appearance.primaryColor = picked;
        state.appearance.primaryHoverColor = picked;
        state.appearance.bgMain = derived.bgMain;
        state.appearance.bgSurface = derived.bgSurface;
        state.appearance.bgCard = derived.bgCard;
        state.appearance.bgInput = derived.bgInput;
        applyThemeAndWallpaper();
      };
    }


    const strengthSlider = document.getElementById("cfgWallpaperStrength");
    if (strengthSlider) {
      strengthSlider.oninput = (e) => {
        const val = Number(e.target.value || 50);
        state.appearance.wallpaperStrength = val;
        const lbl = document.getElementById("wpStrengthLabel");
        if (lbl) lbl.textContent = `${val}%`;
        applyThemeAndWallpaper();
      };
    }

    document.getElementById("btnRemoveWallpaper")?.addEventListener("click", () => {
      state.appearance.ownerOnlyWallpaperDataUrl = "";
      state.appearance.ownerOnlyWallpaperEnabled = false;
      saveState();
      renderAll();
      showToast("تمت إزالة الخلفية");
    });

    document.getElementById("saveAppearanceBtn")?.addEventListener("click", () => {
      const pickedColor = document.getElementById("cfgCustomPrimaryColor").value;
      if (pickedColor) {
        const derived = derivePaletteFromHex(pickedColor);
        state.appearance.primaryColor = pickedColor;
        state.appearance.primaryHoverColor = pickedColor;
        state.appearance.bgMain = derived.bgMain;
        state.appearance.bgSurface = derived.bgSurface;
        state.appearance.bgCard = derived.bgCard;
        state.appearance.bgInput = derived.bgInput;
      }
      state.appearance.ownerOnlyWallpaperEnabled = document.getElementById("cfgWallpaperEnabled").checked;
      if (strengthSlider) state.appearance.wallpaperStrength = Number(strengthSlider.value || 50);

      const fileInput = document.getElementById("cfgWallpaperFile");
      const file = fileInput && fileInput.files && fileInput.files[0];

      const finalizeSave = () => {
        addAuditLog("تحديث الألوان والخلفية", "تم حفظ المظهر الجديد", true);
        saveState();
        renderAll();
        showToast("تم حفظ الألوان والخلفية وتطبيقها فوراً");
      };

      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxDim = 960;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
              else { w = Math.round((w * maxDim) / h); h = maxDim; }
            }
            canvas.width = w;
            canvas.height = h;
            canvas.getContext("2d").drawImage(img, 0, 0, w, h);
            state.appearance.ownerOnlyWallpaperDataUrl = canvas.toDataURL("image/jpeg", 0.72);
            state.appearance.ownerOnlyWallpaperEnabled = true;
            finalizeSave();
          };
          img.src = String(reader.result || "");
        };
        reader.readAsDataURL(file);
      } else {
        finalizeSave();
      }
    });

    document.getElementById("saveBillingBtn")?.addEventListener("click", () => {
      state.settings.billing.roundToFive = document.getElementById("cfgRoundFive").checked;
      state.settings.billing.allowOvertimeOnFixed = document.getElementById("cfgOvertimeFixed").checked;
      state.settings.billing.allowDiscount = document.getElementById("cfgAllowDiscount").checked;
      state.settings.billing.prepaidEnabled = document.getElementById("cfgPrepaidEnabled").checked;
      state.settings.billing.gamePricingEnabled = document.getElementById("cfgGamePricing").checked;
      addAuditLog("تحديث إعدادات الحسابات", "تم حفظ إعدادات الحسابات", true);
      saveState();
      renderAll();
      showToast("تم حفظ إعدادات الحسابات");
    });

    document.getElementById("saveQrBtn")?.addEventListener("click", () => {
      state.settings.qr.enabled = document.getElementById("cfgQrEnabled").checked;
      addAuditLog("تحديث إعداد QR", state.settings.qr.enabled ? "تم التفعيل" : "تم الإيقاف", true);
      saveState();
      renderAll();
      showToast("تم حفظ إعداد QR");
    });

    document.getElementById("saveInvoiceBtn")?.addEventListener("click", () => {
      state.settings.invoice.customEnabled = document.getElementById("cfgInvCustom").checked;
      state.settings.invoice.shopName = document.getElementById("cfgShopName").value.trim() || "Ozil PS 2";
      state.settings.invoice.invoiceFooterNote = document.getElementById("cfgInvNote").value.trim();
      addAuditLog("تحديث تخصيص الفاتورة", state.settings.invoice.shopName, true);
      saveState();
      renderAll();
      showToast("تم حفظ بيانات الفاتورة");
    });

    document.getElementById("saveVenueBtn")?.addEventListener("click", () => {
      state.settings.venue.venueName = document.getElementById("cfgVenueName").value.trim();
      state.settings.venue.address = document.getElementById("cfgVenueAddr").value.trim();
      state.settings.venue.storeOrMapUrl = document.getElementById("cfgVenueUrl").value.trim();
      state.settings.venue.extraNotes = document.getElementById("cfgVenueExtraNotes").value.trim();

      const checkedFeats = [];
      document.querySelectorAll(".venue-feat-chk:checked").forEach((c) => checkedFeats.push(c.value));
      state.settings.venue.features = checkedFeats;

      const photoInput = document.getElementById("cfgVenuePhotoInput");
      const files = photoInput && photoInput.files ? Array.from(photoInput.files) : [];

      const finishVenueSave = () => {
        addAuditLog("تحديث بيانات المكان", state.settings.venue.venueName || "تم الحفظ", true);
        saveState();
        renderAll();
        showToast("تم حفظ بيانات وصور المكان");
      };

      if (files.length === 0) {
        finishVenueSave();
        return;
      }

      let processed = 0;
      files.slice(0, 4).forEach((f) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxDim = 720;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
              else { w = Math.round((w * maxDim) / h); h = maxDim; }
            }
            canvas.width = w;
            canvas.height = h;
            canvas.getContext("2d").drawImage(img, 0, 0, w, h);
            if (!Array.isArray(state.settings.venue.photos)) state.settings.venue.photos = [];
            state.settings.venue.photos.push(canvas.toDataURL("image/jpeg", 0.68));
            processed++;
            if (processed >= Math.min(files.length, 4)) finishVenueSave();
          };
          img.src = String(reader.result || "");
        };
        reader.readAsDataURL(f);
      });
    });
  }

  function removeVenuePhoto(idx) {
    if (!Array.isArray(state.settings.venue.photos)) return;
    state.settings.venue.photos.splice(idx, 1);
    saveState();
    renderAll();
    showToast("تم حذف الصورة");
  }

  function openEmployeeEditorModal(empId) {
    const existing = empId ? (state.employees || []).find((e) => e.id === empId) : null;
    openSubModal(`
      <div class="modal-header">
        <h3>${existing ? `تعديل موظف — ${existing.name}` : "إضافة موظف جديد"}</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">اسم الموظف</label>
          <input id="empEditName" class="input" placeholder="مثال: أحمد / عمر" value="${existing ? existing.name : ""}" />
        </div>
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">الدور</label>
          <select id="empEditRole" class="select">
            <option value="cashier" ${(!existing || existing.role === "cashier") ? "selected" : ""}>🛡️ كاشير</option>
            <option value="owner" ${(existing && existing.role === "owner") ? "selected" : ""}>👑 مالك</option>
          </select>
        </div>
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">الرقم السري للدخول (PIN)</label>
          <input id="empEditPin" class="input" placeholder="مثال: 1122" value="${existing ? existing.pin : ""}" />
        </div>
        <button type="button" class="btn btn-primary" id="saveEmpEditorBtn">حفظ الموظف</button>
      </div>
    `);

    document.getElementById("saveEmpEditorBtn").onclick = () => {
      const name = document.getElementById("empEditName").value.trim();
      const pin = document.getElementById("empEditPin").value.trim();
      const role = document.getElementById("empEditRole").value;
      if (!name || !pin) {
        showToast("يرجى كتابة الاسم والرقم السري");
        return;
      }
      if (existing) {
        existing.name = name;
        existing.pin = pin;
        existing.role = role;
                existing.branchId = role === "owner" ? "all" : (state.activeBranchId || "br-1");
if (existing.id === "emp-owner") state.profile.ownerName = name;
        if (existing.id === state.currentEmployeeId) {
          state.currentEmployeeName = name;
          try {
            const lk = JSON.parse(localStorage.getItem(SHOP_STORAGE_PREFIX + "CASHIER_LOCK") || "null");
            if (lk) {
              lk.name = name;
              localStorage.setItem(SHOP_STORAGE_PREFIX + "CASHIER_LOCK", JSON.stringify(lk));
            }
          } catch {}
        }
        addAuditLog("تعديل موظف", name, true);
      } else {
        state.employees.push({
          id: "emp-" + Date.now(),
          name,          branchId: role === "owner" ? "all" : (state.activeBranchId || "br-1"),

          role,
          pin,
          permissions: { ...state.settings.permissions }
        });
        addAuditLog("إضافة موظف جديد", name, true);
      }
      saveState();
      closeSubModal();
      renderAll();
      showToast("تم حفظ بيانات الموظف");
    };
  }

  function deleteEmployeeItem(empId) {
    if (empId === "emp-owner") return;
    const idx = (state.employees || []).findIndex((e) => e.id === empId);
    if (idx === -1) return;
    const removed = state.employees[idx];
    state.employees.splice(idx, 1);
    addAuditLog("حذف موظف", removed.name, true);
    saveState();
    renderAll();
    showToast(`تم حذف ${removed.name}`);
  }

   function selectThemePreset(presetId) {
    const preset = THEME_PRESETS.find((t) => t.id === presetId) || THEME_PRESETS[0];
    state.appearance.themeId = preset.id;
    state.appearance.primaryColor = preset.primary;
    state.appearance.primaryHoverColor = preset.hover;
    state.appearance.bgMain = preset.bgMain;
    state.appearance.bgSurface = preset.bgSurface;
    state.appearance.bgCard = preset.bgCard;
    state.appearance.bgInput = preset.bgInput;

    let clickStyle = document.getElementById("user-clicked-theme");
    if (!clickStyle) {
      clickStyle = document.createElement("style");
      clickStyle.id = "user-clicked-theme";
      document.head.appendChild(clickStyle);
    }
    clickStyle.textContent = `
      :root, html, body {
        --primary: ${preset.primary} !important;
        --primary-hover: ${preset.hover} !important;
        --bg-main: ${preset.bgMain} !important;
        --bg-surface: ${preset.bgSurface} !important;
        --bg-card: ${preset.bgCard} !important;
        --bg-input: ${preset.bgInput} !important;
      }
      body { background-color: ${preset.bgMain} !important; }
    `;

    const tc = document.getElementById("toastContainer");
    if (tc) tc.innerHTML = "";

    saveState();
    renderAll();
    showToast(`تم تغيير لون التطبيق إلى: ${preset.name}`);
  }


  function renderAlertsAndHeader() {
    applyThemeAndWallpaper();
    updateNetworkIndicator();

    const busyUnits = state.units.filter((u) => Boolean(u.session));
    const activeUnitsEl = document.getElementById("activeUnitsCount");
    if (activeUnitsEl) activeUnitsEl.textContent = String(busyUnits.length);

    const activeBr = state.branches.find((b) => b.id === state.activeBranchId) || state.branches[0];
    const brName = activeBr ? activeBr.name : "Ozil PS 2";
    const branchLabelEl = document.getElementById("activeBranchNameLabel");
    if (branchLabelEl) branchLabelEl.textContent = brName;

    const pageTitles = {
      home: "الرئيسية",
      manage_devices: "الأجهزة",
      manage_tables: "الترابيزات",
      manage_rooms: "الغرف",
      manage_cafe: "كافيه",
      buffet: "البوفيه والمخزون",
      shifts: "الشيفت",
      reports: "التقارير",
      audit: "سجل المراقبة",
      settings: "الإعدادات"
    };
    const pageIcons = {
      home: "home",
      manage_devices: "gamepad",
      manage_tables: "pingpong",
      manage_rooms: "room",
      manage_cafe: "cafe",
      buffet: "cart",
      shifts: "clock",
      reports: "chart",
      audit: "audit",
      settings: "settings"
    };
    const tabKey = state.activeMainTab || "home";
    const iconName = pageIcons[tabKey] || "home";
    const pageTitle = pageTitles[tabKey] || "الرئيسية";
    const topTitleEl = document.getElementById("topPageBranchTitle");
    if (topTitleEl) {
      if (topTitleEl.dataset.renderedTab !== tabKey || topTitleEl.dataset.renderedBranch !== brName) {
        topTitleEl.dataset.renderedTab = tabKey;
        topTitleEl.dataset.renderedBranch = brName;
        topTitleEl.title = `${pageTitle} — ${brName}`;
        topTitleEl.innerHTML = `<span class="cn-ico cn-ico-${iconName} top-page-anim-ico is-live" aria-hidden="true"></span><span style="overflow:hidden;text-overflow:ellipsis;">${brName}</span>`;
      }
    }

    const lastInvoice = getLastClosedInvoice();
    const floatingBtn = document.getElementById("floatingInvoiceBtn");
    if (floatingBtn) {
            if (lastInvoice) {

        floatingBtn.classList.remove("hidden");
        floatingBtn.innerHTML = `<span>🧾 الفاتورة</span><span class="floating-count">${lastInvoice.unitName || "✓"}</span>`;
        floatingBtn.onclick = () => openLastClosedInvoiceModal(lastInvoice);
      } else {
        floatingBtn.classList.add("hidden");
      }
    }

    const emp = getCurrentEmployee();
    const roleBadge = document.getElementById("activeRoleBadge");
    if (roleBadge) {
      roleBadge.textContent = emp ? `${emp.name} (${isOwner() ? "مالك" : "كاشير"})` : (isOwner() ? "المالك" : "كاشير");
    }

    const qrBtn = document.getElementById("btnQrInboxDrawer");
    const pendingQr = state.qrOrders.filter((o) => o.status === "pending").length;
    if (qrBtn) {
      if (state.settings.qr.enabled) {
        qrBtn.classList.remove("hidden");
        const pendingQrEl = document.getElementById("pendingQrCount");
        if (pendingQrEl) pendingQrEl.textContent = String(pendingQr);
      } else {
        qrBtn.classList.add("hidden");
      }
    }

    const expiredUnits = busyUnits.filter((u) => computeSessionBreakdown(u).isExpired);
    const alertArea = document.getElementById("alertBannerArea");
    if (alertArea) {
      if (expiredUnits.length > 0) {
        alertArea.innerHTML = expiredUnits
          .map(
            (u) => `
            <div class="alert-banner">
              <span>⏳ انتهى الوقت المحدد على <strong>${u.name}</strong></span>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-warn" onclick="window.openExtendTimeDialog('${u.id}')">+ تمديد</button>
                <button type="button" class="btn btn-primary" onclick="window.openSessionModal('${u.id}')">الفاتورة</button>
              </div>
            </div>
          `
          )
          .join("");
      } else {
        alertArea.innerHTML = "";
      }
    }

    document.querySelectorAll(".drawer-item").forEach((item) => {
      const sameView = item.dataset.view === state.activeMainTab;
      item.classList.toggle("active", sameView);
    });
  }

  function renderAll() {
  	try {
  const _lk = JSON.parse(localStorage.getItem(SHOP_STORAGE_PREFIX + "CASHIER_LOCK") || "null");
  if (_lk && _lk.id) {
    state.isLoggedIn = true;
    state.currentEmployeeId = _lk.id;
    state.currentRole = _lk.role;
    if (_lk.name) state.currentEmployeeName = _lk.name;
        if (_lk.branchId) state.activeBranchId = _lk.branchId;

  }
} catch {}

    renderAlertsAndHeader();
    if (!state.isLoggedIn) {
      openLoginModal(true, false);
    }
    const main = document.getElementById("mainContent");
    if (!main) return;
    if (state.activeMainTab === "home") renderHomeView(main);
    else if (state.activeMainTab.startsWith("manage_")) renderManageUnitsView(main, state.activeMainTab);
    else if (state.activeMainTab === "buffet") renderBuffetView(main);
    else if (state.activeMainTab === "shifts") renderShiftsView(main);
    else if (state.activeMainTab === "reports") renderReportsView(main);
    else if (state.activeMainTab === "audit") renderAuditView(main);
    else if (state.activeMainTab === "settings") renderSettingsView(main);
  }

  setInterval(() => {
    const now = Date.now();
    let needsBannerRefresh = false;

    state.units.forEach((u) => {
      if (!u.session) return;
      const bd = computeSessionBreakdown(u, now);
      const key = u.session.sessionKey || `${u.id}_${u.session.startedAt}_${u.session.fixedMinutes}`;

      if (
        bd.isFixed &&
        typeof bd.remainingFixedSec === "number" &&
        bd.remainingFixedSec <= 10 &&
        bd.remainingFixedSec > 0
      ) {
        if (!warnedTenSecSessions.has(key)) {
          warnedTenSecSessions.add(key);
          playTenSecLoudAlert(Math.min(10, bd.remainingFixedSec));
          showToast(`⏰ تنبيه: باقي 10 ثواني على انتهاء وقت ${u.name}!`);
        }
      }

      if (bd.isFixed && bd.isExpired && !expiredNotifiedSessions.has(key)) {
        expiredNotifiedSessions.add(key);
        showToast(`⏹️ انتهى الوقت المحدد على ${u.name} وتوقف العداد`);
        needsBannerRefresh = true;
      }

      const clockEl = document.querySelector(`.live-card-clock[data-unit-id="${u.id}"]`);
      if (clockEl) clockEl.textContent = formatClock(bd.displayElapsedSec);

      const hourglassEl = document.querySelector(`.live-card-hourglass[data-unit-id="${u.id}"]`);
      if (hourglassEl && bd.isFixed) {
        hourglassEl.textContent = `⏳ ${bd.remainingMinutesCeil} د`;
      }

      if (state.activeSessionUnitId === u.id) {
        const modalClock = document.getElementById("liveModalClock");
        const modalTotal = document.getElementById("liveModalTotalBadge");
        const modalRem = document.getElementById("liveModalRemainingBadge");
        const modalHg = document.getElementById("modalHourglassBadge");
        if (modalClock) modalClock.textContent = formatClock(bd.displayElapsedSec);
        if (modalTotal) modalTotal.textContent = `${formatMoney(bd.total)} ج.م`;
        if (modalRem) modalRem.textContent = `${formatMoney(bd.remainingDue)} ج.م`;
        if (modalHg && bd.isFixed) modalHg.textContent = `⏳ ${bd.remainingMinutesCeil} د`;
      }
    });

    if (needsBannerRefresh) {
      renderAlertsAndHeader();
    }
  }, 1000);

  document.getElementById("btnMenuDrawer")?.addEventListener("click", openDrawer);
  document.getElementById("btnCloseDrawer")?.addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);

  document.querySelectorAll(".drawer-item").forEach((item) => {
    item.addEventListener("click", () => {
      state.activeMainTab = item.dataset.view;
      if (item.dataset.filter) state.activeUnitFilter = item.dataset.filter;
      saveLocalAuth();
      closeDrawer();
      renderAll();
    });
  });

  document.getElementById("btnSwitchBranchModal")?.addEventListener("click", () => {
    closeDrawer();
    openLoginModal(false, true);
  });

  document.getElementById("btnLogoutSystem")?.addEventListener("click", logoutSystem);

  document.getElementById("btnRefreshApp")?.addEventListener("click", () => {
    if (!navigator.onLine) {
      updateNetworkIndicator("offline");
      showToast("أنت في وضع الأوفلاين — البيانات محفوظة محلياً");
      return;
    }
    pushToFirebase().then(() => pullFromFirebase(true));
    showToast("تم التحديث والمزامنة");
  });

  document.getElementById("btnQrInboxDrawer")?.addEventListener("click", () => {
    closeDrawer();
    openQrModal(null);
  });
    (function initOwnerClientsManager() {
    if (ACTIVE_SHOP_ID) return;
    const firstDrawerItem = document.querySelector(".drawer-item");
    const menuParent = firstDrawerItem ? firstDrawerItem.parentElement : null;
    if (!menuParent || document.getElementById("btnOwnerClientsDrawer")) return;

    const CLIENTS_KEY = "CNOPEL_OWNER_CLIENTS_V1";
    function loadClientsList() {
      try {
        const raw = localStorage.getItem(CLIENTS_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }
    function saveClientsList(arr) {
      try {
        localStorage.setItem(CLIENTS_KEY, JSON.stringify(arr));
      } catch (_) {}
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btnOwnerClientsDrawer";
    btn.className = firstDrawerItem.className;
    btn.style.cssText = "border-color:color-mix(in srgb, var(--primary) 45%, transparent);background:color-mix(in srgb, var(--primary) 14%, transparent);font-weight:800;";
    btn.innerHTML = "<span>👑 إدارة العملاء</span>";
    menuParent.appendChild(btn);

    function renderClientsModal() {
      const clients = loadClientsList();
      const baseUrl = window.location.origin + window.location.pathname;

      const listHtml = clients.length === 0
        ? `<div style="text-align:center;padding:22px 12px;color:var(--text-muted);font-size:0.86rem;background:var(--bg-card);border-radius:14px;">لا يوجد عملاء مضافون بعد — أضف أول عميل من الأعلى</div>`
        : clients.map((c, idx) => {
            const clientLink = `${baseUrl}?shop=${c.code}`;
            return `
              <div style="padding:12px 14px;border-radius:14px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:9px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <div>
                    <div style="font-weight:900;font-size:0.96rem;color:#fff;">${c.name}</div>
                    <div style="font-size:0.75rem;color:var(--text-muted);direction:ltr;text-align:right;margin-top:2px;">?shop=${c.code}</div>
                  </div>
                  <button type="button" data-del-client="${idx}" style="padding:6px 10px;border-radius:9px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.35);color:#fca5a5;font-weight:700;font-size:0.78rem;cursor:pointer;">حذف</button>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <button type="button" data-copy-link="${clientLink}" style="padding:9px;border-radius:10px;background:var(--bg-input);border:1px solid rgba(255,255,255,0.12);color:#fff;font-weight:800;font-size:0.8rem;cursor:pointer;">🔗 نسخ الرابط</button>
                  <a href="${clientLink}" target="_blank" rel="noopener" style="padding:9px;border-radius:10px;background:var(--primary);color:#fff;font-weight:800;font-size:0.8rem;text-align:center;text-decoration:none;">⚙️ فتح / الاشتراك</a>
                </div>
              </div>
            `;
          }).join("");

      openSubModal(`
        <div class="modal-header" style="margin-bottom:12px;">
          <div>
            <h3 style="margin:0;display:flex;align-items:center;gap:6px;">👑 إدارة العملاء</h3>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:3px;">خاصة بنسختك فقط — أنشئ روابط معزولة لعملائك</div>
          </div>
          <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
        </div>

        <div style="padding:12px;border-radius:14px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.08);margin-bottom:14px;display:flex;flex-direction:column;gap:9px;">
          <input id="newClientNameInp" type="text" placeholder="اسم العميل أو المحل (مثال: آدم - المحلة)"
            style="padding:11px 12px;border-radius:10px;background:#120f1e !important;border:1px solid rgba(255,255,255,0.16);color:#fff !important;font-weight:700;font-size:0.88rem;" />
          <div style="display:flex;gap:8px;">
            <input id="newClientCodeInp" type="text" placeholder="كود بالإنجليزي (مثال: adam1)"
              style="flex:1;padding:11px 12px;border-radius:10px;background:#120f1e !important;border:1px solid rgba(255,255,255,0.16);color:#fff !important;font-weight:700;font-size:0.88rem;direction:ltr;" />
            <button type="button" id="btnAddNewClient"
              style="padding:11px 16px;border-radius:10px;background:var(--primary);border:none;color:#fff;font-weight:900;font-size:0.88rem;cursor:pointer;white-space:nowrap;">+ إضافة</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;max-height:48vh;overflow-y:auto;">
          ${listHtml}
        </div>
      `);

      setTimeout(() => {
        const addBtn = document.getElementById("btnAddNewClient");
        if (addBtn) {
          addBtn.onclick = () => {
            const nameVal = (document.getElementById("newClientNameInp")?.value || "").trim();
            const rawCode = (document.getElementById("newClientCodeInp")?.value || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
            if (!nameVal || !rawCode) {
              showToast("اكتب اسم العميل والكود بالإنجليزي");
              return;
            }
            const current = loadClientsList();
            if (current.some((c) => c.code === rawCode)) {
              showToast("الكود ده مستخدم لعميل تاني، اختار كود مختلف");
              return;
            }
            current.unshift({ name: nameVal, code: rawCode, createdAt: Date.now() });
            saveClientsList(current);
            renderClientsModal();
            showToast(`تمت إضافة العميل: ${nameVal}`);
          };
        }

        document.querySelectorAll("[data-copy-link]").forEach((el) => {
          el.onclick = () => {
            const link = el.getAttribute("data-copy-link");
            if (navigator.clipboard && link) {
              navigator.clipboard.writeText(link);
              showToast("تم نسخ رابط العميل بنجاح");
            }
          };
        });

        document.querySelectorAll("[data-del-client]").forEach((el) => {
          el.onclick = () => {
            const idx = Number(el.getAttribute("data-del-client"));
            const current = loadClientsList();
            current.splice(idx, 1);
            saveClientsList(current);
            renderClientsModal();
            showToast("تم حذف العميل من القائمة");
          };
        });
      }, 30);
    }

    btn.onclick = () => {
      closeDrawer();
      renderClientsModal();
    };
  })();


  window.openSubModal = (html) => {
    document.getElementById("subModalBox").innerHTML = html;
    document.getElementById("subModal").classList.remove("hidden");
  };
  window.closeSubModal = () => document.getElementById("subModal").classList.add("hidden");
  window.closeLoginModal = closeLoginModal;
  window.navigateMainTab = (tab) => { state.activeMainTab = tab; saveLocalAuth(); renderAll(); };
  window.setUnitFilter = (cat) => { state.activeUnitFilter = cat; saveLocalAuth(); renderAll(); };
  window.setBuffetViewFilter = (cat) => { state.buffetCategoryFilter = cat; saveLocalAuth(); renderAll(); };
  window.setSettingsTab = (tabId) => { state.activeSettingsTab = tabId; saveLocalAuth(); renderAll(); };
  window.setShiftDateFilter = (d) => { state.shiftHistoryDateFilter = d; saveLocalAuth(); renderAll(); };
  window.setReportMode = (m) => { state.reportFilterMode = m; saveLocalAuth(); renderAll(); };
  window.selectThemePreset = selectThemePreset;
  window.renewClientSubscription = renewClientSubscription;
  window.openStartSessionModal = openStartSessionModal;
  window.closeStartSessionModal = closeStartSessionModal;
  window.setStartDraftField = setStartDraftField;
  window.confirmStartSessionFromModal = confirmStartSessionFromModal;
  window.startSession = startSession;
  window.openSessionModal = openSessionModal;
  window.closeSessionModal = closeSessionModal;
  window.switchSessionMode = switchSessionMode;
  window.addGameToSession = addGameToSession;
  window.openExtendTimeDialog = openExtendTimeDialog;
  window.openTransferDialog = openTransferDialog;
  window.openChangeTimeDialog = openChangeTimeDialog;
  window.openAddBuffetModal = openAddBuffetModal;
  window.closeAddBuffetModal = closeAddBuffetModal;
  window.setBuffetFilter = setBuffetFilter;
  window.pickBuffetProduct = pickBuffetProduct;
  window.changeSessionBuffetQty = changeSessionBuffetQty;
  window.removeSessionBuffetItem = removeSessionBuffetItem;
  window.openCurrentInvoiceModal = openCurrentInvoiceModal;
  window.closeCurrentInvoiceModal = closeCurrentInvoiceModal;
  window.setPaymentMethod = setPaymentMethod;
  window.confirmPaymentAndClose = confirmPaymentAndClose;
  window.cancelSession = cancelSession;
  window.openLastClosedInvoiceModal = openLastClosedInvoiceModal;
  window.closeLastClosedInvoiceModal = closeLastClosedInvoiceModal;
  window.openQrModal = openQrModal;
  window.closeQrModal = closeQrModal;
  window.approveQrOrder = approveQrOrder;
  window.rejectQrOrder = rejectQrOrder;
  window.openUnitEditorModal = openUnitEditorModal;
  window.toggleUnitMaintenance = toggleUnitMaintenance;
  window.deleteUnitItem = deleteUnitItem;
  window.deleteBuffetCatalogItem = deleteBuffetCatalogItem;
  window.openStockAdjustModal = openStockAdjustModal;
  window.openNewShift = openNewShift;
  window.closeCurrentShift = closeCurrentShift;
  window.openEmployeeEditorModal = openEmployeeEditorModal;
  window.deleteEmployeeItem = deleteEmployeeItem;
  window.removeVenuePhoto = removeVenuePhoto;
    
      function enforceRoleDrawerRules() {
    try {
      const drawer = document.getElementById("sideDrawer");
      const ownerMode = isOwner();

      const switchBranchBtn = document.getElementById("btnSwitchBranchModal");
      if (switchBranchBtn) {
        switchBranchBtn.style.display = ownerMode ? "" : "none";
      }

      if (!drawer) return;

      if (!ownerMode) {
        const drawerBody = drawer.querySelector(".drawer-body, .drawer-nav, nav") || drawer;
        if (drawerBody) {
          drawerBody.style.display = "flex";
          drawerBody.style.flexDirection = "column";
        }

        const navItems = Array.from(drawer.querySelectorAll(".drawer-item"));
        const permMap = {
          home: "page_home",
          reservations: "page_reservations",
          shifts: "page_shifts",
          devices: "page_devices",
          tables: "page_tables",
          rooms: "page_rooms",
          cafe: "page_cafe",
          buffet: "page_buffet",
          reports: "page_reports",
          audit: "page_audit",
          settings: "page_settings"
        };
        const orderMap = { home: "1", reservations: "2", shifts: "3" };

        navItems.forEach((item) => {
          const view = item.dataset.view || "";
          const permKey = permMap[view];
          const isDefaultCashierPage = view === "home" || view === "reservations" || view === "shifts";
          const allowed = isDefaultCashierPage || (permKey ? hasPerm(permKey) : false);
          item.style.display = allowed ? "" : "none";
          item.style.order = orderMap[view] || "50";
        });

        const logoutBtn = document.getElementById("btnLogoutSystem");
        if (logoutBtn) logoutBtn.style.order = "99";
      }
                  const shiftsNavBtn = drawer.querySelector('[data-view="shifts"]');
      if (shiftsNavBtn) {
        shiftsNavBtn.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          state.activeMainTab = "shifts";
          if (typeof closeDrawer === "function") closeDrawer();
          renderAll();
          setTimeout(() => {
            const mainEl = document.getElementById("mainContent");
            if (mainEl && typeof renderShiftsView === "function") {
              renderShiftsView(mainEl);
            }
          }, 10);
        };
      }


    } catch (_) {}
  }

  const _origRenderAllForDrawer = renderAll;
  renderAll = function () {
    _origRenderAllForDrawer();
    enforceRoleDrawerRules();
  };
   // === فتح صفحة الشيفت دائماً مع منع إغلاق شيفت شخص آخر ===
  function renderShiftsView(container) {
    const active = state.activeShift;
        const curName = (getCurrentEmployee().name || state.currentEmployeeName || "").trim();
    const isShiftOwner = Boolean(active && ((active.openedByEmpId && active.openedByEmpId === state.currentEmployeeId) || (active.openedByName && active.openedByName.trim() === curName)));


    const sc = state.settings.shiftConfig || {};
    const hideTotal = !isOwner() && (Boolean(sc.hideShiftTotalFromCashier) || !hasPerm("can_view_financials"));
    const hideInvs = !isOwner() && (Boolean(sc.hideShiftInvoicesFromCashier) || !hasPerm("can_view_financials"));
    const canClose = isShiftOwner;

    const canViewReports = isOwner() || hasPerm("page_reports") || hasPerm("can_view_financials");

    let activeBoxHtml = "";
    if (!active) {
      activeBoxHtml = `
        <div class="panel" style="text-align:center;padding:24px 16px;">
          <div style="font-size:1.05rem;font-weight:800;margin-bottom:4px;">⚫ لا يوجد شيفت مفتوح</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:16px;">اضغط للبدء والسماح بفتح الحجوزات</div>
          <button type="button" class="start-gradient-btn" style="width:100%;max-width:340px;padding:12px;font-size:0.95rem;" onclick="window.openNewShift()">▶ بدء الشيفت</button>
        </div>
      `;
    } else {
      const invoices = active.closedInvoices || [];
      const cashSum = roundMoney(invoices.filter(i => i.paymentMethod === "cash").reduce((s, i) => roundMoney(s + roundMoney(i.total)), 0));
      const instapaysSum = roundMoney(invoices.filter(i => i.paymentMethod === "instapay").reduce((s, i) => roundMoney(s + roundMoney(i.total)), 0));
      const totalSum = roundMoney(cashSum + instapaysSum);

      activeBoxHtml = `
        <div class="panel" style="border-color:rgba(74,222,128,0.45);">
                    <div class="panel-title">
            <div>
              <span style="color:#4ade80;">● شيفت مفتوح (${active.id})</span>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">المسؤول: <strong>${active.openedByName}</strong> • بدأ: ${formatTimeOnly(active.openedAt)}</div>
            </div>
            ${canClose ? "" : `<span class="unit-cat-pill">🔒 مقفول باسم ${active.openedByName}</span>`}
          </div>
          ${canClose
            ? `<button type="button" class="btn btn-danger" style="width:100%;max-width:340px;padding:12px;font-size:0.95rem;display:block;margin:12px auto 6px;" onclick="window.closeCurrentShift()">🔒 إغلاق الشيفت</button>`
            : ""}

          ${hideTotal ? `
            <div style="font-size:0.82rem;color:var(--text-muted);padding:6px 0;">
          
            </div>
          ` : `
            <div class="summary-line"><span>🧾 عدد الفواتير</span><strong>${invoices.length}</strong></div>
            <div class="summary-line"><span>💵 الكاش</span><strong style="color:#4ade80;">${formatMoney(cashSum)} ج.م</strong></div>
            <div class="summary-line"><span>📱 إنستاباي</span><strong style="color:#38bdf8;">${formatMoney(instapaysSum)} ج.م</strong></div>
            <div class="summary-line total"><span>إجمالي الشيفت</span><span>${formatMoney(totalSum)} ج.م</span></div>
          `}
          ${!hideInvs && invoices.length > 0 ? `
            <div style="margin-top:10px;border-top:1px dashed var(--border-subtle);padding-top:8px;">
              <div style="font-size:0.8rem;font-weight:800;margin-bottom:6px;">فواتير الشيفت:</div>
              ${invoices.map(inv => `
                <div class="buffet-item-row" style="font-size:0.82rem;">
                  <span>${inv.unitName} (${formatTimeOnly(inv.closedAt)})</span>
                  <strong>${hideTotal ? "••••" : `${formatMoney(inv.total)} ج.م`}</strong>
                </div>
              `).join("")}
            </div>
          ` : ""}
        </div>
      `;
    }

    if (!canViewReports) {
      container.innerHTML = activeBoxHtml;
      return;
    }

    const filterDate = state.shiftHistoryDateFilter || new Date().toISOString().slice(0, 10);
    const matchingShifts = (state.closedShiftsHistory || []).filter((sh) => {
      const shDate = (sh.dateIso || "").slice(0, 10);
      return !filterDate || shDate === filterDate;
    });

    const historyHtml = matchingShifts.length === 0
      ? `<div class="shifts-empty-state">لا توجد شيفتات لهذا اليوم</div>`
      : matchingShifts.map((sh) => `
          <div class="buffet-box" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${sh.id} • ${sh.openedByName}</strong>
              <strong style="color:#4ade80;">${hideTotal ? "••••" : `${formatMoney(sh.total)} ج.م`}</strong>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">
              📅 ${(sh.dateIso || "").slice(0, 10)} • ⏰ من ${formatTimeOnly(sh.openedAt)} إلى ${formatTimeOnly(sh.closedAt)} • (${sh.invoicesCount} فاتورة)
            </div>
            ${hideTotal ? "" : `
              <div style="font-size:0.78rem;margin-top:4px;">
                💵 كاش: <strong>${formatMoney(sh.cashSum)} ج.م</strong> • 📱 إنستاباي: <strong>${formatMoney(sh.instapaySum)} ج.م</strong>
              </div>
            `}
          </div>
        `).join("");

    container.innerHTML = `
      ${activeBoxHtml}
      <div class="shifts-history-header">
        <span class="shifts-history-title">سجل جميع الشيفتات</span>
        <input id="shiftHistoryDateInput" type="date" class="shift-date-pill" value="${filterDate}" />
      </div>
      ${historyHtml}
    `;

    document.getElementById("shiftHistoryDateInput")?.addEventListener("change", (e) => {
      state.shiftHistoryDateFilter = e.target.value;
      renderAll();
    });
  }


  // === نظام تبديل اللغة (عربي / English) الآمن ===
  const APP_LANG_KEY = "cnopel_ui_lang";
  let currentUiLang = localStorage.getItem(APP_LANG_KEY) || "ar";

  const AR_TO_EN_DICT = {
    "الرئيسية": "Home",
    "الحجوزات": "Reservations",
    "الشيفت": "Shifts",
    "الشيفتات": "Shifts",
    "الأجهزة": "Devices",
    "الطاولات": "Tables",
    "الغرف": "Rooms",
    "الكافيه": "Cafe",
    "البوفيه": "Buffet",
    "التقارير": "Reports",
    "السجل": "Audit Log",
    "سجل العمليات": "Audit Log",
    "الإعدادات": "Settings",
    "تبديل الفرع": "Switch Branch",
    "تسجيل خروج": "Logout",
    "خروج": "Logout",
    "عرض الفاتورة الحالية": "View Current Invoice",
    "تفاصيل اللعب": "Play Details",
    "إجمالي اللعب": "Total Play",
    "إجمالي البوفيه": "Total Buffet",
    "الإجمالي الكلي": "Grand Total",
    "المتبقي": "Remaining Due",
    "المدفوع": "Paid",
    "الخصم": "Discount",
    "كاش": "Cash",
    "إنستاباي": "InstaPay",
    "بدء شيفت جديد": "Start New Shift",
    "إغلاق الشيفت": "Close Shift",
    "لا يوجد شيفت مفتوح حالياً": "No Active Shift",
    "سجل جميع الشيفتات": "All Shifts History",
    "حفظ": "Save",
    "إلغاء": "Cancel",
    "تأكيد": "Confirm",
    "متاح": "Available",
    "مشغول": "Busy",
    "سنجل": "Single",
    "ملتي": "Multi",
    "مفتوح": "Open Time",
    "محدد": "Fixed Time",
    "أضف بوفيه": "Add Buffet",
    "إنهاء الجلسة": "End Session"
  };

  function applyLanguageSystem() {
    try {
      const isEn = currentUiLang === "en";
      document.documentElement.lang = isEn ? "en" : "ar";
      document.documentElement.dir = isEn ? "ltr" : "rtl";

      // 1. إضافة أو تحديث زر اللغة في القائمة الجانبية (بجانب الإعدادات / قبل الخروج)
      const drawer = document.getElementById("sideDrawer");
      if (drawer) {
        let langBtn = document.getElementById("btnToggleUiLang");
        if (!langBtn) {
          langBtn = document.createElement("button");
          langBtn.id = "btnToggleUiLang";
          langBtn.type = "button";
          langBtn.className = "drawer-item";
          langBtn.style.order = "90";
          langBtn.onclick = function () {
            currentUiLang = currentUiLang === "ar" ? "en" : "ar";
            localStorage.setItem(APP_LANG_KEY, currentUiLang);
            renderAll();
          };
          const logoutBtn = document.getElementById("btnLogoutSystem");
          if (logoutBtn && logoutBtn.parentNode) {
            logoutBtn.parentNode.insertBefore(langBtn, logoutBtn);
          } else {
            drawer.appendChild(langBtn);
          }
        }
        langBtn.innerHTML = isEn ? "🌐 اللغة: عربي" : "🌐 Language: English";
      }

      // 2. ترجمة النصوص في الواجهة بأمان بدون المساس بالبيانات أو المدخلات
            if (isEn) {
        requestAnimationFrame(() => {
          const targets = [
            document.getElementById("sideDrawer"),
            document.getElementById("mainContent"),
            document.querySelector(".top-bar")
          ].filter(Boolean);

          targets.forEach((root) => {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
            let node;
            while ((node = walker.nextNode())) {
              const trimmed = node.nodeValue.trim();
              if (trimmed && AR_TO_EN_DICT[trimmed]) {
                node.nodeValue = node.nodeValue.replace(trimmed, AR_TO_EN_DICT[trimmed]);
              }
            }
          });
        });
      }

    } catch (_) {}
  }

  const _origRenderAllWithLang = renderAll;
  renderAll = function () {
    _origRenderAllWithLang();
    applyLanguageSystem();
  };
// ===== تحديثات: فصل الفروع محلياً + حفظ الثيم السريع + فواصل الرئيسية =====
(() => {
  

    // 4. تقسيم الرئيسية بفواصل وعناوين صغيرة عند اختيار "الكل" (الأجهزة -> الغرف -> الترابيزات -> الكافيه)
  if (typeof renderHomeView === "function") {
    const _prevRenderHomeView = renderHomeView;
    renderHomeView = function (container) {
      _prevRenderHomeView(container);
      try {
        if (state && state.appearance) {
          localStorage.setItem("CNOPEL_ACTIVE_THEME_NOW", JSON.stringify(state.appearance));
        }
      } catch {}

      if (ui.homeFilter !== "الكل" || !container) return;
      const grid = container.querySelector(".units-grid");
      if (!grid) return;

      const cards = Array.from(grid.querySelectorAll(".unit-card"));
      if (cards.length === 0) return;

      const isRoom = (t) => /غرف/i.test(t);
      const isTable = (t) => /ترابيز|بينج|بنج|بلياردو/i.test(t);
      const isCafe = (t) => /كافيه|طاول/i.test(t);

      const groups = [
        { title: "🎮 الأجهزة", items: [] },
        { title: "🛋️ الغرف", items: [] },
        { title: "🏓 الترابيزات", items: [] },
        { title: "☕ كافيه", items: [] }
      ];

      cards.forEach((card) => {
        const badgeText = (card.querySelector(".unit-type-badge, .unit-badge, .pill")?.textContent || card.textContent || "");
        if (isRoom(badgeText)) groups[1].items.push(card);
        else if (isTable(badgeText)) groups[2].items.push(card);
        else if (isCafe(badgeText)) groups[3].items.push(card);
        else groups[0].items.push(card);
      });

      const activeGroups = groups.filter((g) => g.items.length > 0);
      if (activeGroups.length <= 1) return;

      const wrapper = document.createElement("div");
      activeGroups.forEach((g) => {
        const divider = document.createElement("div");
        divider.className = "home-group-divider";
        divider.innerHTML = `<span>${g.title}</span><span class="home-group-count">${g.items.length}</span>`;
        wrapper.appendChild(divider);

        const subGrid = document.createElement("div");
        subGrid.className = "units-grid";
        g.items.forEach((c) => subGrid.appendChild(c));
        wrapper.appendChild(subGrid);
      });

      grid.replaceWith(wrapper);
    };
  }
})();
      document.addEventListener("click", function (e) {
        const clickedBtn = e.target.closest("button");
    const isModeBtn = clickedBtn && clickedBtn.closest("#sessionModal") && /سنجل|ملتي/.test(clickedBtn.textContent);
    const btn = e.target.closest("#confirmPickBuffetQtyBtn, #sessionBuffetList button") || (isModeBtn ? clickedBtn : null);

    if (!btn) return;
    const uid = state.activeSessionUnitId;
    if (!uid) return;
    setTimeout(function () {
      try { closeAddBuffetModal(); } catch (err) {}
      const closeX = document.querySelector("#sessionModal .close-btn, #sessionModal [id*='close' i], #closeSessionModalBtn");
      if (closeX) closeX.click();
      setTimeout(function () {
        openSessionModal(uid);
        renderAll();
      }, 60);
    }, 50);
  }, false);

// === إخفاء نظام الشيفتات بالكامل من القائمة والصفحة عند إيقافه ===
(() => {
  const _baseRenderAll = renderAll;
  renderAll = function () {
    _baseRenderAll();

    const reqShift = Boolean(state.settings?.shiftConfig?.requireShiftEnabled);
    const hasActiveShift = Boolean(state.activeShift);
    const showShiftUI = reqShift || hasActiveShift;

    // 1. إخفاء زر الشيفت من القائمة الجانبية تماماً عند إيقاف النظام
    const shiftBtn = document.querySelector('#sideDrawer [data-view="shifts"], .drawer-item[data-view="shifts"]');
    if (shiftBtn) {
      shiftBtn.style.setProperty("display", showShiftUI ? "" : "none", "important");
    }

    // 2. لو المستخدم فاتح صفحة الشيفت والنظام مقفول -> إخفاء كارت "بدء الشيفت"
    if (state.activeMainTab === "shifts" && !showShiftUI) {
      const mainEl = document.getElementById("mainContent");
      const startBtn = mainEl?.querySelector('button[onclick*="openNewShift"]');
      if (startBtn) {
        const card = startBtn.closest(".panel");
        if (card) card.remove();
      }
    }
  };
})();
// === إخفاء نظام الشيفتات نهائياً من القائمة والصفحة ومنع رجوعه ===
(() => {
  function syncShiftVisibilityNow() {
    const reqShift = Boolean(state.settings?.shiftConfig?.requireShiftEnabled);
    const hasActiveShift = Boolean(state.activeShift);
    const showShiftUI = reqShift || hasActiveShift;

    const shiftBtn = document.querySelector('#sideDrawer [data-view="shifts"], .drawer-item[data-view="shifts"]');
    if (shiftBtn) {
      shiftBtn.style.setProperty("display", showShiftUI ? "" : "none", "important");
    }

    if (state.activeMainTab === "shifts" && !showShiftUI) {
      state.activeMainTab = "home";
      renderAll();
    }
  }

  const _baseRenderAll = renderAll;
  renderAll = function () {
    _baseRenderAll();
    syncShiftVisibilityNow();
  };

  document.getElementById("btnMenuDrawer")?.addEventListener("click", syncShiftVisibilityNow);
  setInterval(syncShiftVisibilityNow, 800);
})();
const __notifiedQrIds = new Set();
  const __handledQrIds = new Set();

  window.__cnShowToast = showToast;
  window.__cnQrBridge = {
    getContext() {
      const brId = state.activeBranchId || "br-1";
      const brObj = (state.branches || []).find((b) => b.id === brId);
      (state.qrOrders || []).forEach((o) => {
        if (o && o.id && o.status !== "pending") __handledQrIds.add(o.id);
      });
      return {
        baseDb: BASE_DB_ROOT,
        shopId: ACTIVE_SHOP_ID,
        branchId: brId,
        branchName: (brObj && brObj.name) || (state.profile && state.profile.businessName) || "C.Nopel",
        qrEnabled: Boolean(state.settings && state.settings.qr && state.settings.qr.enabled),
        units: state.units || [],
        pendingCount: (state.qrOrders || []).filter((o) => o.status === "pending").length,
        orders: state.qrOrders || []
      };
    },
    ingestInboxOrders(list) {
      if (!Array.isArray(list)) return 0;
      if (!Array.isArray(state.qrOrders)) state.qrOrders = [];
      const existingMap = new Map(state.qrOrders.map((o) => [o.id, o]));
      let addedNew = 0;
      let freshBell = 0;
      list.forEach((ord) => {
        if (!ord || !ord.id || ord.status !== "pending") return;
        if (__handledQrIds.has(ord.id)) return;
        if (!existingMap.has(ord.id)) {
          state.qrOrders.unshift(ord);
          addedNew++;
          if (!__notifiedQrIds.has(ord.id)) {
            __notifiedQrIds.add(ord.id);
            freshBell++;
          }
        }
      });
      if (addedNew > 0) {
        if (state.qrOrders.length > 80) state.qrOrders.length = 80;
        renderAlertsAndHeader();
        if (freshBell > 0 && typeof window.__onNewQrOrderArrived === "function") {
          window.__onNewQrOrderArrived(freshBell);
        }
      }
      return addedNew;
    }
  };

renderAll();
hydrateFromIndexedDB();
})();
