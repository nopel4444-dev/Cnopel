(() => {
  const DB_ROOT = ["https://", "cnopel-default-rtdb", ".firebaseio.com"].join("");
  const STORAGE_KEY = "CNOPEL_SYSTEM_STATE_V8";
  const LOCAL_AUTH_KEY = "CNOPEL_LOCAL_AUTH_V8";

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
    page_devices: false,
    page_tables: false,
    page_rooms: false,
    page_cafe: true,
    page_buffet: true,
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
    can_close_shift: false,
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
    const darken = (factor) => {
      const nr = Math.max(0, Math.round(r * factor));
      const ng = Math.max(0, Math.round(g * factor));
      const nb = Math.max(0, Math.round(b * factor));
      return "#" + [nr, ng, nb].map(x => x.toString(16).padStart(2, "0")).join("");
    };
    return {
      hover: darken(0.82),
      bgMain: mix(0.08),
      bgSurface: mix(0.14),
      bgCard: mix(0.19),
      bgInput: mix(0.11)
    };
  }

  function stableStringify(obj) {
    if (obj === null || obj === undefined) return "null";
    if (typeof obj !== "object") return JSON.stringify(obj);
    if (Array.isArray(obj)) {
      return "[" + obj.map(stableStringify).join(",") + "]";
    }
    const keys = Object.keys(obj).sort();
    return "{" + keys.map(k => JSON.stringify(k) + ":" + stableStringify(obj[k])).join(",") + "}";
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
      businessName: "Ozil PS 2",
      whatsappPhone: ""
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
        hideShiftInvoicesFromCashier: false,
        autoWhatsappShiftReport: true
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
      { id: "pp-2", name: "اندومي ومشاريب بدون اجهزة", category: "بينج بونج", psModel: "", singleRate: 0, multiRate: 0, gameRate: 0, maintenance: false, session: null },
      { id: "pp-3", name: "كارت النت", category: "بينج بونج", psModel: "", singleRate: 10, multiRate: 10, gameRate: 10, maintenance: false, session: null },
      { id: "bl-1", name: "بلياردو 1", category: "بلياردو", psModel: "", singleRate: 30, multiRate: 30, gameRate: 20, maintenance: false, session: null },
      { id: "rm-1", name: "غرفة VIP 1", category: "غرف", psModel: "", singleRate: 40, multiRate: 60, gameRate: 30, maintenance: false, session: null },
      { id: "cf-1", name: "طاولة كافيه 1", category: "كافيه", psModel: "", singleRate: 0, multiRate: 0, gameRate: 0, maintenance: false, session: null }
    ],

    buffetCatalog: [
      { id: "b1", name: "اندومي صغير", price: 15, category: "وجبات", stock: 12 },
      { id: "b2", name: "اندومي كبير", price: 20, category: "وجبات", stock: 8 },
      { id: "b3", name: "بطاطس بانيه", price: 30, category: "وجبات", stock: 5 },
      { id: "b4", name: "رز بلبن", price: 20, category: "أخرى", stock: 0 },
      { id: "b5", name: "شاي", price: 10, category: "مشروبات", stock: 25 },
      { id: "b6", name: "قهوة", price: 20, category: "مشروبات", stock: 15 },
      { id: "b7", name: "كارت نت صغير", price: 5, category: "أخرى", stock: 14 },
      { id: "b8", name: "كارت نت كبير", price: 10, category: "أخرى", stock: 9 },
      { id: "b9", name: "كولا بلاستيك صغير", price: 10, category: "مشروبات", stock: 0 }
    ],

    qrOrders: [],
    activeShift: null,
    unshiftedInvoices: [],
    closedShiftsHistory: [],
    auditLogs: [],
    lastClosedInvoice: null,
    pendingCloudPush: false,
    localUpdatedAt: 0
  };

  let state = loadState();
  let lastCloudHash = "";
  let isPushingCloud = false;
  let isPullingCloud = false;
  let consecutiveFailCount = 0;
  let lastLocalMutationTs = 0;
  let pendingPushTimer = null;
  let activeBuffetPickUnitId = null;
  let activeBuffetPickProdId = null;
  let activeBuffetPickQty = 1;
  let lastClosedInvoiceSession = state.lastClosedInvoice || null;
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
    merged.pendingCloudPush = Boolean(parsed.pendingCloudPush);
    merged.localUpdatedAt = Number(parsed.localUpdatedAt || 0);
    if (merged.lastClosedInvoice) {
      lastClosedInvoiceSession = merged.lastClosedInvoice;
    }
    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const base = raw ? mergeLoadedState(JSON.parse(raw)) : structuredClone(DEFAULT_STATE);
      const authRaw = localStorage.getItem(LOCAL_AUTH_KEY);
      if (authRaw) {
        const auth = JSON.parse(authRaw);
        base.isLoggedIn = Boolean(auth.isLoggedIn);
        if (auth.currentRole) base.currentRole = auth.currentRole;
        if (auth.currentEmployeeId) base.currentEmployeeId = auth.currentEmployeeId;
        if (auth.activeBranchId) base.activeBranchId = auth.activeBranchId;
      }
      return base;
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveLocalAuth() {
    try {
      localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify({
        isLoggedIn: state.isLoggedIn,
        currentRole: state.currentRole,
        currentEmployeeId: state.currentEmployeeId,
        activeBranchId: state.activeBranchId
      }));
    } catch {}
  }

  function buildSyncFingerprint(data) {
    return stableStringify({
      editionMode: data.editionMode || "owner_system",
      branches: data.branches || [],
      subscription: data.subscription || {},
      units: (data.units || []).map(u => ({
        id: u.id,
        name: u.name,
        category: u.category,
        psModel: u.psModel || "",
        singleRate: u.singleRate || 0,
        multiRate: u.multiRate || 0,
        gameRate: u.gameRate || 0,
        maintenance: Boolean(u.maintenance),
        session: u.session || null
      })),
      buffetCatalog: data.buffetCatalog || [],
      qrOrders: data.qrOrders || [],
      activeShift: data.activeShift || null,
      unshiftedInvoices: data.unshiftedInvoices || [],
      closedShiftsHistory: data.closedShiftsHistory || [],
      employees: data.employees || [],
      profile: data.profile || {},
      settings: data.settings || {},
      appearance: data.appearance || {},
      lastClosedInvoice: data.lastClosedInvoice || null
    });
  }

  function getSharedCloudPayload() {
    const { pendingCloudPush, ...restState } = state;
    return {
      updatedAt: Number(restState.localUpdatedAt || Date.now()),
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

    const isActuallyOffline = !navigator.onLine || (status === "offline" && consecutiveFailCount >= 4);
    if (isActuallyOffline) {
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}

    if (!navigator.onLine) {
      consecutiveFailCount = 4;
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
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    try {
      const branchKey = state.activeBranchId || "br-1";
      const payload = getSharedCloudPayload();
      lastCloudHash = buildSyncFingerprint(payload);
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${branchKey}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      if (!res.ok) throw new Error("Sync failed");
      consecutiveFailCount = 0;
      state.pendingCloudPush = false;
      lastLocalMutationTs = Date.now();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {}
      updateNetworkIndicator("online");
      return true;
    } catch {
      consecutiveFailCount += 1;
      state.pendingCloudPush = true;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {}
      updateNetworkIndicator(consecutiveFailCount >= 4 ? "offline" : "online");
      return false;
    } finally {
      clearTimeout(timeoutId);
      isPushingCloud = false;
    }
  }

  async function pullFromFirebase(forceRender = false) {
    if (!navigator.onLine) {
      consecutiveFailCount = 4;
      updateNetworkIndicator("offline");
      return;
    }
    if (isPushingCloud || isPullingCloud) return;
    if (state.pendingCloudPush) {
      await pushToFirebase();
      return;
    }
    if (!forceRender && Date.now() - lastLocalMutationTs < 3500) return;

    isPullingCloud = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    try {
      const branchKey = state.activeBranchId || "br-1";
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${branchKey}.json?t=${Date.now()}`, {
        cache: "no-store",
        signal: controller.signal
      });
      if (!res.ok) return;
      const cloud = await res.json();
      consecutiveFailCount = 0;
      updateNetworkIndicator("online");
      if (!cloud || !Array.isArray(cloud.units)) {
        await pushToFirebase();
        return;
      }
      if (isPushingCloud || state.pendingCloudPush) {
        return;
      }
      if (!forceRender && Date.now() - lastLocalMutationTs < 3500) {
        return;
      }
      const incomingHash = buildSyncFingerprint(cloud);
      if (!lastCloudHash) {
        lastCloudHash = buildSyncFingerprint(state);
      }
      if (incomingHash !== lastCloudHash) {
        lastCloudHash = incomingHash;
        const keepLoggedIn = state.isLoggedIn;
        const keepRole = state.currentRole;
        const keepEmpId = state.currentEmployeeId;
        const keepTab = state.activeMainTab;
        const keepFilter = state.activeUnitFilter;
        const keepSettingsTab = state.activeSettingsTab;
        const keepModalUnit = state.activeSessionUnitId;
        const keepPay = state.selectedPaymentMethod;
        const keepBranch = state.activeBranchId;

        state = mergeLoadedState({
          ...cloud,
          lastClosedInvoice: cloud.lastClosedInvoice || lastClosedInvoiceSession || null,
          pendingCloudPush: false,
          isLoggedIn: keepLoggedIn,
          currentRole: keepRole,
          currentEmployeeId: keepEmpId,
          activeMainTab: keepTab,
          activeUnitFilter: keepFilter,
          activeSettingsTab: keepSettingsTab,
          activeSessionUnitId: keepModalUnit,
          selectedPaymentMethod: keepPay,
          activeBranchId: keepBranch
        });
        if (state.lastClosedInvoice) {
          lastClosedInvoiceSession = state.lastClosedInvoice;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        renderAll();
        if (state.activeSessionUnitId) {
          const u = state.units.find((x) => x.id === state.activeSessionUnitId);
          if (u && u.session) openSessionModal(u.id);
          else closeSessionModal();
        }
      } else if (forceRender) {
        renderAll();
      }
    } catch {
      consecutiveFailCount += 1;
      if (consecutiveFailCount >= 4) {
        updateNetworkIndicator("offline");
      }
    } finally {
      clearTimeout(timeoutId);
      isPullingCloud = false;
    }
  }

  function saveState() {
    lastLocalMutationTs = Date.now();
    state.localUpdatedAt = lastLocalMutationTs;
    state.pendingCloudPush = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    saveLocalAuth();
    updateNetworkIndicator();
    if (pendingPushTimer) clearTimeout(pendingPushTimer);
    pendingPushTimer = setTimeout(() => {
      pendingPushTimer = null;
      pushToFirebase();
    }, 100);
  }

  window.addEventListener("online", () => {
    consecutiveFailCount = 0;
    updateNetworkIndicator("online");
    pushToFirebase().then((pushed) => {
      if (pushed) showToast("عاد الاتصال — تم رفع البيانات ومزامنتها تلقائياً");
      pullFromFirebase(true);
    });
  });

  window.addEventListener("offline", () => {
    consecutiveFailCount = 4;
    updateNetworkIndicator("offline");
    showToast("انقطع الإنترنت — البرنامج يعمل محلياً وسيتم رفع كل العمليات فور عودة النت");
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && navigator.onLine) {
      if (state.pendingCloudPush) {
        pushToFirebase().then(() => pullFromFirebase(false));
      } else {
        pullFromFirebase(false);
      }
    }
  });

  setInterval(() => {
    if (navigator.onLine) {
      if (state.pendingCloudPush && !isPushingCloud) {
        pushToFirebase();
      } else if (!isPushingCloud && !isPullingCloud) {
        pullFromFirebase(false);
      }
    }
  }, 2500);

  setTimeout(() => {
    if (navigator.onLine) {
      if (state.pendingCloudPush) {
        pushToFirebase().then(() => pullFromFirebase(true));
      } else {
        pullFromFirebase(false);
      }
    } else {
      updateNetworkIndicator("offline");
    }
  }, 200);

  function getCurrentEmployee() {
    return (state.employees || []).find((e) => e.id === state.currentEmployeeId) || state.employees[0] || {
      id: "emp-owner",
      name: state.profile.ownerName || "المالك",
      role: "owner",
      permissions: { ...DEFAULT_PERMISSIONS }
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
    if (isFixed && stopAtFixedEnd) {
      billableTotalSec = Math.min(rawElapsedSec, fixedSec);
    }

    const displayElapsedSec = (isFixed && stopAtFixedEnd)
      ? Math.min(rawElapsedSec, fixedSec)
      : rawElapsedSec;

    const effectiveEndTs = (isFixed && stopAtFixedEnd)
      ? Math.min(nowTs, s.startedAt + fixedSec * 1000)
      : nowTs;

    let rawTimeCost = 0;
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
      if (ratePerHour > 0) {
        rawTimeCost = roundMoney(rawTimeCost + (durSec / 3600) * ratePerHour);
      }
    }

    const timeCost = roundTimeAmount(rawTimeCost);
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
      elapsedSec: rawElapsedSec,
      displayElapsedSec,
      billableSec: billableTotalSec,
      isFixed,
      fixedSec,
      remainingFixedSec,
      remainingMinutesCeil,
      isExpired,
      timeCost,
      gameCount,
      gameCost,
      buffetCost,
      discount,
      prepaidAmount,
      subtotal,
      total,
      remainingDue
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
    const quickAdd = new Array(10, 15, 30, 60);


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

    const bd = computeSessionBreakdown(sourceUnit);
    openSubModal(`
      <div class="modal-header">
        <h3>تأكيد نقل الحجز</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <p style="margin-bottom:10px;font-size:0.88rem;">
        نقل الجلسة من <strong>${sourceUnit.name}</strong> (المدة: ${formatClock(bd.displayElapsedSec)} — الإجمالي: <strong>${formatMoney(bd.total)} ج.م</strong>).
      </p>
      <label style="display:block;font-weight:700;margin-bottom:6px;">اختر الجهاز / الترابيزة الجديدة:</label>
      <select id="transferTargetSelect" class="select" style="margin-bottom:14px;">
        ${freeUnits.map((u) => `<option value="${u.id}">${u.name} (${getUnitDisplayBadge(u)})</option>`).join("")}
      </select>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button type="button" class="btn" onclick="window.closeSubModal()">إلغاء</button>
        <button type="button" class="btn btn-primary" id="confirmTransferBtn">تأكيد نقل الجلسة</button>
      </div>
    `);

    document.getElementById("confirmTransferBtn").onclick = () => {
      const targetId = document.getElementById("transferTargetSelect").value;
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

    const presets = [
      { label: "10 د", mins: 10 },
      { label: "15 د", mins: 15 },
      { label: "20 د", mins: 20 },
      { label: "30 د", mins: 30 },
      { label: "60 د", mins: 60 },
      { label: "90 د", mins: 90 },
      { label: "120 د", mins: 120 }
    ];

    const initialFixed = Number(s.fixedMinutes || 60) > 0 ? Number(s.fixedMinutes) : 60;

    openSubModal(`
      <div class="modal-header">
        <h3>تغيير الوقت — ${unit.name}</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:6px;">نوع الوقت</label>
      <select id="changeTimeType" class="select" style="margin-bottom:10px;">
        <option value="open" ${s.timeType === "open" ? "selected" : ""}>⏱️ وقت مفتوح</option>
        <option value="fixed" ${s.timeType === "fixed" ? "selected" : ""}>⏳ وقت محدد (بالدقائق)</option>
      </select>
      <div id="fixedMinutesBox" class="${s.timeType === "fixed" ? "" : "hidden"}" style="margin-bottom:12px;">
        <div class="duration-presets-grid">
          ${presets.map(p => `<button type="button" class="dur-preset-btn" data-set-mins="${p.mins}">${p.label}</button>`).join("")}
        </div>
        <label style="display:block;font-weight:700;margin-bottom:6px;">المدة المحددة (دقيقة)</label>
        <input id="changeFixedMinutes" type="number" min="1" step="1" class="input" value="${initialFixed}" />
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button type="button" class="btn" onclick="window.closeSubModal()">إلغاء</button>
        <button type="button" class="btn btn-primary" id="saveTimeChangeBtn">حفظ الوقت</button>
      </div>
    `);

    const sel = document.getElementById("changeTimeType");
    const fixedInp = document.getElementById("changeFixedMinutes");

    sel.onchange = () => {
      document.getElementById("fixedMinutesBox").classList.toggle("hidden", sel.value !== "fixed");
    };

    document.querySelectorAll("[data-set-mins]").forEach((btn) => {
      btn.onclick = () => {
        if (fixedInp) fixedInp.value = String(Number(btn.dataset.setMins));
      };
    });

    document.getElementById("saveTimeChangeBtn").onclick = () => {
      s.timeType = sel.value;
      if (sel.value === "fixed") {
        const rawMins = parseInt(fixedInp ? fixedInp.value : "60", 10);
        s.fixedMinutes = Number.isFinite(rawMins) && rawMins > 0 ? rawMins : 60;
      } else {
        s.fixedMinutes = 0;
      }

      if (s.sessionKey) {
        warnedTenSecSessions.delete(s.sessionKey);
        expiredNotifiedSessions.delete(s.sessionKey);
      }

      addAuditLog("تغيير وقت الجلسة", `${unit.name} (${s.timeType === "fixed" ? s.fixedMinutes + " دقيقة" : "مفتوح"})`, true);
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
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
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
          <h3>🧾 فاتورة ${inv.unitName || "آخر جهاز"}</h3>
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
        <div style="font-size:0.9rem;color:#60a5fa;font-weight:800;margin-top:2px;">${inv.unitName || ""}</div>
      </div>

      <div class="invoice-summary-box">
        <div class="summary-line"><span>وقت اللعب</span><strong>${elapsedText}</strong></div>
        <div class="summary-line"><span>تكلفة اللعب</span><strong>${formatMoney(playCost)} ج.م</strong></div>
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
        ? `<div style="color:var(--text-muted);font-size:0.86rem;padding:6px 0;">لا يوجد بوفيه بعد</div>`
        : s.buffetItems
            .map((item) => {
              const lineTotal = roundMoney(roundMoney(item.price) * Number(item.qty || 0));
              return `
                <div class="buffet-item-row">
                  <div>
                    <strong>${item.name}</strong>
                    <div style="font-size:0.78rem;color:var(--text-muted);">${item.qty} × ${formatMoney(item.price)} ج.م = ${formatMoney(lineTotal)} ج.م</div>
                  </div>
                  <div style="display:flex;gap:5px;">
                    <button type="button" class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', 1)">+</button>
                    ${
                      item.qty > 1
                        ? `<button type="button" class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', -1)">-</button>`
                        : ""
                    }
                    <button type="button" class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.removeSessionBuffetItem('${unit.id}', '${item.id}')">✕</button>
                  </div>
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
        ? `<div style="color:var(--text-muted);font-size:0.86rem;">لا يوجد بوفيه مضاف</div>`
        : s.buffetItems
            .map(
              (item) => `
              <div class="buffet-item-row">
                <div><strong>${item.name}</strong> × ${item.qty}</div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <strong>${formatMoney(roundMoney(roundMoney(item.price) * Number(item.qty || 0)))} ج.م</strong>
                  <button type="button" class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', 1);window.openCurrentInvoiceModal('${unit.id}')">+</button>
                  <button type="button" class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', -1);window.openCurrentInvoiceModal('${unit.id}')">-</button>
                </div>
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
        <div class="summary-line">
          <span>${unit.name} — ${s.mode === "multi" ? "👥👥" : "👥"} (${formatMinutesHuman(bd.billableSec)})</span>
          <strong>${formatMoney(bd.timeCost)} ج.م</strong>
        </div>
        ${
          bd.gameCount > 0
            ? `<div class="summary-line"><span>ألعاب (${bd.gameCount} جيم)</span><strong>${formatMoney(bd.gameCost)} ج.م</strong></div>`
            : ""
        }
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
        <div class="summary-line total"><span>المطلوب تحصيله</span><span>${formatMoney(bd.remainingDue)} ج.م</span></div>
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

        grid.style.display = "block";
        grid.innerHTML = `
          <div class="buffet-box" style="padding:18px;text-align:center;margin:8px 0;">
            <div style="font-size:1.15rem;font-weight:800;margin-bottom:4px;">${prod.name}</div>
            <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:14px;">${formatMoney(prod.price)} ج.م × الكمية</div>

            <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:14px;">
              <button type="button" class="btn" id="pickQtyPlusBtn" style="width:44px;height:44px;font-size:1.25rem;font-weight:800;">+</button>
              <div style="min-width:96px;padding:10px 16px;border-radius:12px;background:var(--bg-input);border:1px solid var(--border-strong);font-size:1.1rem;font-weight:800;">
                ${activeBuffetPickQty}
              </div>
              <button type="button" class="btn" id="pickQtyMinusBtn" style="width:44px;height:44px;font-size:1.25rem;font-weight:800;">-</button>
            </div>

            <div style="font-size:0.96rem;font-weight:800;color:#60a5fa;margin-bottom:16px;">
              الإجمالي: ${formatMoney(lineTotal)} ج.م
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <button type="button" class="btn btn-primary" id="confirmPickBuffetQtyBtn">✅ إضافة ${activeBuffetPickQty}</button>
              <button type="button" class="btn" id="cancelPickBuffetQtyBtn">إلغاء</button>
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
            const addModal = document.getElementById("addBuffetModal");
            if (addModal && !addModal.classList.contains("hidden")) {
              renderBuffetCatalogGrid(unitId);
            }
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
                : `<div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">متاح: ${item.stock}${addedQty > 0 ? ` • مضاف: ${addedQty}` : ""}</div>`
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
          <div style="font-size:0.8rem;color:var(--text-muted);">اضغط على الصنف لتحديد الكمية وإضافته إلى الفاتورة</div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeAddBuffetModal()">✕</button>
      </div>

      <div class="filter-bar" style="margin-bottom:8px;">
        ${cats
          .map((c) => {
            const label = c === "الكل" ? "الكل" : `${c} (${counts[c] || 0})`;
            return `<button type="button" class="filter-chip ${state.buffetCategoryFilter === c ? "active" : ""}" data-bcat="${c}">${label}</button>`;
          })
          .join("")}
      </div>

      <div style="margin-bottom:10px;">
        <input id="buffetSearchInput" class="input" placeholder="ابحث عن منتج..." value="${state.buffetSearchQuery || ""}" />
      </div>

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

  function openSubModal(innerHtml) {
    const box = document.getElementById("subModalBox");
    box.innerHTML = innerHtml;
    document.getElementById("subModal").classList.remove("hidden");
  }

  function closeSubModal() {
    document.getElementById("subModal").classList.add("hidden");
  }

  function openQrModal() {
    if (!state.settings.qr.enabled) {
      showToast("طلبات QR مغلقة حالياً من الإعدادات");
      return;
    }
    const activeUnits = state.units.filter((u) => u.session);
    const box = document.getElementById("qrModalBox");

    const unitOpts =
      activeUnits.length > 0
        ? activeUnits.map((u) => `<option value="${u.id}">${u.name} (${getUnitDisplayBadge(u)})</option>`).join("")
        : state.units.map((u) => `<option value="${u.id}">${u.name} (${getUnitDisplayBadge(u)})</option>`).join("");

    const availableProds = state.buffetCatalog.filter((p) => Number(p.stock) > 0);
    const prodOpts = availableProds
      .map((p) => `<option value="${p.id}">${p.name} — ${formatMoney(p.price)} ج.م (متاح: ${p.stock})</option>`)
      .join("");

    const pendingListHtml =
      state.qrOrders.length === 0
        ? `<div style="color:var(--text-muted);font-size:0.84rem;">لا توجد طلبات QR معلقة حالياً</div>`
        : state.qrOrders
            .map(
              (ord) => `
              <div class="buffet-item-row">
                <div>
                  <strong>${ord.unitName}</strong> — ${ord.productName} × ${ord.qty}
                  <div style="font-size:0.78rem;color:var(--text-muted);">${ord.time} • ملاحظة: ${ord.note || "بدون"}</div>
                </div>
                <div style="display:flex;gap:5px;">
                  <button type="button" class="mini-btn" style="background:rgba(34,197,94,0.2);border-color:#22c55e;" onclick="window.acceptQrOrder('${ord.id}')">قبول وإضافة</button>
                  <button type="button" class="mini-btn" onclick="window.rejectQrOrder('${ord.id}')">رفض</button>
                </div>
              </div>
            `
            )
            .join("");

    box.innerHTML = `
      <div class="modal-header">
        <h3>📱 طلبات QR (بوفيه فقط)</h3>
        <button type="button" class="icon-btn" onclick="window.closeQrModal()">✕</button>
      </div>
      <div class="buffet-box">
        <div style="font-weight:800;margin-bottom:8px;">الطلبات الواردة (${state.qrOrders.length})</div>
        ${pendingListHtml}
      </div>
      <div class="buffet-box">
        <div style="font-weight:800;margin-bottom:8px;">محاكاة طلب عميل عبر QR</div>
        <label style="font-size:0.82rem;">الجهاز / الترابيزة</label>
        <select id="qrUnitSelect" class="select" style="margin:4px 0 8px;">${unitOpts}</select>
        <label style="font-size:0.82rem;">صنف البوفيه</label>
        <select id="qrProdSelect" class="select" style="margin:4px 0 8px;">${prodOpts}</select>
        <label style="font-size:0.82rem;">الكمية</label>
        <input id="qrQtyInput" type="number" min="1" value="1" class="input" style="margin:4px 0 8px;" />
        <input id="qrNoteInput" class="input" placeholder="ملاحظة (اختياري)..." style="margin-bottom:8px;" />
        <button type="button" class="btn btn-primary" style="width:100%;" id="submitSimQrBtn">إرسال طلب QR</button>
      </div>
    `;

    document.getElementById("submitSimQrBtn").onclick = () => {
      const unitId = document.getElementById("qrUnitSelect").value;
      const prodId = document.getElementById("qrProdSelect").value;
      const qty = Math.max(1, Number(document.getElementById("qrQtyInput").value || 1));
      const note = document.getElementById("qrNoteInput").value.trim();

      const unit = state.units.find((u) => u.id === unitId);
      const prod = state.buffetCatalog.find((p) => p.id === prodId);
      if (!unit || !prod) return;

      state.qrOrders.unshift({
        id: "QR-" + Date.now().toString().slice(-5),
        unitId: unit.id,
        unitName: unit.name,
        productId: prod.id,
        productName: prod.name,
        price: roundMoney(prod.price),
        qty,
        note,
        time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
      });

      addAuditLog("طلب QR جديد", `${unit.name}: ${prod.name} × ${qty}`, true);
      saveState();
      renderAll();
      openQrModal();
      showToast("تم استقبال طلب QR جديد");
    };

    document.getElementById("qrModal").classList.remove("hidden");
  }

  function closeQrModal() {
    document.getElementById("qrModal").classList.add("hidden");
  }

  function acceptQrOrder(orderId) {
    if (!canOperateActiveShift()) return;
    const idx = state.qrOrders.findIndex((o) => o.id === orderId);
    if (idx === -1) return;
    const ord = state.qrOrders[idx];
    const unit = state.units.find((u) => u.id === ord.unitId);
    const prod = state.buffetCatalog.find((p) => p.id === ord.productId);

    if (!unit || !unit.session) {
      showToast("يجب أن تكون هناك جلسة نشطة على الجهاز لإضافة طلب QR");
      return;
    }
    if (!prod || Number(prod.stock) < ord.qty) {
      showToast("الكمية المطلوبة غير متوفرة في المخزون");
      return;
    }

    prod.stock = Number(prod.stock) - ord.qty;
    const existing = unit.session.buffetItems.find((i) => i.id === prod.id);
    if (existing) existing.qty += ord.qty;
    else unit.session.buffetItems.push({ id: prod.id, name: prod.name, price: roundMoney(prod.price), qty: ord.qty });

    state.qrOrders.splice(idx, 1);
    addAuditLog("قبول طلب QR", `${ord.unitName} — ${ord.productName} × ${ord.qty}`, true);
    saveState();
    renderAll();
    openQrModal();
    showToast("تم إضافة طلب QR إلى فاتورة الجلسة");
  }

  function rejectQrOrder(orderId) {
    const idx = state.qrOrders.findIndex((o) => o.id === orderId);
    if (idx === -1) return;
    const ord = state.qrOrders[idx];
    state.qrOrders.splice(idx, 1);
    addAuditLog("رفض طلب QR", `${ord.unitName} — ${ord.productName}`, true);
    saveState();
    renderAll();
    openQrModal();
  }
  function renderAuthGate() {
    const authGate = document.getElementById("authGate");
    const appShell = document.getElementById("appShell");

    if (!state.isLoggedIn) {
      authGate.classList.remove("hidden");
      appShell.classList.add("hidden");
      const emps = state.employees || [];
      const selectedEmp = emps.find((e) => e.id === state.currentEmployeeId) || emps[0];
      const showPinBox = selectedEmp && selectedEmp.role === "owner";

      authGate.innerHTML = `
        <div class="auth-card">
          <div style="text-align:center;margin-bottom:16px;">
            <div style="font-size:1.7rem;font-weight:800;color:#c4b5fd;">⚡ Cnopel</div>
            <div style="color:var(--text-muted);font-size:0.86rem;">نظام إدارة الصالات والكافيهات — ${state.profile.businessName}</div>
          </div>

          <label style="display:block;font-weight:700;margin-bottom:6px;font-size:0.84rem;">اختر الحساب (المالك أو الكاشير):</label>
          <select id="loginEmployeeSelect" class="select" style="margin-bottom:10px;">
            ${emps.map(e => `<option value="${e.id}" ${selectedEmp && selectedEmp.id === e.id ? "selected" : ""}>${e.name} (${e.role === "owner" ? "مالك" : "كاشير"})</option>`).join("")}
          </select>

          <div id="ownerPinContainer" class="${showPinBox ? "" : "hidden"}">
            <label style="display:block;font-weight:700;margin-bottom:6px;font-size:0.84rem;">رمز PIN للمالك (الافتراضي: 1234):</label>
            <input id="loginPinInput" type="password" class="input" placeholder="أدخل رمز PIN للمالك..." value="" style="margin-bottom:12px;" />
          </div>

          <button type="button" class="btn btn-primary" style="width:100%;" id="loginSubmitBtn">دخول للنظام</button>
        </div>
      `;

      const empSel = document.getElementById("loginEmployeeSelect");
      const pinBox = document.getElementById("ownerPinContainer");
      empSel.onchange = () => {
        const chosen = emps.find((e) => e.id === empSel.value);
        pinBox.classList.toggle("hidden", !chosen || chosen.role !== "owner");
      };

      document.getElementById("loginSubmitBtn").onclick = () => {
        const empId = empSel.value;
        const emp = emps.find((e) => e.id === empId) || emps[0];
        if (emp.role === "owner") {
          const pin = document.getElementById("loginPinInput").value.trim();
          const expectedPin = emp.pin || "1234";
          if (pin !== expectedPin) {
            showToast("رمز PIN غير صحيح (الافتراضي للمالك: 1234)");
            return;
          }
        }
        state.isLoggedIn = true;
        state.currentEmployeeId = emp.id;
        state.currentRole = emp.role;
        state.activeMainTab = "home";
        saveLocalAuth();
        addAuditLog("تسجيل دخول", `${emp.name} (${emp.role === "owner" ? "مالك" : "كاشير"})`, true);
        renderAll();
      };
      return false;
    }

    authGate.classList.add("hidden");
    appShell.classList.remove("hidden");
    return true;
  }

  function renderHeaderAndNav() {
    const activeBranch = state.branches.find((b) => b.id === state.activeBranchId) || state.branches[0];
    const shopTitle = activeBranch ? activeBranch.name : state.profile.businessName;
    document.getElementById("brandTitle").textContent = shopTitle;

    const drawerTitle = document.getElementById("drawerShopTitle");
    if (drawerTitle) drawerTitle.textContent = shopTitle;
    const drawerRole = document.getElementById("drawerRoleLabel");
    const emp = getCurrentEmployee();
    if (drawerRole) {
      drawerRole.textContent = emp ? `${emp.name} (${emp.role === "owner" ? "مالك" : "كاشير"})` : (isOwner() ? "المالك" : "الكاشير");
    }

    const availBranches = getAvailableBranchesForCurrentMode();
    const branchSel = document.getElementById("branchSwitcher");
    if (branchSel) {
      branchSel.innerHTML = availBranches
        .map((b) => `<option value="${b.id}" ${b.id === state.activeBranchId ? "selected" : ""}>${b.name}</option>`)
        .join("");
      branchSel.onchange = (e) => {
        state.activeBranchId = e.target.value;
        lastCloudHash = "";
        saveLocalAuth();
        pullFromFirebase(true);
        showToast(`تم التبديل إلى ${e.target.options[e.target.selectedIndex].text}`);
      };
    }

    const qrBtn = document.getElementById("openQrModalBtn");
    const qrBadge = document.getElementById("qrPendingBadge");
    if (qrBtn) {
      qrBtn.classList.toggle("hidden", !state.settings.qr.enabled);
    }
    if (qrBadge) {
      if (state.qrOrders.length > 0) {
        qrBadge.classList.remove("hidden");
        qrBadge.textContent = state.qrOrders.length;
      } else {
        qrBadge.classList.add("hidden");
      }
    }

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const tab = btn.dataset.tab;
      const permKey = `page_${tab}`;
      const allowed = hasPerm(permKey);
      btn.classList.toggle("hidden", !allowed);
      btn.classList.toggle("active", state.activeMainTab === tab);
    });
  }

  function renderHomeView(container) {
    const expired = isClientSubscriptionExpired();
    const activeShift = state.activeShift;
    const lastInv = getLastClosedInvoice();

    const expiredBannerHtml = expired
      ? `
        <div class="sub-expired-banner">
          <div>
            <strong>⛔ انتهت فترة الاشتراك للعميل</strong>
            <div style="font-size:0.8rem;color:#fecaca;">يرجى التجديد من إعدادات المالك للمتابعة.</div>
          </div>
          ${isOwner() ? `<button type="button" class="btn btn-primary" onclick="window.goToSubscriptionTab()">تجديد الاشتراك</button>` : ""}
        </div>
      `
      : "";

    const categories = ["الكل", "بلايستيشن", "بينج بونج", "بلياردو", "غرف", "كافيه"];
    const counts = {
      الكل: state.units.length,
      بلايستيشن: state.units.filter((u) => u.category === "بلايستيشن").length,
      "بينج بونج": state.units.filter((u) => u.category === "بينج بونج").length,
      بلياردو: state.units.filter((u) => u.category === "بلياردو").length,
      غرف: state.units.filter((u) => u.category === "غرف").length,
      كافيه: state.units.filter((u) => u.category === "كافيه").length
    };

    const filterHtml = `
      <div class="filter-bar">
        ${categories
          .map((cat) => {
            const label = cat === "الكل" ? "الكل" : `${cat} (${counts[cat] || 0})`;
            return `<button type="button" class="filter-chip ${state.activeUnitFilter === cat ? "active" : ""}" onclick="window.setUnitFilter('${cat}')">${label}</button>`;
          })
          .join("")}
      </div>
    `;

    const visibleUnits = state.units.filter(
      (u) => state.activeUnitFilter === "الكل" || u.category === state.activeUnitFilter
    );

    const cardsHtml = visibleUnits
      .map((u) => {
        const isBusy = Boolean(u.session);
        const bd = isBusy ? computeSessionBreakdown(u) : null;
        const unitBadgeText = getUnitDisplayBadge(u);
        const statusDotClass = u.maintenance ? "maint" : isBusy ? "busy" : "free";
        const statusLabel = u.maintenance ? "صيانة" : isBusy ? "مشغول" : "متاح";
        const statusBadgeClass = u.maintenance ? "maint" : isBusy ? "busy" : "free";
        const rateText =
          u.singleRate > 0 || u.multiRate > 0
            ? `${formatMoney(u.singleRate)} / ${formatMoney(u.multiRate)} ج.م`
            : "حسب البوفيه";

        return `
          <div class="unit-card ${isBusy ? "active-session" : ""} ${u.maintenance ? "maintenance-card" : ""}"
            ${isBusy ? `onclick="window.openSessionModal('${u.id}')"` : ""}>
            <div class="unit-card-top">
              <div class="unit-title-group">
                <span class="status-dot ${statusDotClass}"></span>
                <span class="unit-name">${u.name}</span>
              </div>
              <span class="unit-cat-pill">${unitBadgeText}</span>
            </div>

            <div class="unit-meta-row">
              <span class="status-badge ${statusBadgeClass}">${statusLabel}</span>
              <span>${rateText}</span>
            </div>

            ${
              isBusy
                ? `
                  <div class="live-timer-box" data-unit-timer="${u.id}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <div class="live-clock" data-clock-for="${u.id}">${formatClock(bd.displayElapsedSec)}</div>
                      <span class="mode-pill" style="font-size:0.86rem;">${u.session.mode === "multi" ? "👥👥" : "👥"}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;gap:6px;flex-wrap:wrap;">
                      <div class="live-cost" data-cost-for="${u.id}">${formatMoney(bd.total)} ج.م</div>
                      ${
                        bd.isFixed
                          ? `<span class="hourglass-badge" data-hourglass-for="${u.id}">⏳ ${bd.remainingMinutesCeil} د</span>`
                          : ""
                      }
                      ${u.session.isPrepaid ? `<span class="prepaid-badge">مدفوع مقدماً</span>` : ""}
                    </div>
                  </div>
                `
                : `
                  <div style="display:flex;gap:8px;align-items:center;">
                    <button type="button" class="start-gradient-btn ${u.maintenance || expired ? "btn-disabled" : ""}"
                      onclick="event.stopPropagation();window.openStartSessionModal('${u.id}')">
                      ابدأ الحجز
                    </button>
                  </div>
                `
            }
          </div>
        `;
      })
      .join("");

    const shiftBannerHtml = `
      <div class="shift-banner" style="margin-top:14px;">
        <div>
          <span class="shift-status-pill ${activeShift ? "open" : "closed"}">
            ${activeShift ? `🟢 شيفت مفتوح (${activeShift.openedByName || ""})` : "🔴 لا يوجد شيفت مفتوح"}
          </span>
        </div>
        <button type="button" class="btn btn-primary" onclick="window.switchMainTab('shifts')">
          ${activeShift ? "إدارة الشيفت" : "بدء شيفت"}
        </button>
      </div>
    `;

    const floatingInvoicePillHtml = `
      <div style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:880;pointer-events:auto;">
        <button type="button" id="floatingLastInvoiceBtn" onclick="window.openLastClosedInvoiceModal()"
          style="display:flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;border:1px solid rgba(59,130,246,0.65);background:linear-gradient(135deg, rgba(15,23,42,0.96), rgba(30,41,59,0.96));color:#f8fafc;font-family:inherit;font-size:0.86rem;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.55);cursor:pointer;backdrop-filter:blur(10px);">
          <span style="color:#60a5fa;">🧾 الفاتورة</span>
          ${lastInv ? `<span style="color:#94a3b8;">|</span><span>${lastInv.unitName}</span>` : `<span style="color:#94a3b8;font-weight:600;">(لا يوجد)</span>`}
        </button>
      </div>
    `;

    container.innerHTML = `${expiredBannerHtml}${filterHtml}<div class="units-grid" style="padding-bottom:68px;">${cardsHtml}</div>${shiftBannerHtml}${floatingInvoicePillHtml}`;
  }

  function setUnitFilter(cat) {
    state.activeUnitFilter = cat;
    renderAll();
  }

  function renderUnitsManagerView(container, categoryFilter, titleText) {
    const canManage =
      categoryFilter === "غرف"
        ? hasPerm("can_manage_rooms")
        : hasPerm("can_manage_devices");

    const list = state.units.filter((u) => u.category === categoryFilter);
    const isPs = categoryFilter === "بلايستيشن";

    container.innerHTML = `
      <div class="card">
        <div class="section-header">
          <div>
            <h3>${titleText} (${list.length})</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">
              ${canManage ? "إضافة وتعديل وحذف الأسعار ووضع الصيانة" : "صلاحية التعديل مقفولة على الكاشير"}
            </div>
          </div>
          ${canManage ? `<button type="button" class="btn btn-primary" id="addNewUnitBtn">+ إضافة جديد</button>` : ""}
        </div>

        <div class="units-grid">
          ${list
            .map(
              (u) => `
              <div class="unit-card">
                <div class="unit-card-top">
                  <strong>${u.name}</strong>
                  <span class="unit-cat-pill">${getUnitDisplayBadge(u)}</span>
                </div>
                <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:8px;">
                  سنجل 👥: <strong>${formatMoney(u.singleRate)}</strong> • ملتي 👥👥: <strong>${formatMoney(u.multiRate)}</strong> • جيم: <strong>${formatMoney(u.gameRate || 0)}</strong>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${
                    canManage
                      ? `
                        <button type="button" class="mini-btn" onclick="window.openEditUnitDialog('${u.id}')">تعديل</button>
                        <button type="button" class="mini-btn" onclick="window.toggleUnitMaintenance('${u.id}')">${u.maintenance ? "إلغاء الصيانة" : "صيانة"}</button>
                        <button type="button" class="mini-btn" style="color:#fca5a5;" onclick="window.deleteUnit('${u.id}')">حذف</button>
                      `
                      : `<span style="font-size:0.78rem;color:var(--text-muted);">للعرض فقط</span>`
                  }
                </div>
              </div>
            `
            )
            .join("")}
        </div>
      </div>
    `;

    const addBtn = document.getElementById("addNewUnitBtn");
    if (addBtn) {
      addBtn.onclick = () => openAddUnitDialog(categoryFilter, isPs);
    }
  }

  function openAddUnitDialog(defaultCategory, isPsCategory = false) {
    openSubModal(`
      <div class="modal-header">
        <h3>إضافة جهاز / ترابيزة / غرفة</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="font-size:0.82rem;">الاسم</label>
      <input id="newUnitName" class="input" placeholder="مثال: جهاز 4 أو غرفة VIP 2" style="margin:4px 0 8px;" />

      <label style="font-size:0.82rem;">التصنيف</label>
      <select id="newUnitCat" class="select" style="margin:4px 0 8px;">
        <option value="بلايستيشن" ${defaultCategory === "بلايستيشن" ? "selected" : ""}>بلايستيشن</option>
        <option value="بينج بونج" ${defaultCategory === "بينج بونج" ? "selected" : ""}>بينج بونج</option>
        <option value="بلياردو" ${defaultCategory === "بلياردو" ? "selected" : ""}>بلياردو</option>
        <option value="غرف" ${defaultCategory === "غرف" ? "selected" : ""}>غرف</option>
        <option value="كافيه" ${defaultCategory === "كافيه" ? "selected" : ""}>كافيه</option>
      </select>

      <div id="newUnitPsModelBox" class="${defaultCategory === "بلايستيشن" || isPsCategory ? "" : "hidden"}" style="margin-bottom:8px;">
        <label style="font-size:0.82rem;font-weight:700;color:#c4b5fd;">نوع جهاز البلايستيشن (PS 4 / PS 5)</label>
        <select id="newUnitPsModel" class="select" style="margin-top:4px;">
          <option value="PS 4" selected>PS 4</option>
          <option value="PS 5">PS 5</option>
        </select>
      </div>

      <label style="font-size:0.82rem;">سعر الساعة سنجل 👥 (ج.م)</label>
      <input id="newUnitSingle" type="number" step="0.5" class="input" value="10" style="margin:4px 0 8px;" />
      <label style="font-size:0.82rem;">سعر الساعة ملتي 👥👥 (ج.م)</label>
      <input id="newUnitMulti" type="number" step="0.5" class="input" value="20" style="margin:4px 0 8px;" />
      <label style="font-size:0.82rem;">سعر الجيم الواحد (ج.م)</label>
      <input id="newUnitGame" type="number" step="0.5" class="input" value="15" style="margin:4px 0 12px;" />
      <button type="button" class="btn btn-primary" style="width:100%;" id="saveNewUnitBtn">حفظ</button>
    `);

    const catSel = document.getElementById("newUnitCat");
    const psBox = document.getElementById("newUnitPsModelBox");
    if (catSel && psBox) {
      catSel.onchange = () => {
        psBox.classList.toggle("hidden", catSel.value !== "بلايستيشن");
      };
    }

    document.getElementById("saveNewUnitBtn").onclick = () => {
      const name = document.getElementById("newUnitName").value.trim();
      if (!name) return showToast("يرجى كتابة الاسم");
      const category = document.getElementById("newUnitCat").value;
      const psModel = category === "بلايستيشن"
        ? normalizePsModel(document.getElementById("newUnitPsModel")?.value, category)
        : "";
      const singleRate = Math.max(0, roundMoney(document.getElementById("newUnitSingle").value || 0));
      const multiRate = Math.max(0, roundMoney(document.getElementById("newUnitMulti").value || 0));
      const gameRate = Math.max(0, roundMoney(document.getElementById("newUnitGame").value || 0));

      state.units.push({
        id: "u-" + Date.now(),
        name,
        category,
        psModel,
        singleRate,
        multiRate,
        gameRate,
        maintenance: false,
        session: null
      });
      addAuditLog("إضافة وحدة", `${name} (${psModel || category})`, true);
      saveState();
      closeSubModal();
      renderAll();
      showToast("تمت الإضافة بنجاح");
    };
  }

  function openEditUnitDialog(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit) return;
    const isPs = unit.category === "بلايستيشن";
    const curPsModel = normalizePsModel(unit.psModel, unit.category);

    openSubModal(`
      <div class="modal-header">
        <h3>تعديل — ${unit.name}</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="font-size:0.82rem;">الاسم</label>
      <input id="editUnitName" class="input" value="${unit.name}" style="margin:4px 0 8px;" />

      ${
        isPs
          ? `
            <label style="font-size:0.82rem;font-weight:700;color:#c4b5fd;">نوع جهاز البلايستيشن (PS 4 / PS 5)</label>
            <select id="editUnitPsModel" class="select" style="margin:4px 0 8px;">
              <option value="PS 4" ${curPsModel === "PS 4" ? "selected" : ""}>PS 4</option>
              <option value="PS 5" ${curPsModel === "PS 5" ? "selected" : ""}>PS 5</option>
            </select>
          `
          : ""
      }

      <label style="font-size:0.82rem;">سعر الساعة سنجل 👥 (ج.م)</label>
      <input id="editUnitSingle" type="number" step="0.5" class="input" value="${formatMoney(unit.singleRate)}" style="margin:4px 0 8px;" />
      <label style="font-size:0.82rem;">سعر الساعة ملتي 👥👥 (ج.م)</label>
      <input id="editUnitMulti" type="number" step="0.5" class="input" value="${formatMoney(unit.multiRate)}" style="margin:4px 0 8px;" />
      <label style="font-size:0.82rem;">سعر الجيم الواحد (ج.م)</label>
      <input id="editUnitGame" type="number" step="0.5" class="input" value="${formatMoney(unit.gameRate || 0)}" style="margin:4px 0 12px;" />
      <button type="button" class="btn btn-primary" style="width:100%;" id="saveEditUnitBtn">حفظ التعديلات</button>
    `);

    document.getElementById("saveEditUnitBtn").onclick = () => {
      const name = document.getElementById("editUnitName").value.trim();
      if (name) unit.name = name;
      if (isPs) {
        unit.psModel = normalizePsModel(document.getElementById("editUnitPsModel")?.value, unit.category);
      }
      unit.singleRate = Math.max(0, roundMoney(document.getElementById("editUnitSingle").value || 0));
      unit.multiRate = Math.max(0, roundMoney(document.getElementById("editUnitMulti").value || 0));
      unit.gameRate = Math.max(0, roundMoney(document.getElementById("editUnitGame").value || 0));
      addAuditLog("تعديل أسعار/بيانات", `${unit.name} (${getUnitDisplayBadge(unit)})`, true);
      saveState();
      closeSubModal();
      renderAll();
      showToast("تم حفظ التعديلات");
    };
  }

  function toggleUnitMaintenance(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit) return;
    if (unit.session) {
      showToast("لا يمكن تفعيل الصيانة أثناء وجود جلسة نشطة");
      return;
    }
    unit.maintenance = !unit.maintenance;
    addAuditLog("تغيير حالة صيانة", `${unit.name} -> ${unit.maintenance ? "صيانة" : "متاح"}`, true);
    saveState();
    renderAll();
  }

  function deleteUnit(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit) return;
    if (unit.session) {
      showToast("لا يمكن حذف وحدة عليها جلسة نشطة");
      return;
    }
    state.units = state.units.filter((u) => u.id !== unitId);
    addAuditLog("حذف وحدة", unit.name, true);
    saveState();
    renderAll();
    showToast("تم الحذف");
  }

  function renderCafeView(container) {
    const cafeUnits = state.units.filter((u) => u.category === "كافيه");
    const canManage = hasPerm("can_manage_devices");

    container.innerHTML = `
      <div class="card">
        <div class="section-header">
          <div>
            <h3>☕ الكافيه والطاولات (${cafeUnits.length})</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">افتح طاولة أو أضف طلبات بوفيه مباشرة وحاسب عليها</div>
          </div>
          ${canManage ? `<button type="button" class="btn btn-primary" onclick="window.openAddUnitDialog('كافيه')">+ طاولة كافيه</button>` : ""}
        </div>

        <div class="units-grid">
          ${cafeUnits
            .map((u) => {
              const isBusy = Boolean(u.session);
              const bd = isBusy ? computeSessionBreakdown(u) : null;
              return `
                <div class="unit-card ${isBusy ? "active-session" : ""}">
                  <div class="unit-card-top">
                    <strong>${u.name}</strong>
                    <span class="status-badge ${isBusy ? "busy" : "free"}">${isBusy ? "طاولة مفتوحة" : "متاحة"}</span>
                  </div>
                  ${
                    isBusy
                      ? `
                        <div style="font-size:0.95rem;font-weight:800;color:#c4b5fd;margin:6px 0;">
                          الإجمالي الحالي: ${formatMoney(bd.total)} ج.م
                        </div>
                        <div style="display:flex;gap:6px;">
                          <button type="button" class="btn btn-primary" style="flex:1;" onclick="window.openAddBuffetModal('${u.id}')">+ بوفيه</button>
                          <button type="button" class="btn" onclick="window.openSessionModal('${u.id}')">الفاتورة</button>
                        </div>
                      `
                      : `
                        <button type="button" class="start-gradient-btn" onclick="window.startSession('${u.id}', { mode: 'single', timeType: 'open' })">
                          فتح طاولة كافيه
                        </button>
                      `
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function renderBuffetView(container) {
    const canStock = hasPerm("can_manage_stock");
    container.innerHTML = `
      <div class="card">
        <div class="section-header">
          <div>
            <h3>🍔 إدارة البوفيه والمخزون (${state.buffetCatalog.length})</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">
              ${canStock ? "إضافة أصناف وتعديل الأسعار والكميات" : "عرض الأصناف والأسعار (التعديل للمالك فقط)"}
            </div>
          </div>
          ${canStock ? `<button type="button" class="btn btn-primary" id="addBuffetProdBtn">+ صنف جديد</button>` : ""}
        </div>

        <div class="catalog-grid">
          ${state.buffetCatalog
            .map(
              (p) => `
              <div class="catalog-card">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${p.name}</strong>
                  <span class="unit-cat-pill">${p.category}</span>
                </div>
                <div style="color:#c4b5fd;font-weight:800;margin:6px 0;">${formatMoney(p.price)} ج.م</div>
                <div style="font-size:0.8rem;color:${Number(p.stock) <= 0 ? "#fca5a5" : "var(--text-muted)"};margin-bottom:8px;">
                  المخزون المتاح: <strong>${p.stock}</strong> ${Number(p.stock) <= 0 ? "(نفذ)" : ""}
                </div>
                ${
                  canStock
                    ? `
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="mini-btn" onclick="window.adjustProductStock('${p.id}', 5)">+5 مخزون</button>
                        <button type="button" class="mini-btn" onclick="window.openEditBuffetProdDialog('${p.id}')">تعديل</button>
                        <button type="button" class="mini-btn" style="color:#fca5a5;" onclick="window.deleteBuffetProd('${p.id}')">حذف</button>
                      </div>
                    `
                    : ""
                }
              </div>
            `
            )
            .join("")}
        </div>
      </div>
    `;

    const addBtn = document.getElementById("addBuffetProdBtn");
    if (addBtn) {
      addBtn.onclick = () => {
        openSubModal(`
          <div class="modal-header">
            <h3>إضافة صنف بوفيه</h3>
            <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
          </div>
          <input id="newProdName" class="input" placeholder="اسم الصنف (مثال: بيبسي كانز)" style="margin-bottom:8px;" />
          <input id="newProdPrice" type="number" step="0.5" class="input" placeholder="السعر (ج.م)" style="margin-bottom:8px;" />
          <select id="newProdCat" class="select" style="margin-bottom:8px;">
            <option value="مشروبات">مشروبات</option>
            <option value="وجبات">وجبات</option>
            <option value="أخرى">أخرى</option>
          </select>
          <input id="newProdStock" type="number" class="input" placeholder="الكمية في المخزون" value="10" style="margin-bottom:12px;" />
          <button type="button" class="btn btn-primary" style="width:100%;" id="saveNewProdBtn">إضافة الصنف</button>
        `);

        document.getElementById("saveNewProdBtn").onclick = () => {
          const name = document.getElementById("newProdName").value.trim();
          const price = roundMoney(document.getElementById("newProdPrice").value || 0);
          const category = document.getElementById("newProdCat").value;
          const stock = Math.max(0, Number(document.getElementById("newProdStock").value || 0));
          if (!name || price <= 0) return showToast("يرجى إدخال اسم وسعر صحيح");

          state.buffetCatalog.push({ id: "b-" + Date.now(), name, price, category, stock });
          addAuditLog("إضافة صنف بوفيه", `${name} (${formatMoney(price)} ج.م)`, true);
          saveState();
          closeSubModal();
          renderAll();
          showToast("تمت إضافة الصنف");
        };
      };
    }
  }

  function adjustProductStock(prodId, delta) {
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod) return;
    prod.stock = Math.max(0, Number(prod.stock) + delta);
    addAuditLog("تحديث مخزون", `${prod.name} (+${delta}) -> ${prod.stock}`, true);
    saveState();
    renderAll();
  }

  function openEditBuffetProdDialog(prodId) {
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod) return;
    openSubModal(`
      <div class="modal-header">
        <h3>تعديل صنف — ${prod.name}</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="font-size:0.82rem;">الاسم</label>
      <input id="editProdName" class="input" value="${prod.name}" style="margin:4px 0 8px;" />
      <label style="font-size:0.82rem;">السعر (ج.م)</label>
      <input id="editProdPrice" type="number" step="0.5" class="input" value="${formatMoney(prod.price)}" style="margin:4px 0 8px;" />
      <label style="font-size:0.82rem;">المخزون الحالي</label>
      <input id="editProdStock" type="number" class="input" value="${prod.stock}" style="margin:4px 0 12px;" />
      <button type="button" class="btn btn-primary" style="width:100%;" id="saveEditProdBtn">حفظ</button>
    `);

    document.getElementById("saveEditProdBtn").onclick = () => {
      const name = document.getElementById("editProdName").value.trim();
      if (name) prod.name = name;
      prod.price = Math.max(0.5, roundMoney(document.getElementById("editProdPrice").value || prod.price));
      prod.stock = Math.max(0, Number(document.getElementById("editProdStock").value || 0));
      addAuditLog("تعديل صنف بوفيه", prod.name, true);
      saveState();
      closeSubModal();
      renderAll();
    };
  }

  function deleteBuffetProd(prodId) {
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod) return;
    state.buffetCatalog = state.buffetCatalog.filter((p) => p.id !== prodId);
    addAuditLog("حذف صنف بوفيه", prod.name, true);
    saveState();
    renderAll();
  }

  function calcShiftTotals(invoices) {
    let cashTotal = 0;
    let instapayTotal = 0;
    let buffetTotal = 0;
    let playTotal = 0;
    let gameTotal = 0;

    (invoices || []).forEach((inv) => {
      const amt = roundMoney(inv.total || 0);
      if (inv.paymentMethod === "instapay") instapayTotal = roundMoney(instapayTotal + amt);
      else cashTotal = roundMoney(cashTotal + amt);

      buffetTotal = roundMoney(buffetTotal + roundMoney(inv.buffetCost || 0));
      playTotal = roundMoney(playTotal + roundMoney(inv.timeCost || 0));
      gameTotal = roundMoney(gameTotal + roundMoney(inv.gameCost || 0));
    });

    return {
      count: (invoices || []).length,
      cashTotal: roundMoney(cashTotal),
      instapayTotal: roundMoney(instapayTotal),
      buffetTotal: roundMoney(buffetTotal),
      playTotal: roundMoney(playTotal),
      gameTotal: roundMoney(gameTotal),
      grandTotal: roundMoney(cashTotal + instapayTotal)
    };
  }

  function buildWhatsappShiftReportText(shiftObj, totals) {
    const shopName = state.profile.businessName || "Ozil PS 2";
    const startStr = new Date(shiftObj.startedAt).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" });
    const endStr = new Date(shiftObj.closedAt).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" });
    return [
      `📊 *تقرير إغلاق شيفت — ${shopName}*`,
      `👤 المسؤول: ${shiftObj.openedByName || "غير محدد"}`,
      `🕒 البداية: ${startStr}`,
      `🔒 النهاية: ${endStr}`,
      `🧾 عدد الفواتير: ${totals.count}`,
      `💵 إجمالي الكاش: ${formatMoney(totals.cashTotal)} ج.م`,
      `📱 إجمالي إنستاباي: ${formatMoney(totals.instapayTotal)} ج.م`,
      `🎮 اللعب: ${formatMoney(roundMoney(totals.playTotal + totals.gameTotal))} ج.م`,
      `☕ البوفيه: ${formatMoney(totals.buffetTotal)} ج.م`,
      `💰 *الإجمالي الكلي: ${formatMoney(totals.grandTotal)} ج.م*`
    ].join("\n");
  }

  function sendShiftReportToWhatsapp(shiftObj, totals) {
    const rawPhone = String(state.profile.whatsappPhone || "").replace(/[^\d]/g, "");
    const text = encodeURIComponent(buildWhatsappShiftReportText(shiftObj, totals));
    let cleanPhone = rawPhone;
    if (cleanPhone.startsWith("01") && cleanPhone.length === 11) {
      cleanPhone = "2" + cleanPhone;
    }
            const slash = String.fromCharCode(47);
    const url = cleanPhone
      ? "https:" + slash + slash + "wa.me" + slash + cleanPhone + "?text=" + text
      : "https:" + slash + slash + "wa.me" + slash + "?text=" + text;


    window.open(url, "_blank");
  }

  function startNewShift() {
    if (state.activeShift) {
      showToast("يوجد شيفت مفتوح بالفعل");
      return;
    }
    const emp = getCurrentEmployee();
    const now = Date.now();
    const carriedInvoices = Array.isArray(state.unshiftedInvoices) ? [...state.unshiftedInvoices] : [];
    state.unshiftedInvoices = [];

    state.activeShift = {
      id: "SH-" + now.toString().slice(-5),
      startedAt: now,
      dateIso: new Date(now).toISOString().slice(0, 10),
      openedByEmpId: emp ? emp.id : state.currentEmployeeId,
      openedByName: emp ? emp.name : (isOwner() ? "المالك" : "الكاشير"),
      closedInvoices: carriedInvoices,
      cancelledSessions: []
    };
    addAuditLog("بدء شيفت جديد", `${state.activeShift.id} — بواسطة ${state.activeShift.openedByName}`, true);
    saveState();
    renderAll();
    showToast("تم بدء الشيفت بنجاح");
  }

  function closeCurrentShift() {
    if (!state.activeShift) return;
    if (!isOwner() && state.activeShift.openedByEmpId && state.activeShift.openedByEmpId !== state.currentEmployeeId) {
      showToast(`⛔ لا يمكن إغلاق الشيفت إلا بواسطة (${state.activeShift.openedByName}) أو المالك`);
      return;
    }
    if (!isOwner() && !hasPerm("can_close_shift")) {
      showToast("صلاحية إغلاق الشيفت مقفولة على الكاشير من المالك");
      return;
    }
    const busyCount = state.units.filter((u) => u.session).length;
    if (busyCount > 0) {
      showToast(`يوجد ${busyCount} جلسة نشطة حالياً — أغلقها أولاً قبل إغلاق الشيفت`);
      return;
    }

    const totals = calcShiftTotals(state.activeShift.closedInvoices);
    const closedShift = {
      ...state.activeShift,
      closedAt: Date.now(),
      totals
    };
    state.closedShiftsHistory.unshift(closedShift);
    state.activeShift = null;
    addAuditLog("إغلاق شيفت", `إجمالي الشيفت: ${formatMoney(totals.grandTotal)} ج.م`, true);
    saveState();
    renderAll();
    showToast("تم إغلاق الشيفت وحفظه في السجل");

    if (state.settings.shiftConfig && state.settings.shiftConfig.autoWhatsappShiftReport) {
      sendShiftReportToWhatsapp(closedShift, totals);
    }
  }

  function renderShiftsView(container) {
    const s = state.activeShift;
    const emp = getCurrentEmployee();
    const canSeeShiftFinancials = isOwner() || (hasPerm("can_view_financials") && !(state.settings.shiftConfig && state.settings.shiftConfig.hideShiftTotalFromCashier));
    const canSeeShiftInvoices = isOwner() || (hasPerm("can_view_financials") && !(state.settings.shiftConfig && state.settings.shiftConfig.hideShiftInvoicesFromCashier));

    const isDifferentOwner = s && s.openedByEmpId && s.openedByEmpId !== state.currentEmployeeId && !isOwner();
    const canClose = s && !isDifferentOwner && (isOwner() || hasPerm("can_close_shift"));

    if (!s) {
      container.innerHTML = `
        <div class="card">
          <div class="section-header">
            <div>
              <h3>🕒 الشيفت</h3>
              <div style="font-size:0.82rem;color:var(--text-muted);">لا يوجد شيفت مفتوح حالياً</div>
            </div>
            <span class="shift-status-pill closed">🔴 مغلق</span>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%;padding:14px;font-size:1.05rem;" onclick="window.startNewShift()">
            ▶ بدء الشيفت
          </button>
        </div>
        ${canSeeShiftFinancials ? renderClosedShiftsHistoryCard() : ""}
      `;
      return;
    }

    const totals = calcShiftTotals(s.closedInvoices);
    const cancelledList = s.cancelledSessions || [];

    container.innerHTML = `
      <div class="card">
        <div class="section-header">
          <div>
            <h3>🕒 الشيفت الحالي (${s.id})</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">
              المسؤول: <strong>${s.openedByName || emp.name}</strong> • بدأ: ${new Date(s.startedAt).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" })}
            </div>
          </div>
          <span class="shift-status-pill open">🟢 شيفت مفتوح</span>
        </div>

        ${
          canSeeShiftFinancials
            ? `
              <div class="kpi-grid">
                <div class="kpi-box">
                  <div class="kpi-label">عدد الحجوزات</div>
                  <div class="kpi-val">${totals.count}</div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label">كاش</div>
                  <div class="kpi-val" style="color:#86efac;">${formatMoney(totals.cashTotal)} ج.م</div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label">إنستاباي</div>
                  <div class="kpi-val" style="color:#93c5fd;">${formatMoney(totals.instapayTotal)} ج.م</div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label">الإجمالي الحالي</div>
                  <div class="kpi-val" style="color:#c4b5fd;">${formatMoney(totals.grandTotal)} ج.م</div>
                </div>
              </div>
            `
            : `
              <div class="buffet-box" style="text-align:center;padding:16px;margin:10px 0;">
                <div style="font-weight:800;font-size:1rem;color:#86efac;">✅ الشيفت شغال حالياً</div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">يمكنك إدارة الأجهزة والبوفيه بشكل طبيعي</div>
              </div>
            `
        }

        ${
          canSeeShiftInvoices
            ? `
              <div class="buffet-box">
                <div style="font-weight:800;margin-bottom:6px;">فواتير الشيفت (${s.closedInvoices.length})</div>
                ${
                  s.closedInvoices.length === 0
                    ? `<div style="color:var(--text-muted);font-size:0.84rem;">لا توجد فواتير مغلقة في هذا الشيفت بعد</div>`
                    : s.closedInvoices
                        .map(
                          (inv) => `
                          <div class="buffet-item-row">
                            <div>
                              <strong>${inv.unitName}</strong> (${inv.paymentMethod === "instapay" ? "إنستاباي" : "كاش"})
                              <div style="font-size:0.76rem;color:var(--text-muted);">${new Date(inv.closedAt).toLocaleTimeString("ar-EG")}</div>
                            </div>
                            <strong>${formatMoney(inv.total)} ج.م</strong>
                          </div>
                        `
                        )
                        .join("")
                }
              </div>

              ${
                cancelledList.length > 0
                  ? `
                    <div class="buffet-box">
                      <div style="font-weight:800;color:#fca5a5;margin-bottom:6px;">الجلسات الملغاة (${cancelledList.length})</div>
                      ${cancelledList
                        .map(
                          (c) => `
                          <div class="buffet-item-row">
                            <span>${c.unitName}</span>
                            <span style="color:#fca5a5;">ملغاة (${formatMoney(c.estimatedAmount)} ج.م)</span>
                          </div>
                        `
                        )
                        .join("")}
                    </div>
                  `
                  : ""
              }
            `
            : ""
        }

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="btn btn-danger ${canClose ? "" : "btn-disabled"}" style="flex:1;"
            onclick="window.closeCurrentShift()">
            ${isDifferentOwner ? `مقفل على (${s.openedByName})` : "🔒 إغلاق الشيفت"}
          </button>
          ${
            canSeeShiftFinancials
              ? `<button type="button" class="btn btn-success" id="btnWhatsappCurrentShift">📲 إرسال تقرير واتساب</button>`
              : ""
          }
        </div>
      </div>

      ${canSeeShiftFinancials ? renderClosedShiftsHistoryCard() : ""}
    `;

    const waBtn = document.getElementById("btnWhatsappCurrentShift");
    if (waBtn) {
      waBtn.onclick = () => {
        sendShiftReportToWhatsapp({ ...s, closedAt: Date.now() }, totals);
      };
    }
  }

  function renderClosedShiftsHistoryCard() {
    const selectedDate = state.shiftHistoryDateFilter || new Date().toISOString().slice(0, 10);
    const list = (state.closedShiftsHistory || []).filter((sh) => {
      const shDate = sh.dateIso || new Date(sh.startedAt).toISOString().slice(0, 10);
      return shDate === selectedDate;
    });

    return `
      <div class="card">
        <div class="section-header" style="margin-bottom:10px;">
          <div>
            <h3>📚 سجل الشيفتات المغلقة</h3>
            <div style="font-size:0.78rem;color:var(--text-muted);">اختر التاريخ لعرض الشيفتات المغلقة في هذا اليوم</div>
          </div>
          <input type="date" id="shiftHistoryDatePicker" class="input" style="width:auto;" value="${selectedDate}"
            onchange="window.setShiftHistoryDate(this.value)" />
        </div>

        ${
          list.length === 0
            ? `<div style="color:var(--text-muted);font-size:0.86rem;">لا توجد شيفتات مغلقة بتاريخ ${selectedDate}</div>`
            : list
                .map(
                  (sh) => `
                  <div class="buffet-box">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <strong>${sh.id} • ${sh.openedByName || "غير محدد"}</strong>
                      <div style="display:flex;align-items:center;gap:6px;">
                        <strong style="color:#86efac;">${formatMoney(sh.totals.grandTotal)} ج.م</strong>
                        <button type="button" class="mini-btn" onclick="window.resendHistoryShiftWhatsapp('${sh.id}')">📲 واتساب</button>
                      </div>
                    </div>
                    <div style="font-size:0.78rem;color:var(--text-muted);">
                      من ${new Date(sh.startedAt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
                      إلى ${new Date(sh.closedAt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
                      • فواتير: ${sh.totals.count} (كاش: ${formatMoney(sh.totals.cashTotal)} • إنستاباي: ${formatMoney(sh.totals.instapayTotal)})
                    </div>
                  </div>
                `
                )
                .join("")
        }
      </div>
    `;
  }

  function resendHistoryShiftWhatsapp(shiftId) {
    const sh = (state.closedShiftsHistory || []).find((x) => x.id === shiftId);
    if (!sh) return;
    sendShiftReportToWhatsapp(sh, sh.totals || calcShiftTotals(sh.closedInvoices || []));
  }

  function setShiftHistoryDate(dateStr) {
    state.shiftHistoryDateFilter = dateStr || new Date().toISOString().slice(0, 10);
    renderAll();
  }

  function getAllHistoricalInvoices() {
    const all = [];
    if (state.activeShift && Array.isArray(state.activeShift.closedInvoices)) {
      all.push(...state.activeShift.closedInvoices);
    }
    if (Array.isArray(state.unshiftedInvoices)) {
      all.push(...state.unshiftedInvoices);
    }
    (state.closedShiftsHistory || []).forEach((sh) => {
      if (Array.isArray(sh.closedInvoices)) all.push(...sh.closedInvoices);
    });
    return all;
  }

  function renderReportsView(container) {
    if (!isOwner() && !hasPerm("can_view_financials")) {
      container.innerHTML = `
        <div class="card" style="text-align:center;padding:24px;">
          <div style="font-size:2rem;margin-bottom:8px;">🔒</div>
          <h3>التقارير المالية مقفولة</h3>
          <div style="font-size:0.86rem;color:var(--text-muted);margin-top:6px;">
            هذه الصفحة متاحة للمالك فقط، أو لمن يفعّل له المالك صلاحية عرض التقارير من الإعدادات.
          </div>
        </div>
      `;
      return;
    }

    const mode = state.reportFilterMode || "day";
    const selDate = state.reportSelectedDate || new Date().toISOString().slice(0, 10);
    const selMonth = selDate.slice(0, 7);
    const startRange = state.reportRangeStart || selDate;
    const endRange = state.reportRangeEnd || selDate;

    const allInvoices = getAllHistoricalInvoices();
    const filteredInvoices = allInvoices.filter((inv) => {
      const d = inv.dateIso || new Date(inv.closedAt).toISOString().slice(0, 10);
      if (mode === "day") return d === selDate;
      if (mode === "month") return d.startsWith(selMonth);
      if (mode === "range") return d >= startRange && d <= endRange;
      return true;
    });

    const totals = calcShiftTotals(filteredInvoices);

    container.innerHTML = `
      <div class="card">
        <div class="section-header">
          <div>
            <h3>📊 التقارير والمبيعات</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">فلترة الإيرادات حسب اليوم أو الشهر أو فترة محددة</div>
          </div>
        </div>

        <div class="filter-bar" style="margin-bottom:10px;">
          <button type="button" class="filter-chip ${mode === "day" ? "active" : ""}" onclick="window.setReportFilterMode('day')">حسب اليوم</button>
          <button type="button" class="filter-chip ${mode === "month" ? "active" : ""}" onclick="window.setReportFilterMode('month')">حسب الشهر</button>
          <button type="button" class="filter-chip ${mode === "range" ? "active" : ""}" onclick="window.setReportFilterMode('range')">فترة (من - إلى)</button>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          ${
            mode === "day"
              ? `<input type="date" class="input" style="max-width:220px;" value="${selDate}" onchange="window.setReportDate(this.value)" />`
              : mode === "month"
              ? `<input type="month" class="input" style="max-width:220px;" value="${selMonth}" onchange="window.setReportDate(this.value + '-01')" />`
              : `
                <input type="date" class="input" style="max-width:170px;" value="${startRange}" onchange="window.setReportRange('start', this.value)" />
                <input type="date" class="input" style="max-width:170px;" value="${endRange}" onchange="window.setReportRange('end', this.value)" />
              `
          }
        </div>

        <div class="kpi-grid">
          <div class="kpi-box">
            <div class="kpi-label">إجمالي الدخل</div>
            <div class="kpi-val" style="color:#c4b5fd;">${formatMoney(totals.grandTotal)} ج.م</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">عدد الفواتير</div>
            <div class="kpi-val">${totals.count}</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">كاش</div>
            <div class="kpi-val" style="color:#86efac;">${formatMoney(totals.cashTotal)} ج.م</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">إنستاباي</div>
            <div class="kpi-val" style="color:#93c5fd;">${formatMoney(totals.instapayTotal)} ج.م</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">إيراد اللعب</div>
            <div class="kpi-val">${formatMoney(roundMoney(totals.playTotal + totals.gameTotal))} ج.م</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">إيراد البوفيه</div>
            <div class="kpi-val">${formatMoney(totals.buffetTotal)} ج.م</div>
          </div>
        </div>
      </div>
    `;
  }

  function setReportFilterMode(mode) {
    state.reportFilterMode = mode;
    renderAll();
  }

  function setReportDate(val) {
    if (val) state.reportSelectedDate = val;
    renderAll();
  }

  function setReportRange(which, val) {
    if (which === "start") state.reportRangeStart = val;
    if (which === "end") state.reportRangeEnd = val;
    renderAll();
  }

  function renderAuditView(container) {
    const logs = state.auditLogs || [];
    container.innerHTML = `
      <div class="card">
        <div class="section-header">
          <div>
            <h3>🛡️ سجل العمليات والمراقبة (${logs.length})</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">تسجيل تلقائي لكل حركة يقوم بها المالك أو الكاشير</div>
          </div>
        </div>

        ${
          logs.length === 0
            ? `<div style="color:var(--text-muted);font-size:0.86rem;">لا توجد عمليات مسجلة بعد</div>`
            : logs
                .slice(0, 80)
                .map(
                  (l) => `
                  <div class="buffet-item-row">
                    <div>
                      <strong>${l.action}</strong> — <span style="color:var(--text-muted);">${l.details}</span>
                      <div style="font-size:0.74rem;color:#93c5fd;">بواسطة: ${l.role} • ${l.dateIso || ""} (${l.time})</div>
                    </div>
                  </div>
                `
                )
                .join("")
        }
      </div>
    `;
  }
  function renderSettingsView(container) {
    if (!isOwner() && !hasPerm("page_settings")) {
      container.innerHTML = `<div class="card"><h3>🔒 الإعدادات متاحة للمالك فقط</h3></div>`;
      return;
    }

    const tabs = [
      { id: "profile", label: "👤 الملف الشخصي" },
      { id: "appearance", label: "🎨 الألوان والخلفية" },
      { id: "employees", label: "👥 الموظفين والصلاحيات" },
      { id: "billing", label: "💰 الحساب والشيفت" },
      { id: "branches", label: "🏢 الفروع والاشتراك" }
    ];

    const curTab = state.activeSettingsTab || "profile";
    const tabButtonsHtml = `
      <div class="filter-bar" style="margin-bottom:14px;">
        ${tabs
          .map(
            (t) => `<button type="button" class="filter-chip ${curTab === t.id ? "active" : ""}" onclick="window.setSettingsTab('${t.id}')">${t.label}</button>`
          )
          .join("")}
      </div>
    `;

    let bodyHtml = "";

    if (curTab === "profile") {
      bodyHtml = `
        <div class="card">
          <h3 style="margin-bottom:10px;">👤 بيانات المكان والمالك</h3>
          <label style="font-size:0.82rem;">اسم المكان</label>
          <input id="cfgBusinessName" class="input" value="${state.profile.businessName || ""}" style="margin:4px 0 10px;" />

          <label style="font-size:0.82rem;">اسم المالك</label>
          <input id="cfgOwnerName" class="input" value="${state.profile.ownerName || ""}" style="margin:4px 0 10px;" />

          <label style="font-size:0.82rem;color:#86efac;font-weight:700;">📲 رقم واتساب المالك (لإرسال تقرير الشيفت تلقائياً)</label>
          <input id="cfgWhatsappPhone" type="tel" class="input" placeholder="مثال: 01012345678" value="${state.profile.whatsappPhone || ""}" style="margin:4px 0 10px;" />

          <label style="font-size:0.82rem;">رمز PIN للمالك</label>
          <input id="cfgOwnerPin" type="text" class="input" value="${(state.employees.find((e) => e.role === "owner") || {}).pin || "1234"}" style="margin:4px 0 12px;" />

          <button type="button" class="btn btn-primary" style="width:100%;" id="saveProfileCfgBtn">حفظ البيانات</button>
        </div>
      `;
    } else if (curTab === "appearance") {
      const appCfg = state.appearance;
      bodyHtml = `
        <div class="card">
          <h3 style="margin-bottom:10px;">🎨 الثيمات الجاهزة</h3>
          <div class="catalog-grid" style="margin-bottom:14px;">
            ${THEME_PRESETS.map(
              (th) => `
              <div class="catalog-card" style="border-color:${appCfg.themeId === th.id ? th.primary : "var(--border)"};"
                onclick="window.selectPresetTheme('${th.id}')">
                <div style="width:26px;height:26px;border-radius:50%;background:${th.primary};margin:0 auto 6px;"></div>
                <div style="font-weight:800;font-size:0.84rem;">${th.name}</div>
              </div>
            `
            ).join("")}
          </div>

          <div class="buffet-box" style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
              <div>
                <div style="font-weight:800;">🎯 اختيار لون مخصص للبرنامج</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">اضغط على الدائرة لاختيار أي لون وسيتم تطبيقه فوراً على كل البرنامج</div>
              </div>
              <input type="color" id="cfgCustomPrimaryColor" value="${appCfg.primaryColor || "#7c3aed"}"
                style="width:52px;height:44px;border:none;border-radius:10px;background:transparent;cursor:pointer;" />
            </div>
          </div>

          <div class="setting-row" style="margin-bottom:10px;">
            <div>
              <div class="setting-title">🖼️ خلفية مخصصة (للمالك)</div>
              <div class="setting-desc">تفعيل صورة خلفية مخصصة للواجهة</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgWallpaperToggle" ${appCfg.ownerOnlyWallpaperEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div style="margin-bottom:10px;">
            <label style="font-size:0.82rem;">رفع صورة خلفية من الجهاز:</label>
            <input type="file" id="cfgWallpaperFile" accept="image/*" class="input" style="margin-top:4px;" />
          </div>

          <div style="margin-bottom:12px;">
            <label style="font-size:0.82rem;">درجة وضوح الخلفية (${appCfg.wallpaperStrength || 50}%):</label>
            <input type="range" id="cfgWallpaperStrength" min="10" max="100" value="${appCfg.wallpaperStrength || 50}" style="width:100%;" />
          </div>

          <button type="button" class="btn btn-primary" style="width:100%;" id="saveAppearanceBtn">حفظ الألوان والخلفية</button>
        </div>
      `;
    } else if (curTab === "employees") {
      const cashiers = (state.employees || []).filter((e) => e.role !== "owner");
      const targetEmp = cashiers[0] || state.employees[1];
      const perms = targetEmp ? targetEmp.permissions : state.settings.permissions;

      const permItems = [
        { key: "can_view_financials", title: "عرض تقارير وإجمالي الشيفت والمبيعات", desc: "إذا أُغلقت: يرى الكاشير زرار بدء/إغلاق الشيفت فقط بدون أي أرقام" },
        { key: "page_reports", title: "فتح صفحة التقارير", desc: "السماح بدخول تبويب التقارير" },
        { key: "can_close_shift", title: "إغلاق الشيفت", desc: "السماح للكاشير بإغلاق الشيفت" },
        { key: "can_start_session", title: "بدء جلسة جديدة", desc: "تشغيل الأجهزة والترابيزات" },
        { key: "can_end_session", title: "إغلاق الجلسة وتحصيل الفاتورة", desc: "إنهاء الحجز واستلام النقدية" },
        { key: "can_add_buffet", title: "إضافة بوفيه للجلسات", desc: "إضافة مشروبات ومأكولات" },
        { key: "can_modify_buffet", title: "تعديل أو حذف بوفيه مضاف", desc: "تقليل الكمية أو حذف صنف من الفاتورة" },
        { key: "can_cancel_session", title: "إلغاء جلسة شغالة", desc: "إلغاء حجز بدون تحصيل" },
        { key: "can_transfer_session", title: "نقل الحجز لجهاز آخر", desc: "تحويل الجلسة بين الأجهزة" },
        { key: "can_change_time", title: "تغيير أو تمديد الوقت", desc: "تعديل مدة الجلسات" },
        { key: "can_switch_mode", title: "التبديل بين سنجل وملتي", desc: "تغيير نمط اللعب أثناء الجلسة" },
        { key: "page_devices", title: "إدارة الأجهزة والأسعار", desc: "إضافة أو تعديل الأجهزة" },
        { key: "page_buffet", title: "إدارة البوفيه والمخزون", desc: "تعديل أسعار وكميات البوفيه" },
        { key: "page_audit", title: "سجل المراقبة", desc: "مشاهدة سجل العمليات" }
      ];

      bodyHtml = `
        <div class="card">
          <h3 style="margin-bottom:6px;">👥 صلاحيات الكاشير (${targetEmp ? targetEmp.name : "الكاشير"})</h3>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:12px;">
            تحكم في كل ما يظهر للكاشير من هنا
          </div>

          ${permItems
            .map(
              (p) => `
              <div class="setting-row" style="margin-bottom:8px;">
                <div>
                  <div class="setting-title">${p.title}</div>
                  <div class="setting-desc">${p.desc}</div>
                </div>
                <label class="switch">
                  <input type="checkbox" data-perm-key="${p.key}" ${perms && perms[p.key] ? "checked" : ""} />
                  <span class="slider"></span>
                </label>
              </div>
            `
            )
            .join("")}
        </div>
      `;
    } else if (curTab === "billing") {
      const b = state.settings.billing;
      const sc = state.settings.shiftConfig;
      bodyHtml = `
        <div class="card">
          <h3 style="margin-bottom:10px;">💰 إعدادات الحساب والشيفت</h3>

          <div class="setting-row" style="margin-bottom:8px;">
            <div>
              <div class="setting-title">إلزام فتح شيفت قبل العمل</div>
              <div class="setting-desc">منع تشغيل أي جهاز إلا بعد الضغط على بدء الشيفت</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRequireShift" ${sc.requireShiftEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row" style="margin-bottom:8px;">
            <div>
              <div class="setting-title">📲 فتح واتساب تلقائياً عند إغلاق الشيفت</div>
              <div class="setting-desc">تجهيز رسالة التقرير اليومي وإرسالها لرقم المالك فور قفل الشيفت</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgAutoWaShift" ${sc.autoWhatsappShiftReport ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row" style="margin-bottom:8px;">
            <div>
              <div class="setting-title">تقريب حساب الوقت لأقرب 5 جنيه</div>
              <div class="setting-desc">جبر الكسور لأعلى مضاعف 5</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRoundFive" ${b.roundToFive ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row" style="margin-bottom:8px;">
            <div>
              <div class="setting-title">إيقاف العداد عند انتهاء الوقت المحدد</div>
              <div class="setting-desc">توقف الحساب تلقائياً عند نهاية الدقائق المحددة</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgStopFixed" ${b.allowOvertimeOnFixed ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row" style="margin-bottom:8px;">
            <div>
              <div class="setting-title">تفعيل خانة الخصم في الفاتورة</div>
              <div class="setting-desc">السماح بعمل خصم على الفواتير</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgAllowDiscount" ${b.allowDiscount ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row" style="margin-bottom:8px;">
            <div>
              <div class="setting-title">تفعيل الدفع المقدم</div>
              <div class="setting-desc">خيار حاسب مقدماً عند بدء الحجز</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgPrepaid" ${b.prepaidEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row" style="margin-bottom:8px;">
            <div>
              <div class="setting-title">تفعيل الحساب بالجيم</div>
              <div class="setting-desc">إظهار خيار اللعب بالجيم</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgGamePricing" ${b.gamePricingEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل طلبات QR</div>
              <div class="setting-desc">إظهار زر طلبات QR في الشريط العلوي</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgQrEnabled" ${state.settings.qr.enabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        </div>
      `;
    } else if (curTab === "branches") {
      bodyHtml = `
        <div class="card">
          <h3 style="margin-bottom:10px;">🏢 الفروع والمزامنة السحابية</h3>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:10px;">
            الفرع النشط حالياً: <strong>${state.activeBranchId}</strong> — المزامنة تعمل تلقائياً بين كل الأجهزة المتصلة بنفس الفرع.
          </div>
          ${state.branches
            .map(
              (br) => `
              <div class="buffet-item-row">
                <div><strong>${br.name}</strong> (${br.id})</div>
                <button type="button" class="mini-btn" onclick="window.renameBranchPrompt('${br.id}')">تعديل الاسم</button>
              </div>
            `
            )
            .join("")}
        </div>
      `;
    }

    container.innerHTML = `${tabButtonsHtml}${bodyHtml}`;

    const saveProfBtn = document.getElementById("saveProfileCfgBtn");
    if (saveProfBtn) {
      saveProfBtn.onclick = () => {
        state.profile.businessName = document.getElementById("cfgBusinessName").value.trim() || "Ozil PS 2";
        state.profile.ownerName = document.getElementById("cfgOwnerName").value.trim() || "Ozil PS — Owner";
        state.profile.whatsappPhone = document.getElementById("cfgWhatsappPhone").value.trim();
        const newPin = document.getElementById("cfgOwnerPin").value.trim();
        const ownerEmp = state.employees.find((e) => e.role === "owner");
        if (ownerEmp && newPin) ownerEmp.pin = newPin;
        if (state.branches[0]) state.branches[0].name = state.profile.businessName;
        saveState();
        renderAll();
        showToast("تم حفظ البيانات بنجاح");
      };
    }

    const customColorInp = document.getElementById("cfgCustomPrimaryColor");
    if (customColorInp) {
      customColorInp.oninput = (e) => {
        const hex = e.target.value;
        const pal = derivePaletteFromHex(hex);
        state.appearance.themeId = "custom";
        state.appearance.primaryColor = hex;
        state.appearance.primaryHoverColor = pal.hover;
        state.appearance.bgMain = pal.bgMain;
        state.appearance.bgSurface = pal.bgSurface;
        state.appearance.bgCard = pal.bgCard;
        state.appearance.bgInput = pal.bgInput;
        applyThemeAndWallpaper();
      };
      customColorInp.onchange = () => {
        saveState();
        renderAll();
        showToast("تم تفعيل وحفظ اللون المخصص");
      };
    }

    const wpFile = document.getElementById("cfgWallpaperFile");
    if (wpFile) {
      wpFile.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          state.appearance.ownerOnlyWallpaperDataUrl = String(reader.result || "");
          state.appearance.ownerOnlyWallpaperEnabled = true;
          applyThemeAndWallpaper();
          saveState();
          showToast("تم رفع الخلفية وتفعيلها");
        };
        reader.readAsDataURL(file);
      };
    }

    const saveAppBtn = document.getElementById("saveAppearanceBtn");
    if (saveAppBtn) {
      saveAppBtn.onclick = () => {
        const wpTgl = document.getElementById("cfgWallpaperToggle");
        const wpStr = document.getElementById("cfgWallpaperStrength");
        if (wpTgl) state.appearance.ownerOnlyWallpaperEnabled = wpTgl.checked;
        if (wpStr) state.appearance.wallpaperStrength = Number(wpStr.value || 50);
        applyThemeAndWallpaper();
        saveState();
        renderAll();
        showToast("تم حفظ الألوان والخلفية");
      };
    }

    document.querySelectorAll("[data-perm-key]").forEach((chk) => {
      chk.onchange = () => {
        const key = chk.dataset.permKey;
        const val = chk.checked;
        state.settings.permissions[key] = val;
        (state.employees || []).forEach((emp) => {
          if (emp.role !== "owner") {
            if (!emp.permissions) emp.permissions = { ...DEFAULT_PERMISSIONS };
            emp.permissions[key] = val;
          }
        });
        saveState();
        showToast("تم تحديث صلاحية الكاشير");
      };
    });

    const bindChk = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onchange = () => { fn(el.checked); saveState(); showToast("تم الحفظ"); };
    };
    bindChk("cfgRequireShift", (v) => { state.settings.shiftConfig.requireShiftEnabled = v; });
    bindChk("cfgAutoWaShift", (v) => { state.settings.shiftConfig.autoWhatsappShiftReport = v; });
    bindChk("cfgRoundFive", (v) => { state.settings.billing.roundToFive = v; });
    bindChk("cfgStopFixed", (v) => { state.settings.billing.allowOvertimeOnFixed = v; });
    bindChk("cfgAllowDiscount", (v) => { state.settings.billing.allowDiscount = v; });
    bindChk("cfgPrepaid", (v) => { state.settings.billing.prepaidEnabled = v; });
    bindChk("cfgGamePricing", (v) => { state.settings.billing.gamePricingEnabled = v; });
    bindChk("cfgQrEnabled", (v) => { state.settings.qr.enabled = v; renderHeaderAndNav(); });
  }

  function setSettingsTab(tabId) {
    state.activeSettingsTab = tabId;
    renderAll();
  }

  function selectPresetTheme(themeId) {
    const th = THEME_PRESETS.find((t) => t.id === themeId);
    if (!th) return;
    state.appearance.themeId = th.id;
    state.appearance.primaryColor = th.primary;
    state.appearance.primaryHoverColor = th.hover;
    state.appearance.bgMain = th.bgMain;
    state.appearance.bgSurface = th.bgSurface;
    state.appearance.bgCard = th.bgCard;
    state.appearance.bgInput = th.bgInput;
    applyThemeAndWallpaper();
    saveState();
    renderAll();
    showToast(`تم تفعيل ثيم ${th.name}`);
  }

  function renameBranchPrompt(brId) {
    const br = state.branches.find((b) => b.id === brId);
    if (!br) return;
    const newName = prompt("اكتب اسم الفرع الجديد:", br.name);
    if (newName && newName.trim()) {
      br.name = newName.trim();
      saveState();
      renderAll();
    }
  }

  function goToSubscriptionTab() {
    state.activeMainTab = "settings";
    state.activeSettingsTab = "branches";
    renderAll();
  }

  function switchMainTab(tabName) {
    state.activeMainTab = tabName;
    closeDrawer();
    renderAll();
  }

  function renderAll() {
    applyThemeAndWallpaper();
    updateNetworkIndicator();
    if (!renderAuthGate()) return;
    renderHeaderAndNav();

    const mainView = document.getElementById("mainView");
    if (!mainView) return;

    const tab = state.activeMainTab || "home";
    if (tab === "home") renderHomeView(mainView);
    else if (tab === "devices") renderUnitsManagerView(mainView, "بلايستيشن", "🎮 أجهزة البلايستيشن");
    else if (tab === "tables") renderUnitsManagerView(mainView, "بينج بونج", "🏓 الترابيزات والبينج بونج");
    else if (tab === "rooms") renderUnitsManagerView(mainView, "غرف", "🚪 الغرف");
    else if (tab === "cafe") renderCafeView(mainView);
    else if (tab === "buffet") renderBuffetView(mainView);
    else if (tab === "shifts") renderShiftsView(mainView);
    else if (tab === "reports") renderReportsView(mainView);
    else if (tab === "audit") renderAuditView(mainView);
    else if (tab === "settings") renderSettingsView(mainView);
    else renderHomeView(mainView);
  }

  function tickLiveTimers() {
    const now = Date.now();
    state.units.forEach((u) => {
      if (!u.session) return;
      const bd = computeSessionBreakdown(u, now);

      const clockEl = document.querySelector(`[data-clock-for="${u.id}"]`);
      if (clockEl) clockEl.textContent = formatClock(bd.displayElapsedSec);

      const costEl = document.querySelector(`[data-cost-for="${u.id}"]`);
      if (costEl) costEl.textContent = `${formatMoney(bd.total)} ج.م`;

      const hgEl = document.querySelector(`[data-hourglass-for="${u.id}"]`);
      if (hgEl && bd.isFixed) hgEl.textContent = `⏳ ${bd.remainingMinutesCeil} د`;

      if (state.activeSessionUnitId === u.id) {
        const mClock = document.getElementById("liveModalClock");
        if (mClock) mClock.textContent = formatClock(bd.displayElapsedSec);

        const mTot = document.getElementById("liveModalTotalBadge");
        if (mTot) mTot.textContent = `${formatMoney(bd.total)} ج.م`;

        const mRem = document.getElementById("liveModalRemainingBadge");
        if (mRem) mRem.textContent = `${formatMoney(bd.remainingDue)} ج.م`;

        const mHg = document.getElementById("modalHourglassBadge");
        if (mHg && bd.isFixed) mHg.textContent = `⏳ ${bd.remainingMinutesCeil} د`;
      }

      if (bd.isFixed && bd.remainingFixedSec !== null) {
        const key = u.session.sessionKey || `${u.id}_${u.session.startedAt}`;
        if (bd.remainingFixedSec <= 10 && bd.remainingFixedSec > 0 && !warnedTenSecSessions.has(key)) {
          warnedTenSecSessions.add(key);
          playTenSecLoudAlert(5);
          showToast(`⏰ متبقي أقل من 10 ثواني على ${u.name}`);
        }
        if (bd.remainingFixedSec <= 0 && !expiredNotifiedSessions.has(key)) {
          expiredNotifiedSessions.add(key);
          playTenSecLoudAlert(8);
          showToast(`🔔 انتهى الوقت المحدد لـ ${u.name}`);
        }
      }
    });
  }

  setInterval(tickLiveTimers, 1000);

  document.getElementById("openDrawerBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchMainTab(btn.dataset.tab);
    });
  });

  document.getElementById("openQrModalBtn")?.addEventListener("click", openQrModal);

  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    state.isLoggedIn = false;
    saveLocalAuth();
    closeDrawer();
    renderAll();
  });

  document.getElementById("sessionModal")?.addEventListener("click", (e) => {
    if (e.target.id === "sessionModal") closeSessionModal();
  });
  document.getElementById("startSessionModal")?.addEventListener("click", (e) => {
    if (e.target.id === "startSessionModal") closeStartSessionModal();
  });
  document.getElementById("currentInvoiceModal")?.addEventListener("click", (e) => {
    if (e.target.id === "currentInvoiceModal") closeCurrentInvoiceModal();
  });
  document.getElementById("addBuffetModal")?.addEventListener("click", (e) => {
    if (e.target.id === "addBuffetModal") closeAddBuffetModal();
  });
  document.getElementById("subModal")?.addEventListener("click", (e) => {
    if (e.target.id === "subModal") closeSubModal();
  });
  document.getElementById("qrModal")?.addEventListener("click", (e) => {
    if (e.target.id === "qrModal") closeQrModal();
  });

  window.openStartSessionModal = openStartSessionModal;
  window.closeStartSessionModal = closeStartSessionModal;
  window.setStartDraftField = setStartDraftField;
  window.confirmStartSessionFromModal = confirmStartSessionFromModal;
  window.startSession = startSession;
  window.openSessionModal = openSessionModal;
  window.closeSessionModal = closeSessionModal;
  window.switchSessionMode = switchSessionMode;
  window.addGameToSession = addGameToSession;
  window.openTransferDialog = openTransferDialog;
  window.openChangeTimeDialog = openChangeTimeDialog;
  window.openExtendTimeDialog = openExtendTimeDialog;
  window.openAddBuffetModal = openAddBuffetModal;
  window.closeAddBuffetModal = closeAddBuffetModal;
  window.setBuffetFilter = setBuffetFilter;
  window.pickBuffetProduct = pickBuffetProduct;
  window.changeSessionBuffetQty = changeSessionBuffetQty;
  window.removeSessionBuffetItem = removeSessionBuffetItem;
  window.setPaymentMethod = setPaymentMethod;
  window.openCurrentInvoiceModal = openCurrentInvoiceModal;
  window.closeCurrentInvoiceModal = closeCurrentInvoiceModal;
  window.confirmPaymentAndClose = confirmPaymentAndClose;
  window.cancelSession = cancelSession;
  window.openLastClosedInvoiceModal = openLastClosedInvoiceModal;
  window.closeLastClosedInvoiceModal = closeLastClosedInvoiceModal;
  window.closeSubModal = closeSubModal;
  window.openQrModal = openQrModal;
  window.closeQrModal = closeQrModal;
  window.acceptQrOrder = acceptQrOrder;
  window.rejectQrOrder = rejectQrOrder;
  window.setUnitFilter = setUnitFilter;
  window.switchMainTab = switchMainTab;
  window.openAddUnitDialog = openAddUnitDialog;
  window.openEditUnitDialog = openEditUnitDialog;
  window.toggleUnitMaintenance = toggleUnitMaintenance;
  window.deleteUnit = deleteUnit;
  window.adjustProductStock = adjustProductStock;
  window.openEditBuffetProdDialog = openEditBuffetProdDialog;
  window.deleteBuffetProd = deleteBuffetProd;
  window.startNewShift = startNewShift;
  window.closeCurrentShift = closeCurrentShift;
  window.setShiftHistoryDate = setShiftHistoryDate;
  window.resendHistoryShiftWhatsapp = resendHistoryShiftWhatsapp;
  window.setReportFilterMode = setReportFilterMode;
  window.setReportDate = setReportDate;
  window.setReportRange = setReportRange;
  window.setSettingsTab = setSettingsTab;
  window.selectPresetTheme = selectPresetTheme;
  window.renameBranchPrompt = renameBranchPrompt;
  window.goToSubscriptionTab = goToSubscriptionTab;

   function bridgeHtmlToEngine() {
    if (!document.getElementById("mainView")) {
      const mc = document.getElementById("mainContent");
      if (mc) mc.id = "mainView";
    }
    if (!document.getElementById("authGate")) {
      let ag = document.getElementById("loginModal");
      if (!ag) {
        ag = document.createElement("div");
        ag.id = "authGate";
        ag.className = "modal-backdrop hidden";
        document.body.appendChild(ag);
      } else {
        ag.id = "authGate";
      }
    }
    if (!document.getElementById("appShell")) {
      const appEl = document.getElementById("app");
      if (appEl) appEl.id = "appShell";
    }
    if (!document.getElementById("brandTitle")) {
      const bt = document.getElementById("activeBranchNameLabel") || document.getElementById("topPageBranchTitle");
      if (bt) bt.id = "brandTitle";
    }
    if (!document.getElementById("drawerShopTitle")) {
      const dt = document.getElementById("activeBranchNameLabel");
      if (dt) dt.id = "drawerShopTitle";
    }
    if (!document.getElementById("drawerRoleLabel")) {
      const dr = document.getElementById("drawerAccountBadge");
      if (dr) dr.id = "drawerRoleLabel";
    }
    if (!document.getElementById("branchSwitcher")) {
      const bs = document.getElementById("branchSelectDrawer");
      if (bs) bs.id = "branchSwitcher";
    }
    if (!document.getElementById("qrPendingBadge")) {
      const qb = document.getElementById("qrBadge");
      if (qb) qb.id = "qrPendingBadge";
    }

    document.getElementById("btnMenuDrawer")?.addEventListener("click", openDrawer);
    document.getElementById("btnCloseDrawer")?.addEventListener("click", closeDrawer);
    document.getElementById("btnQrScan")?.addEventListener("click", openQrModal);
    document.getElementById("btnRefreshApp")?.addEventListener("click", () => {
      pullFromFirebase(true);
      showToast("تم تحديث البيانات");
    });

    document.querySelectorAll(".drawer-item[data-tab]").forEach((btn) => {
      btn.classList.add("nav-tab");
      btn.addEventListener("click", () => {
        switchMainTab(btn.dataset.tab);
      });
    });

    const oldFloat = document.getElementById("floatingInvoiceBtn");
    if (oldFloat) oldFloat.style.display = "none";
  }

  bridgeHtmlToEngine();
  renderAll();
})();
