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

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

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
    if (!Number.isFinite(num)) {
      return {
        bgMain: "#090710",
        bgSurface: "#120f1e",
        bgCard: "#181428",
        bgInput: "#0e0b18"
      };
    }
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
    pendingCloudPush: false
  };

  let state = loadState();
  let lastCloudHash = "";
  let isPushingCloud = false;
  let lastLocalMutationTs = 0;
  let pendingPushTimer = null;
  let syncGeneration = 0;
  let activeBuffetPickUnitId = null;
  let activeBuffetPickProdId = null;
  let activeBuffetPickQty = 1;
  let lastClosedInvoiceSession = null;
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
      ...(parsed || {}),
      activeShift: parsed && parsed.activeShift !== undefined ? parsed.activeShift : null,
      unshiftedInvoices: Array.isArray(parsed && parsed.unshiftedInvoices) ? parsed.unshiftedInvoices : [],
      lastClosedInvoice: (parsed && parsed.lastClosedInvoice) || null,
      profile: { ...structuredClone(DEFAULT_STATE.profile), ...((parsed && parsed.profile) || {}) },
      employees: Array.isArray(parsed && parsed.employees) && parsed.employees.length > 0
        ? parsed.employees
        : structuredClone(DEFAULT_STATE.employees),
      branches: Array.isArray(parsed && parsed.branches) && parsed.branches.length > 0
        ? parsed.branches.slice(0, 4)
        : structuredClone(DEFAULT_STATE.branches),
      subscription: { ...structuredClone(DEFAULT_STATE.subscription), ...((parsed && parsed.subscription) || {}) },
      appearance: { ...structuredClone(DEFAULT_STATE.appearance), ...((parsed && parsed.appearance) || {}) },
      settings: {
        ...structuredClone(DEFAULT_STATE.settings),
        ...((parsed && parsed.settings) || {}),
        permissions: { ...structuredClone(DEFAULT_STATE.settings.permissions), ...((parsed && parsed.settings && parsed.settings.permissions) || {}) },
        billing: { ...structuredClone(DEFAULT_STATE.settings.billing), ...((parsed && parsed.settings && parsed.settings.billing) || {}) },
        shiftConfig: { ...structuredClone(DEFAULT_STATE.settings.shiftConfig), ...((parsed && parsed.settings && parsed.settings.shiftConfig) || {}) },
        qr: { ...structuredClone(DEFAULT_STATE.settings.qr), ...((parsed && parsed.settings && parsed.settings.qr) || {}) },
        invoice: { ...structuredClone(DEFAULT_STATE.settings.invoice), ...((parsed && parsed.settings && parsed.settings.invoice) || {}) },
        venue: {
          ...structuredClone(DEFAULT_STATE.settings.venue),
          ...((parsed && parsed.settings && parsed.settings.venue) || {}),
          features: Array.isArray(parsed?.settings?.venue?.features) ? parsed.settings.venue.features : structuredClone(DEFAULT_STATE.settings.venue.features),
          photos: Array.isArray(parsed?.settings?.venue?.photos) ? parsed.settings.venue.photos : []
        }
      }
    };

    if (Array.isArray(merged.units)) {
      merged.units = merged.units.map((u) => ({
        ...u,
        psModel: u.category === "بلايستيشن" ? normalizePsModel(u.psModel, u.category) : ""
      }));
    }
    merged.pendingCloudPush = Boolean(parsed && parsed.pendingCloudPush);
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

  function getSharedCloudPayload() {
    const { pendingCloudPush, ...restState } = state;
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
      txt.textContent = state.pendingCloudPush ? "أوفلاين (معلّق)" : "أوفلاين";
      txt.style.color = "#fbbf24";
    } else if (status === "syncing") {
      dot.style.background = "#38bdf8";
      dot.style.boxShadow = "0 0 8px #38bdf8";
      txt.textContent = "مزامنة";
      txt.style.color = "#38bdf8";
    } else if (state.pendingCloudPush) {
      dot.style.background = "#f59e0b";
      dot.style.boxShadow = "0 0 8px #f59e0b";
      txt.textContent = "بانتظار الرفع";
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
      updateNetworkIndicator("offline");
      return false;
    }
    if (isPushingCloud) {
      if (pendingPushTimer) clearTimeout(pendingPushTimer);
      pendingPushTimer = setTimeout(() => pushToFirebase(), 350);
      return false;
    }
    isPushingCloud = true;
    const myGen = syncGeneration;
    lastLocalMutationTs = Date.now();
    updateNetworkIndicator("syncing");
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const branchKey = state.activeBranchId || "br-1";
      const payload = getSharedCloudPayload();
      const candidateHash = JSON.stringify({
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
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${branchKey}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      if (!res.ok) throw new Error("Sync failed");
      if (myGen === syncGeneration) {
        lastCloudHash = candidateHash;
        state.pendingCloudPush = false;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {}
        updateNetworkIndicator("online");
      }
      return true;
    } catch {
      if (myGen === syncGeneration) {
        state.pendingCloudPush = true;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {}
        updateNetworkIndicator("offline");
      }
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
    if (state.pendingCloudPush && !forceRender) {
      await pushToFirebase();
      return;
    }
    if (isPushingCloud && !forceRender) return;
    if (!forceRender && Date.now() - lastLocalMutationTs < 4000) return;
    const myGen = syncGeneration;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const branchKey = state.activeBranchId || "br-1";
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${branchKey}.json?t=${Date.now()}`, {
        signal: controller.signal
      });
      if (!res.ok) return;
      const cloud = await res.json();
      if (myGen !== syncGeneration) return;
      updateNetworkIndicator("online");
      if (!cloud || !Array.isArray(cloud.units)) {
        await pushToFirebase();
        return;
      }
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
        const keepLoggedIn = state.isLoggedIn;
        const keepRole = state.currentRole;
        const keepEmpId = state.currentEmployeeId;
        const keepTab = state.activeMainTab;
        const keepFilter = state.activeUnitFilter;
        const keepSettingsTab = state.activeSettingsTab;
        const keepModalUnit = state.activeSessionUnitId;
        const keepPay = state.selectedPaymentMethod;
        const keepBranch = state.activeBranchId;
        const keepLocalLastClosed = lastClosedInvoiceSession;

        state = mergeLoadedState({
          ...cloud,
          lastClosedInvoice: keepLocalLastClosed || cloud.lastClosedInvoice || null,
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
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {}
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    saveLocalAuth();
    updateNetworkIndicator();
    if (pendingPushTimer) clearTimeout(pendingPushTimer);
    pendingPushTimer = setTimeout(() => {
      pendingPushTimer = null;
      pushToFirebase();
    }, 60);
  }

  window.addEventListener("online", () => {
    updateNetworkIndicator("syncing");
    pushToFirebase().then((pushed) => {
      if (pushed) showToast("تم رفع البيانات وتحديث الحالة");
      pullFromFirebase(true);
    });
  });
  window.addEventListener("offline", () => {
    updateNetworkIndicator("offline");
    showToast("انقطع الاتصال — العمل مستمر محلياً وسيتم الرفع عند عودة النت");
  });

  setInterval(() => {
    if (document.hidden) return;
    if (navigator.onLine && state.pendingCloudPush && !isPushingCloud) {
      pushToFirebase();
    } else {
      pullFromFirebase(false);
    }
  }, 2000);
  setTimeout(() => pullFromFirebase(true), 200);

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
            <strong>${escapeHtml(unit.name)}</strong> (${escapeHtml(getUnitDisplayBadge(unit))})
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
          <div style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(unit.name)} — المدة الحالية: ${currentFixed} دقيقة</div>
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
        نقل الجلسة من <strong>${escapeHtml(sourceUnit.name)}</strong> (المدة: ${formatClock(bd.displayElapsedSec)} — الإجمالي: <strong>${formatMoney(bd.total)} ج.م</strong>).
      </p>
      <label style="display:block;font-weight:700;margin-bottom:6px;">اختر الجهاز / الترابيزة الجديدة:</label>
      <select id="transferTargetSelect" class="select" style="margin-bottom:14px;">
        ${freeUnits.map((u) => `<option value="${u.id}">${escapeHtml(u.name)} (${escapeHtml(getUnitDisplayBadge(u))})</option>`).join("")}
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
        <h3>تغيير الوقت — ${escapeHtml(unit.name)}</h3>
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
            <span>${Number(it.qty || 0)}× ${escapeHtml(it.name)}</span>
            <span>${formatMoney(roundMoney(roundMoney(it.price) * Number(it.qty || 0)))} ج.م</span>
          </div>
        `).join("")
      : "";

    box.innerHTML = `
      <div class="modal-header">
        <div>
          <h3>🧾 الفاتورة</h3>
          <div style="font-size:0.78rem;color:var(--text-muted);">
            ${invCfg.customEnabled && invCfg.shopName ? `${escapeHtml(invCfg.shopName)} • ` : ""}${escapeHtml(inv.id || "")}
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
        <div style="font-size:0.85rem;color:var(--text-muted);margin-top:2px;">${escapeHtml(inv.unitName || "")}</div>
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
        ? `<div style="color:var(--text-muted);font-size:0.8rem;padding:4px 0;">لا يوجد بوفيه بعد</div>`
        : s.buffetItems
            .map((item) => {
              const qty = Number(item.qty || 0);
              const unitPrice = roundMoney(item.price);
              return `
                <div class="buffet-item-row" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;font-size:0.82rem;">
                  <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                    ${
                      canModBuffet
                        ? `
                          <button type="button" class="mini-btn" style="padding:2px 7px;font-size:0.75rem;line-height:1.1;" onclick="window.removeSessionBuffetItem('${unit.id}', '${item.id}')">✕</button>
                          <button type="button" class="mini-btn" style="padding:2px 7px;font-size:0.75rem;line-height:1.1;" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', 1)">+</button>
                        `
                        : ""
                    }
                    <span style="font-size:0.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</span>
                  </div>
                  <div style="font-size:0.8rem;font-weight:800;white-space:nowrap;color:var(--text-muted);font-variant-numeric:tabular-nums;">
                    ${qty} × ${formatMoney(unitPrice)} ج.م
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
          <h2 style="font-size:1.2rem;">${escapeHtml(unit.name)}</h2>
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
        <div style="font-weight:800;margin-bottom:6px;font-size:0.88rem;">البوفيه</div>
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
              <div class="buffet-item-row" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;font-size:0.82rem;">
                <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                  ${
                    canModBuffet
                      ? `
                        <button type="button" class="mini-btn" style="padding:2px 7px;font-size:0.75rem;line-height:1.1;" onclick="window.removeSessionBuffetItem('${unit.id}', '${item.id}');window.openCurrentInvoiceModal('${unit.id}')">✕</button>
                        <button type="button" class="mini-btn" style="padding:2px 7px;font-size:0.75rem;line-height:1.1;" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', 1);window.openCurrentInvoiceModal('${unit.id}')">+</button>
                      `
                      : ""
                  }
                  <span style="font-size:0.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</span>
                </div>
                <strong style="font-size:0.8rem;white-space:nowrap;color:var(--text-muted);font-variant-numeric:tabular-nums;">${Number(item.qty || 0)} × ${formatMoney(item.price)} ج.م</strong>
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
            ${invCfg.customEnabled ? `<strong>${escapeHtml(invCfg.shopName)}</strong> • ` : ""}${escapeHtml(unit.name)} • بدأ ${formatTimeOnly(s.startedAt)}
          </div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeCurrentInvoiceModal()">✕</button>
      </div>

      <div class="invoice-summary-box">
        <div style="font-weight:800;color:#c4b5fd;margin-bottom:6px;">تفاصيل اللعب</div>
        <div class="summary-line">
          <span>${escapeHtml(unit.name)} — ${s.mode === "multi" ? "👥👥" : "👥"} (${formatMinutesHuman(bd.billableSec)})</span>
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
          ? `<div style="text-align:center;font-size:0.82rem;color:var(--text-muted);margin-bottom:10px;">${escapeHtml(invCfg.invoiceFooterNote)}</div>`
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
            <div style="font-size:1.15rem;font-weight:800;margin-bottom:4px;">${escapeHtml(prod.name)}</div>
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
            <div style="font-weight:800;">${escapeHtml(item.name)}</div>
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
          <h3>أضف بوفيه — ${escapeHtml(unit.name)}</h3>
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

      <input id="buffetSearchInput" class="input" placeholder="ابحث عن منتج..." value="${escapeHtml(state.buffetSearchQuery || "")}" />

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
            <h3>الطلب بالكود (QR) — ${unit ? escapeHtml(unit.name) : ""}</h3>
            <div style="font-size:0.8rem;color:var(--text-muted);">يمسح العميل الكود ويطلب من مكانه، ثم يوافق الموظف على الطلب</div>
          </div>
          <button type="button" class="icon-btn" onclick="window.closeQrModal()">✕</button>
        </div>

        <label style="display:block;font-weight:700;margin-bottom:6px;">اختر صنفاً ليطلبه العميل:</label>
        <select id="qrProdSelect" class="select" style="margin-bottom:10px;">
          ${availableProducts.map((p) => `<option value="${p.id}">${escapeHtml(p.name)} — ${formatMoney(p.price)} ج.م (متاح ${p.stock})</option>`).join("")}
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
                      <strong>${escapeHtml(o.unitName)}</strong>: ${escapeHtml(o.prodName)} × ${o.qty} (${formatMoney(roundMoney(roundMoney(o.price) * Number(o.qty || 0)))} ج.م)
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
    const allowedBranches = getAvailableBranchesForCurrentMode();
    if (!allowedBranches.some((b) => b.id === state.activeBranchId)) {
      state.activeBranchId = allowedBranches[0].id;
    }

    const emps = state.employees || [];
    const box = document.getElementById("loginModalBox");
    box.innerHTML = `
      <div class="modal-header">
        <div style="flex:1;text-align:center;">
          <strong style="font-size:1.3rem;">C.Nopel</strong>
          <div style="font-size:2rem;margin:4px 0;">🎮</div>
          <div style="font-size:0.82rem;color:var(--text-muted);">
            ${branchSwitchOnly ? "تبديل الفرع النشط" : "تسجيل الدخول واختيار الفرع"}
          </div>
        </div>
        ${forceLock ? "" : `<button type="button" class="icon-btn" onclick="window.closeLoginModal()">✕</button>`}
      </div>

      <label style="display:block;font-weight:700;margin-bottom:6px;">الفرع</label>
      <select id="loginBranchSelect" class="select" style="margin-bottom:10px;">
        ${allowedBranches
          .map((b) => `<option value="${b.id}" ${b.id === state.activeBranchId ? "selected" : ""}>${escapeHtml(b.name)}</option>`)
          .join("")}
      </select>

      ${branchSwitchOnly ? "" : `
        <label style="display:block;font-weight:700;margin-bottom:6px;">المستخدم / الموظف</label>
        <select id="loginEmpSelect" class="select" style="margin-bottom:10px;">
          ${emps.map((e) => `<option value="${e.id}" ${e.id === state.currentEmployeeId ? "selected" : ""}>${escapeHtml(e.name)} (${e.role === "owner" ? "مالك" : "كاشير"})</option>`).join("")}
        </select>

        <label style="display:block;font-weight:700;margin-bottom:6px;">الرقم السري (PIN)</label>
        <input id="loginPinInput" type="password" class="input" placeholder="••••" style="margin-bottom:14px;" />
      `}

      <button type="button" class="btn btn-primary" style="width:100%;" id="submitLoginBtn">
        ${branchSwitchOnly ? "فتح الفرع" : "دخول"}
      </button>
    `;

    document.getElementById("submitLoginBtn").onclick = () => {
      const selectedBranch = document.getElementById("loginBranchSelect").value;
      if (!branchSwitchOnly) {
        const selectedEmpId = document.getElementById("loginEmpSelect").value;
        const emp = emps.find((e) => e.id === selectedEmpId) || emps[0];
        const enteredPin = (document.getElementById("loginPinInput").value || "").trim();

        if (!emp || enteredPin !== String(emp.pin || "")) {
          showToast("الرقم السري غير صحيح!");
          return;
        }
        state.currentEmployeeId = emp.id;
        state.currentRole = emp.role === "owner" ? "owner" : "cashier";
        state.isLoggedIn = true;
      }

      const branchChanged = state.activeBranchId !== selectedBranch;
      state.activeBranchId = selectedBranch;
      if (!isOwner() && state.activeMainTab === "settings") {
        state.activeMainTab = "home";
      }
      saveLocalAuth();
      if (branchChanged) {
        syncGeneration += 1;
        lastCloudHash = "";
      }
      closeLoginModal();
      renderAll();
      if (branchChanged) {
        pullFromFirebase(true);
      }
      showToast(branchSwitchOnly ? "تم التبديل إلى الفرع بنجاح" : "تم تسجيل الدخول بنجاح");
    };

    document.getElementById("loginModal").classList.remove("hidden");
  }

  function closeLoginModal() {
    if (!state.isLoggedIn) return;
    document.getElementById("loginModal").classList.add("hidden");
  }

  function logoutSystem() {
    state.isLoggedIn = false;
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
              <span class="unit-cat-pill">${escapeHtml(badgeText)}</span>
              <div style="display:flex;align-items:center;gap:5px;">
                ${isBusy && bd.isFixed ? `<span class="hourglass-badge live-card-hourglass" data-unit-id="${u.id}" title="الوقت المتبقي">⏳ ${bd.remainingMinutesCeil} د</span>` : ""}
                <span class="status-dot-indicator ${isBusy ? "busy" : ""}"></span>
              </div>
            </div>

            <div class="unit-name">${escapeHtml(u.name)}</div>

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
        <span>${escapeHtml(state.activeUnitFilter)} (${filteredUnits.length})</span>
      </div>

      <div class="units-grid">${cardsHtml}</div>
    `;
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
                <span class="unit-cat-pill">${escapeHtml(badgeText)}</span>
                <span style="font-size:0.75rem;font-weight:800;color:${u.maintenance ? "#fbbf24" : (isBusy ? "#4ade80" : "#94a3b8")};">
                  ${u.maintenance ? "🔧 صيانة" : (isBusy ? "🟢 مشغول" : "متاح")}
                </span>
              </div>
              <div class="unit-name">${escapeHtml(u.name)}</div>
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
        <h3>${existing ? `تعديل — ${escapeHtml(existing.name)}` : "إضافة عنصر جديد"}</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">الاسم</label>
          <input id="editUnitName" class="input" placeholder="مثال: جهاز 4 أو غرفة VIP 2" value="${existing ? escapeHtml(existing.name) : ""}" />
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
        ? `<div class="low-stock-banner">⚠️ مخزون منخفض / نافذ: ${lowStockItems.map((i) => escapeHtml(i.name)).join(" ، ")}</div>`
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
                  <span class="unit-cat-pill">${escapeHtml(p.category)}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    ${isOut ? `<span class="sold-out-badge">نفذ</span>` : ""}
                    ${canStock ? `<button type="button" class="mini-btn" style="color:#fca5a5;border-color:rgba(239,68,68,0.45);" onclick="window.deleteBuffetCatalogItem('${p.id}')" title="حذف المنتج">🗑️</button>` : ""}
                  </div>
                </div>
                <div class="unit-name">${escapeHtml(p.name)}</div>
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
          <h3>📦 تعديل المخزون — ${escapeHtml(prod.name)}</h3>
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

    document.getElementById("btnSaveProdPrice").onclick = () => {
      prod.price = Math.max(0, roundMoney(document.getElementById("editProdPriceInput").value || 0));
      addAuditLog("تعديل سعر بوفيه", `${prod.name} -> ${formatMoney(prod.price)} ج.م`, true);
      saveState();
      closeSubModal();
      renderAll();
      showToast("تم تحديث السعر");
    };
  }

  function renderShiftsView(container) {
    if (!hasPerm("page_shifts")) {
      container.innerHTML = `<div class="panel"><h3>الشيفت مقفول</h3><p class="setting-desc">ليس لديك صلاحية الوصول للشيفت.</p></div>`;
      return;
    }

    const active = state.activeShift;
    const hideTotal = !isOwner() && Boolean(state.settings.shiftConfig.hideShiftTotalFromCashier);
    const hideInvs = !isOwner() && Boolean(state.settings.shiftConfig.hideShiftInvoicesFromCashier);
    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftEnabled);

    let activeBoxHtml = "";
    if (!active) {
      activeBoxHtml = `
        <div class="panel" style="text-align:center;padding:24px 16px;">
          <div style="font-size:2.2rem;margin-bottom:6px;">🕒</div>
          <h3 style="margin-bottom:4px;">لا يوجد شيفت مفتوح</h3>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:14px;">افتح شيفت لتتبع إيرادات الجلسات</div>
          <button type="button" class="start-gradient-btn" style="padding:11px 24px;" onclick="window.openNewShift()">▶ بدء الشيفت</button>
        </div>
      `;
    } else {
      const invoices = active.closedInvoices || [];
      const cashSum = roundMoney(invoices.filter((i) => i.paymentMethod === "cash").reduce((s, i) => roundMoney(s + roundMoney(i.total || 0)), 0));
      const instapaySum = roundMoney(invoices.filter((i) => i.paymentMethod === "instapay").reduce((s, i) => roundMoney(s + roundMoney(i.total || 0)), 0));
      const totalSum = roundMoney(cashSum + instapaySum);
      const isShiftOwner = !active.openedByEmpId || active.openedByEmpId === state.currentEmployeeId;
      const canClose = reqShift ? isShiftOwner : hasPerm("can_close_shift");

      if (!isOwner()) {
        activeBoxHtml = `
          <div class="panel" style="border-color:rgba(34,197,94,0.5);text-align:center;padding:22px 16px;">
            <div style="color:#4ade80;font-weight:800;font-size:1.05rem;margin-bottom:6px;">● شيفت مفتوح</div>
            <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:16px;">
              المسؤول: <strong>${escapeHtml(active.openedByName || "الكاشير")}</strong> • فُتح ${formatTimeOnly(active.openedAt)}
            </div>
            <button type="button" class="btn btn-danger ${canClose ? "" : "btn-disabled"}" style="padding:10px 22px;" onclick="window.closeCurrentShift()">🔒 إغلاق الشيفت</button>
          </div>
        `;
      } else {
        activeBoxHtml = `
          <div class="panel" style="border-color:rgba(34,197,94,0.5);">
            <div class="panel-title">
              <div>
                <span style="color:#4ade80;">● شيفت مفتوح</span>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">
                  المسؤول: <strong>${escapeHtml(active.openedByName || "المالك")}</strong> • فُتح ${formatTimeOnly(active.openedAt)}
                </div>
              </div>
              <button type="button" class="btn btn-danger ${canClose ? "" : "btn-disabled"}" onclick="window.closeCurrentShift()">🔒 إغلاق الشيفت</button>
            </div>
            <div class="summary-line"><span>🧾 عدد الحجوزات</span><strong>${invoices.length}</strong></div>
            <div class="summary-line"><span>💵 كاش</span><strong>${hideTotal ? "••••" : `${formatMoney(cashSum)} ج.م`}</strong></div>
            <div class="summary-line"><span>📱 إنستاباي</span><strong>${hideTotal ? "••••" : `${formatMoney(instapaySum)} ج.م`}</strong></div>
            <div class="summary-line total"><span>الإجمالي الحالي</span><span style="color:#c4b5fd;">${hideTotal ? "•••• (مخفي)" : `${formatMoney(totalSum)} ج.م`}</span></div>
            ${!hideInvs && invoices.length > 0 ? `
              <div style="margin-top:10px;border-top:1px solid var(--border-subtle);padding-top:8px;">
                <div style="font-size:0.8rem;font-weight:800;color:var(--text-muted);margin-bottom:6px;">فواتير الشيفت الحالي:</div>
                ${invoices.map(inv => `
                  <div class="buffet-item-row" style="font-size:0.8rem;">
                    <span>${escapeHtml(inv.unitName)} (${formatTimeOnly(inv.closedAt)})</span>
                    <strong>${hideTotal ? "••••" : `${formatMoney(inv.total)} ج.م`}</strong>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </div>
        `;
      }
    }

    if (!isOwner()) {
      container.innerHTML = activeBoxHtml;
      return;
    }

    const filterDate = state.shiftHistoryDateFilter || new Date().toISOString().slice(0, 10);
    const matchingShifts = (state.closedShiftsHistory || []).filter((sh) => sh.dateIso === filterDate);

    const historyHtml = matchingShifts.length === 0
      ? `<div style="text-align:center;color:var(--text-muted);padding:16px 0;font-size:0.86rem;">لا يوجد شيفتات لهذا اليوم</div>`
      : matchingShifts.map((sh) => `
          <div class="buffet-box" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${escapeHtml(sh.id)} • ${escapeHtml(sh.openedByName || "المالك")}</strong>
              <strong style="color:#4ade80;">${hideTotal ? "••••" : `${formatMoney(sh.total)} ج.م`}</strong>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">
              من ${formatTimeOnly(sh.openedAt)} إلى ${formatTimeOnly(sh.closedAt)} • الحجوزات: ${sh.invoicesCount}
            </div>
            <div style="font-size:0.78rem;margin-top:4px;">
              💵 كاش: <strong>${hideTotal ? "••••" : `${formatMoney(sh.cashSum || 0)} ج.م`}</strong> &nbsp;|&nbsp; 📱 إنستاباي: <strong>${hideTotal ? "••••" : `${formatMoney(sh.instapaySum || 0)} ج.م`}</strong>
            </div>
          </div>
        `).join("");

    container.innerHTML = `
      ${activeBoxHtml}
      <div class="panel">
        <div class="panel-title"><span>سجل جميع الشيفتات</span></div>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;">
          <input id="shiftHistoryDateInput" type="date" class="input" value="${escapeHtml(filterDate)}" />
          <button type="button" class="btn" onclick="window.setShiftDateFilter(new Date().toISOString().slice(0,10))">اليوم</button>
        </div>
        ${historyHtml}
      </div>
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
      if (state.activeShift.openedByEmpId && state.activeShift.openedByEmpId !== state.currentEmployeeId) {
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

  function parseRangeBoundary(val, isEnd = false) {
    if (!val) return NaN;
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [y, m, d] = str.split("-").map(Number);
      return isEnd
        ? new Date(y, m - 1, d, 23, 59, 59, 999).getTime()
        : new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
    }
    const parsed = new Date(str).getTime();
    if (Number.isNaN(parsed)) return NaN;
    if (isEnd && str.length <= 16) return parsed + 59999;
    return parsed;
  }

  function renderReportsView(container) {
    if (!hasPerm("page_reports") && !hasPerm("can_view_financials")) {
      container.innerHTML = `<div class="panel"><h3>التقارير مقفولة</h3><p class="setting-desc">ليس لديك صلاحية عرض التقارير المالية.</p></div>`;
      return;
    }

    const allInvoices = getAllHistoricalInvoices();
    const selDay = state.reportSelectedDate || new Date().toISOString().slice(0, 10);

    let filteredInvoices = [];
    if (state.reportFilterMode === "range" && state.reportRangeStart && state.reportRangeEnd) {
      const startTs = parseRangeBoundary(state.reportRangeStart, false);
      const endTs = parseRangeBoundary(state.reportRangeEnd, true);
      filteredInvoices = allInvoices.filter((inv) => {
        const t = Number(inv.closedAt || 0);
        if (Number.isNaN(startTs) || Number.isNaN(endTs)) return true;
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
          <input id="reportDayInput" type="date" class="input" value="${escapeHtml(selDay)}" />
        </div>
      ` : `
        <div class="panel">
          <div class="grid-2">
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">من تاريخ ووقت:</label>
              <input id="reportStartDt" type="datetime-local" class="input" value="${escapeHtml(state.reportRangeStart || "")}" />
            </div>
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">إلى تاريخ ووقت:</label>
              <input id="reportEndDt" type="datetime-local" class="input" value="${escapeHtml(state.reportRangeEnd || "")}" />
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
                    <span><strong>${escapeHtml(src.name)}</strong> (${src.count} حجز)</span>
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
                <div><strong>#${idx + 1} ${escapeHtml(p.name)}</strong> (${p.qty} قطعة)</div>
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
                  <strong>${escapeHtml(inv.unitName)} (${inv.mode === "multi" ? "👥👥" : "👥"})</strong>
                  <strong style="color:#4ade80;">${formatMoney(inv.total)} ج.م</strong>
                </div>
                <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px;">
                  ${escapeHtml(inv.id)} • ${formatTimeOnly(inv.closedAt)} • ${inv.paymentMethod === "instapay" ? "📱 إنستاباي" : "💵 كاش"}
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
                          <td>${escapeHtml(log.time)}</td>
                          <td>${escapeHtml(log.role)}</td>
                          <td><strong>${escapeHtml(log.action)}</strong></td>
                          <td>${escapeHtml(log.details)}</td>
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

  function renderSettingsView(container) {
    if (!isOwner() || !hasPerm("page_settings")) {
      container.innerHTML = `<div class="panel"><h3>الإعدادات مقفولة</h3><p class="setting-desc">الإعدادات متاحة للمالك فقط.</p></div>`;
      return;
    }

    const tabs = [
      { id: "profile", label: "المعلومات والحساب" },
      { id: "employees", label: "الموظفون" },
      { id: "permissions", label: "الصلاحيات" },
      { id: "billing", label: "الحساب والأسعار" },
      { id: "shifts_cfg", label: "الشيفتات" },
      { id: "qr_cfg", label: "الطلب بالكود" },
      { id: "invoice_cfg", label: "الفاتورة" },
      { id: "appearance", label: "المظهر والألوان" },
      { id: "venue_cfg", label: "صفحة المكان" }
    ];

    const subTab = state.activeSettingsTab || "profile";
    let bodyHtml = "";

    if (subTab === "profile") {
      const expDateStr = new Date(state.subscription.expiresAt).toLocaleDateString("ar-EG");
      const allowedBranches = getAvailableBranchesForCurrentMode();
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>المعلومات والحساب</span></div>
          <div class="grid-2" style="margin-bottom:10px;">
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">اسم المالك</label>
              <input id="profOwnerName" class="input" value="${escapeHtml(state.profile.ownerName || "")}" />
            </div>
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">اسم النشاط</label>
              <input id="profBizName" class="input" value="${escapeHtml(state.profile.businessName || "")}" />
            </div>
          </div>
          <div style="margin-bottom:10px;">
            <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">البريد الإلكتروني</label>
            <input id="profEmail" class="input" value="${escapeHtml(state.profile.email || "")}" />
          </div>
          <button type="button" class="btn btn-primary" id="saveProfileBtn">حفظ معلومات الحساب</button>
        </div>

        <div class="panel">
          <div class="panel-title"><span>إدارة الفروع وتفعيل النسخة</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل نظام اشتراك العميل (30 يوم أو نهاية الشهر)</div>
              <div class="setting-desc">يُطبَّق فقط عند التبديل إلى وضع «نسخة العميل» • الانتهاء الحالي: ${expDateStr}</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="subEnabledToggle" ${state.subscription.enabledForClient ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="grid-2" style="margin-top:10px;">
            <div>
              <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">دورة التجديد</label>
              <select id="subCycleSelect" class="select">
                <option value="30_days" ${state.subscription.billingCycle === "30_days" ? "selected" : ""}>كل 30 يوم</option>
                <option value="end_of_month" ${state.subscription.billingCycle === "end_of_month" ? "selected" : ""}>نهاية كل شهر</option>
              </select>
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn btn-success" style="width:100%;" onclick="window.renewClientSubscription()">تجديد الاشتراك الآن</button>
            </div>
          </div>

          <div style="margin-top:14px;">
            <label style="display:block;font-size:0.82rem;font-weight:800;margin-bottom:6px;">أسماء الفروع وتفعيلها لنسخة العميل:</label>
            ${state.branches
              .map(
                (br, idx) => `
                <div class="buffet-item-row" style="gap:8px;">
                  <input class="input branch-name-input" data-br-idx="${idx}" value="${escapeHtml(br.name)}" style="flex:1;" />
                  <label style="display:flex;align-items:center;gap:4px;font-size:0.78rem;white-space:nowrap;">
                    <input type="checkbox" class="branch-client-chk" data-br-idx="${idx}" ${br.unlockedForClient ? "checked" : ""} />
                    متاح للعميل
                  </label>
                </div>
              `
              )
              .join("")}
            <button type="button" class="btn btn-primary" style="margin-top:10px;" id="saveBranchesBtn">حفظ الفروع</button>
          </div>

          <div style="margin-top:14px;border-top:1px solid var(--border-subtle);padding-top:12px;">
            <label style="display:block;font-size:0.82rem;font-weight:800;margin-bottom:6px;">الفرع النشط حالياً:</label>
            <select id="activeBranchSelect" class="select">
              ${allowedBranches
                .map((b) => `<option value="${b.id}" ${b.id === state.activeBranchId ? "selected" : ""}>${escapeHtml(b.name)}</option>`)
                .join("")}
            </select>
          </div>
        </div>
      `;
    } else if (subTab === "employees") {
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>إدارة الموظفين والأرقام السرية (PIN)</span></div>
          ${state.employees
            .map(
              (emp) => `
              <div class="buffet-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <strong>${escapeHtml(emp.name)}</strong>
                  <div style="font-size:0.78rem;color:var(--text-muted);">الدور: ${emp.role === "owner" ? "مالك" : "كاشير"} • PIN: <strong>${escapeHtml(emp.pin)}</strong></div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="mini-btn" onclick="window.openEditEmployeeModal('${emp.id}')">✏️ تعديل</button>
                  ${emp.role !== "owner" ? `<button type="button" class="mini-btn" style="color:#fca5a5;" onclick="window.deleteEmployee('${emp.id}')">🗑️</button>` : ""}
                </div>
              </div>
            `
            )
            .join("")}
          <button type="button" class="btn btn-primary" style="width:100%;margin-top:8px;" id="btnAddEmployee">+ إضافة موظف كاشير جديد</button>
        </div>
      `;
    } else if (subTab === "permissions") {
      const cashiers = state.employees.filter((e) => e.role !== "owner");
      const targetEmp = cashiers[0] || null;
      const perms = (targetEmp && targetEmp.permissions) ? targetEmp.permissions : state.settings.permissions;

      const permItems = [
        ["page_home", "صفحة الرئيسية"],
        ["page_devices", "صفحة الأجهزة"],
        ["page_tables", "صفحة الترابيزات"],
        ["page_rooms", "صفحة الغرف"],
        ["page_cafe", "صفحة طاولات الكافيه"],
        ["page_buffet", "صفحة البوفيه والمخزون"],
        ["page_reports", "صفحة التقارير المالية"],
        ["page_shifts", "صفحة الشيفت"],
        ["page_audit", "صفحة سجل المراقبة"],
        ["can_start_session", "بدء جلسة جديدة"],
        ["can_end_session", "إنهاء الجلسات وتحصيل الفواتير"],
        ["can_add_buffet", "إضافة أصناف بوفيه للجلسة"],
        ["can_modify_buffet", "تعديل أو حذف بوفيه مضاف"],
        ["can_cancel_session", "إلغاء جلسة مفتوحة"],
        ["can_manage_devices", "إضافة/تعديل/حذف الأجهزة والترابيزات"],
        ["can_manage_stock", "إدارة المخزون والمنتجات"],
        ["can_manage_rooms", "إدارة الغرف"],
        ["can_close_shift", "إغلاق الشيفت"],
        ["can_view_financials", "عرض الأرقام المالية والتقارير"],
        ["can_transfer_session", "نقل الجلسة بين الأجهزة"],
        ["can_change_time", "تغيير وتمديد وقت الجلسة"],
        ["can_switch_mode", "تبديل النمط (سنجل / ملتي)"]
      ];

      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>صلاحيات الكاشير (${targetEmp ? escapeHtml(targetEmp.name) : "الكاشير"})</span></div>
          ${permItems
            .map(
              ([key, label]) => `
              <div class="setting-row">
                <div class="setting-title">${label}</div>
                <label class="switch">
                  <input type="checkbox" class="perm-toggle-chk" data-perm-key="${key}" ${perms[key] ? "checked" : ""} />
                  <span class="slider"></span>
                </label>
              </div>
            `
            )
            .join("")}
        </div>
      `;
    } else if (subTab === "billing") {
      const b = state.settings.billing;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>إعدادات الحساب والأسعار</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تقريب كسور الوقت لأقرب 5 جنيهات</div>
              <div class="setting-desc">مثال: 12.4 ج.م تصبح 15 ج.م (مبالغ الوقت فقط)</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRoundToFive" ${b.roundToFive ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">إيقاف العدّاد وتثبيت الفاتورة عند انتهاء الوقت المحدد</div>
              <div class="setting-desc">عند التفعيل: يتوقف الوقت والفاتورة عند انتهاء الدقائق المحددة وتظهر علامة ⏳ تنتظر التمديد أو الإغلاق</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgStopAtFixedEnd" ${b.allowOvertimeOnFixed ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">السماح بالخصم على الفاتورة</div>
              <div class="setting-desc">إظهار خانة الخصم داخل نافذة الفاتورة</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgAllowDiscount" ${b.allowDiscount ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل خيار «حاسب مقدماً»</div>
              <div class="setting-desc">إظهار خيار الدفع المسبق عند بدء الجلسة وداخل الفاتورة</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgPrepaid" ${b.prepaidEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل تسعير «بالجيم»</div>
              <div class="setting-desc">إضافة زر +1 جيم داخل الجلسات النشطة</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgGamePricing" ${b.gamePricingEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        </div>
      `;
    } else if (subTab === "shifts_cfg") {
      const sc = state.settings.shiftConfig;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>إعدادات الشيفتات</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">إجبار فتح شيفت قبل أي عملية</div>
              <div class="setting-desc">يمنع بدء الجلسات أو إضافة بوفيه أو إنهاء الفواتير بدون شيفت مفتوح، ويربط الشيفت باسم من فتحه</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRequireShift" ${sc.requireShiftEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">إخفاء إجمالي الشيفت عن الكاشير</div>
              <div class="setting-desc">يخفي أرقام الإيرادات عن الكاشير أثناء الشيفت</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgHideShiftTotal" ${sc.hideShiftTotalFromCashier ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">إخفاء فواتير الشيفت عن الكاشير</div>
              <div class="setting-desc">يخفي قائمة الفواتير المغلقة داخل شاشة الشيفت للكاشير</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgHideShiftInvoices" ${sc.hideShiftInvoicesFromCashier ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        </div>
      `;
    } else if (subTab === "qr_cfg") {
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>الطلب بالكود (QR)</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل الطلب بالكود (QR)</div>
              <div class="setting-desc">السماح باستقبال طلبات البوفيه عبر الكود ومراجعتها قبل إضافتها للفاتورة</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgQrEnabled" ${state.settings.qr.enabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        </div>
      `;
    } else if (subTab === "invoice_cfg") {
      const inv = state.settings.invoice;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>تخصيص الفاتورة</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل اسم المحل وعبارة الشكر في الفاتورة</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgInvCustom" ${inv.customEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div style="margin-top:10px;">
            <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">اسم المحل في الفاتورة</label>
            <input id="cfgInvShopName" class="input" value="${escapeHtml(inv.shopName || "")}" style="margin-bottom:10px;" />
            <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">رسالة أسفل الفاتورة</label>
            <input id="cfgInvFooter" class="input" value="${escapeHtml(inv.invoiceFooterNote || "")}" style="margin-bottom:10px;" />
            <button type="button" class="btn btn-primary" id="saveInvoiceCfgBtn">حفظ إعدادات الفاتورة</button>
          </div>
        </div>
      `;
    } else if (subTab === "appearance") {
      const app = state.appearance;
      const strengthVal = Number(app.wallpaperStrength ?? 50);
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>المظهر والألوان</span></div>
          <div class="theme-swatches-grid">
            ${THEME_PRESETS.map(
              (t) => `
              <button type="button" class="swatch-btn ${app.themeId === t.id ? "active" : ""}" onclick="window.applyThemePreset('${t.id}')">
                <span class="swatch-dot" style="background:${t.primary};"></span>
                <span>${t.name}</span>
              </button>
            `
            ).join("")}
          </div>

          <div style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <label style="font-size:0.82rem;font-weight:700;">لون مخصص:</label>
            <input type="color" id="customColorPicker" value="${app.primaryColor || "#7c3aed"}" style="width:54px;height:36px;border:none;background:transparent;cursor:pointer;" />
          </div>

          ${
            state.editionMode === "owner_system"
              ? `
                <div style="margin-top:14px;border-top:1px solid var(--border-subtle);padding-top:12px;">
                  <div class="setting-row">
                    <div>
                      <div class="setting-title">خلفية مخصصة للمالك فقط</div>
                      <div class="setting-desc">تظهر في وضع المالك فقط ولا تظهر في نسخة العميل</div>
                    </div>
                    <label class="switch">
                      <input type="checkbox" id="cfgOwnerWpEnabled" ${app.ownerOnlyWallpaperEnabled ? "checked" : ""} />
                      <span class="slider"></span>
                    </label>
                  </div>
                  <div style="margin-top:8px;">
                    <label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:4px;">رفع صورة خلفية من جهازك</label>
                    <input type="file" accept="image/*" id="ownerWallpaperFileInput" class="input" />
                  </div>
                  <div style="margin-top:10px;">
                    <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:4px;">
                      <span>قوة وضوح الخلفية</span>
                      <span id="wpStrengthLabel">${strengthVal}%</span>
                    </div>
                    <input type="range" id="ownerWallpaperStrength" min="10" max="100" value="${strengthVal}" style="width:100%;" />
                  </div>
                </div>
              `
              : ""
          }
        </div>
      `;
    } else if (subTab === "venue_cfg") {
      const v = state.settings.venue;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>صفحة المكان والتعريف</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">إظهار صفحة المكان</div>
              <div class="setting-desc">عرض بيانات المكان والمميزات والصور</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgVenueVis" ${v.visibilityEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
            <input id="cfgVenueName" class="input" placeholder="اسم المكان" value="${escapeHtml(v.venueName || "")}" />
            <input id="cfgVenueAddr" class="input" placeholder="العنوان" value="${escapeHtml(v.address || "")}" />
            <input id="cfgVenueUrl" class="input" placeholder="رابط الموقع أو المتجر" value="${escapeHtml(v.storeOrMapUrl || "")}" />
            <textarea id="cfgVenueNotes" class="textarea" placeholder="ملاحظات إضافية">${escapeHtml(v.extraNotes || "")}</textarea>
            <button type="button" class="btn btn-primary" id="saveVenueCfgBtn">حفظ بيانات المكان</button>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="settings-subtabs">
        ${tabs
          .map(
            (t) => `<button type="button" class="subtab-btn ${subTab === t.id ? "active" : ""}"
              onclick="window.setSettingsSubTab('${t.id}')">${t.label}</button>`
          )
          .join("")}
      </div>
      ${bodyHtml}
    `;

    bindSettingsEvents(subTab);
  }

  function bindSettingsEvents(subTab) {
    if (subTab === "profile") {
      document.getElementById("saveProfileBtn")?.addEventListener("click", () => {
        state.profile.ownerName = document.getElementById("profOwnerName").value.trim() || "المالك";
        state.profile.businessName = document.getElementById("profBizName").value.trim() || "C.Nopel";
        state.profile.email = document.getElementById("profEmail").value.trim();
        addAuditLog("تحديث بيانات الحساب", state.profile.businessName, true);
        saveState();
        renderAll();
        showToast("تم حفظ معلومات الحساب");
      });

      document.getElementById("subEnabledToggle")?.addEventListener("change", (e) => {
        state.subscription.enabledForClient = e.target.checked;
        saveState();
        renderAll();
      });

      document.getElementById("subCycleSelect")?.addEventListener("change", (e) => {
        state.subscription.billingCycle = e.target.value;
        state.subscription.expiresAt =
          e.target.value === "end_of_month"
            ? getEndOfCurrentMonthTimestamp(Date.now())
            : addThirtyDaysTimestamp(Date.now());
        saveState();
        renderAll();
        showToast("تم تحديث دورة الاشتراك");
      });

      document.getElementById("saveBranchesBtn")?.addEventListener("click", () => {
        document.querySelectorAll(".branch-name-input").forEach((inp) => {
          const idx = Number(inp.dataset.brIdx);
          if (state.branches[idx]) {
            state.branches[idx].name = inp.value.trim() || `الفرع ${idx + 1}`;
          }
        });
        document.querySelectorAll(".branch-client-chk").forEach((chk) => {
          const idx = Number(chk.dataset.brIdx);
          if (state.branches[idx]) {
            state.branches[idx].unlockedForClient = chk.checked;
          }
        });
        addAuditLog("تحديث الفروع", "تم حفظ أسماء وصلاحيات الفروع", true);
        saveState();
        renderAll();
        showToast("تم حفظ بيانات الفروع");
      });

      document.getElementById("activeBranchSelect")?.addEventListener("change", (e) => {
        const nextBranch = e.target.value;
        if (state.activeBranchId !== nextBranch) {
          state.activeBranchId = nextBranch;
          syncGeneration += 1;
          lastCloudHash = "";
        }
        saveLocalAuth();
        renderAll();
        pullFromFirebase(true);
        showToast("تم التبديل إلى الفرع المحدد");
      });
    } else if (subTab === "employees") {
      document.getElementById("btnAddEmployee")?.addEventListener("click", () => {
        openSubModal(`
          <div class="modal-header">
            <h3>إضافة موظف كاشير</h3>
            <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <input id="newEmpName" class="input" placeholder="اسم الموظف (مثال: أحمد كاشير)" />
            <input id="newEmpPin" class="input" placeholder="الرقم السري PIN (مثال: 2222)" value="2222" />
            <button type="button" class="btn btn-primary" id="saveNewEmpBtn">حفظ الموظف</button>
          </div>
        `);

        document.getElementById("saveNewEmpBtn").onclick = () => {
          const name = document.getElementById("newEmpName").value.trim();
          const pin = (document.getElementById("newEmpPin").value || "").trim() || "2222";
          if (!name) return;
          state.employees.push({
            id: "emp-" + Date.now(),
            name,
            role: "cashier",
            pin,
            permissions: { ...DEFAULT_PERMISSIONS }
          });
          addAuditLog("إضافة موظف", `${name} (PIN: ${pin})`, true);
          saveState();
          closeSubModal();
          renderAll();
          showToast("تم إضافة الموظف بنجاح");
        };
      });
    } else if (subTab === "permissions") {
      document.querySelectorAll(".perm-toggle-chk").forEach((chk) => {
        chk.onchange = () => {
          const key = chk.dataset.permKey;
          state.settings.permissions[key] = chk.checked;
          state.employees.forEach((emp) => {
            if (emp.role !== "owner") {
              if (!emp.permissions) emp.permissions = { ...DEFAULT_PERMISSIONS };
              emp.permissions[key] = chk.checked;
            }
          });
          addAuditLog("تعديل صلاحيات الكاشير", `${key}: ${chk.checked ? "مفعّل" : "مقفول"}`, true);
          saveState();
        };
      });
    } else if (subTab === "billing") {
      document.getElementById("cfgRoundToFive")?.addEventListener("change", (e) => {
        state.settings.billing.roundToFive = e.target.checked;
        saveState();
        renderAll();
      });
      document.getElementById("cfgStopAtFixedEnd")?.addEventListener("change", (e) => {
        state.settings.billing.allowOvertimeOnFixed = e.target.checked;
        saveState();
        renderAll();
      });
      document.getElementById("cfgAllowDiscount")?.addEventListener("change", (e) => {
        state.settings.billing.allowDiscount = e.target.checked;
        saveState();
        renderAll();
      });
      document.getElementById("cfgPrepaid")?.addEventListener("change", (e) => {
        state.settings.billing.prepaidEnabled = e.target.checked;
        saveState();
        renderAll();
      });
      document.getElementById("cfgGamePricing")?.addEventListener("change", (e) => {
        state.settings.billing.gamePricingEnabled = e.target.checked;
        saveState();
        renderAll();
      });
    } else if (subTab === "shifts_cfg") {
      document.getElementById("cfgRequireShift")?.addEventListener("change", (e) => {
        state.settings.shiftConfig.requireShiftEnabled = e.target.checked;
        saveState();
        renderAll();
      });
      document.getElementById("cfgHideShiftTotal")?.addEventListener("change", (e) => {
        state.settings.shiftConfig.hideShiftTotalFromCashier = e.target.checked;
        saveState();
        renderAll();
      });
      document.getElementById("cfgHideShiftInvoices")?.addEventListener("change", (e) => {
        state.settings.shiftConfig.hideShiftInvoicesFromCashier = e.target.checked;
        saveState();
        renderAll();
      });
    } else if (subTab === "qr_cfg") {
      document.getElementById("cfgQrEnabled")?.addEventListener("change", (e) => {
        state.settings.qr.enabled = e.target.checked;
        saveState();
        renderAll();
      });
    } else if (subTab === "invoice_cfg") {
      document.getElementById("cfgInvCustom")?.addEventListener("change", (e) => {
        state.settings.invoice.customEnabled = e.target.checked;
        saveState();
      });
      document.getElementById("saveInvoiceCfgBtn")?.addEventListener("click", () => {
        state.settings.invoice.customEnabled = Boolean(document.getElementById("cfgInvCustom")?.checked);
        state.settings.invoice.shopName = document.getElementById("cfgInvShopName").value.trim();
        state.settings.invoice.invoiceFooterNote = document.getElementById("cfgInvFooter").value.trim();
        saveState();
        showToast("تم حفظ إعدادات الفاتورة");
      });
    } else if (subTab === "appearance") {
      document.getElementById("customColorPicker")?.addEventListener("input", (e) => {
        const hex = e.target.value;
        const pal = derivePaletteFromHex(hex);
        state.appearance.themeId = "custom";
        state.appearance.primaryColor = hex;
        state.appearance.primaryHoverColor = hex;
        state.appearance.bgMain = pal.bgMain;
        state.appearance.bgSurface = pal.bgSurface;
        state.appearance.bgCard = pal.bgCard;
        state.appearance.bgInput = pal.bgInput;
        applyThemeAndWallpaper();
        saveState();
      });

      document.getElementById("cfgOwnerWpEnabled")?.addEventListener("change", (e) => {
        state.appearance.ownerOnlyWallpaperEnabled = e.target.checked;
        applyThemeAndWallpaper();
        saveState();
      });

      document.getElementById("ownerWallpaperFileInput")?.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          state.appearance.ownerOnlyWallpaperDataUrl = String(reader.result || "");
          state.appearance.ownerOnlyWallpaperEnabled = true;
          applyThemeAndWallpaper();
          saveState();
          renderAll();
          showToast("تم تعيين خلفية المالك بنجاح");
        };
        reader.readAsDataURL(file);
      });

      document.getElementById("ownerWallpaperStrength")?.addEventListener("input", (e) => {
        const val = Number(e.target.value || 50);
        state.appearance.wallpaperStrength = val;
        const lbl = document.getElementById("wpStrengthLabel");
        if (lbl) lbl.textContent = `${val}%`;
        applyThemeAndWallpaper();
        saveState();
      });
    } else if (subTab === "venue_cfg") {
      document.getElementById("cfgVenueVis")?.addEventListener("change", (e) => {
        state.settings.venue.visibilityEnabled = e.target.checked;
        saveState();
      });
      document.getElementById("saveVenueCfgBtn")?.addEventListener("click", () => {
        state.settings.venue.visibilityEnabled = Boolean(document.getElementById("cfgVenueVis")?.checked);
        state.settings.venue.venueName = document.getElementById("cfgVenueName").value.trim();
        state.settings.venue.address = document.getElementById("cfgVenueAddr").value.trim();
        state.settings.venue.storeOrMapUrl = document.getElementById("cfgVenueUrl").value.trim();
        state.settings.venue.extraNotes = document.getElementById("cfgVenueNotes").value.trim();
        saveState();
        showToast("تم حفظ بيانات المكان");
      });
    }
  }

  function openEditEmployeeModal(empId) {
    const emp = state.employees.find((e) => e.id === empId);
    if (!emp) return;
    openSubModal(`
      <div class="modal-header">
        <h3>تعديل الموظف — ${escapeHtml(emp.name)}</h3>
        <button type="button" class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <input id="editEmpNameInput" class="input" value="${escapeHtml(emp.name)}" />
        <input id="editEmpPinInput" class="input" value="${escapeHtml(emp.pin)}" placeholder="الرقم السري PIN" />
        <button type="button" class="btn btn-primary" id="saveEditEmpBtn">حفظ</button>
      </div>
    `);
    document.getElementById("saveEditEmpBtn").onclick = () => {
      emp.name = document.getElementById("editEmpNameInput").value.trim() || emp.name;
      emp.pin = (document.getElementById("editEmpPinInput").value || "").trim() || emp.pin;
      addAuditLog("تعديل بيانات موظف", `${emp.name} (PIN: ${emp.pin})`, true);
      saveState();
      closeSubModal();
      renderAll();
      showToast("تم تحديث بيانات الموظف");
    };
  }

  function deleteEmployee(empId) {
    const idx = state.employees.findIndex((e) => e.id === empId);
    if (idx === -1 || state.employees[idx].role === "owner") return;
    const removed = state.employees[idx];
    state.employees.splice(idx, 1);
    addAuditLog("حذف موظف", removed.name, true);
    saveState();
    renderAll();
    showToast("تم حذف الموظف");
  }

  function applyThemePreset(themeId) {
    const preset = THEME_PRESETS.find((t) => t.id === themeId);
    if (!preset) return;
    state.appearance.themeId = preset.id;
    state.appearance.primaryColor = preset.primary;
    state.appearance.primaryHoverColor = preset.hover;
    state.appearance.bgMain = preset.bgMain;
    state.appearance.bgSurface = preset.bgSurface;
    state.appearance.bgCard = preset.bgCard;
    state.appearance.bgInput = preset.bgInput;
    applyThemeAndWallpaper();
    saveState();
    renderAll();
    showToast(`تم تطبيق ثيم ${preset.name}`);
  }

  function renewClientSubscription() {
    const now = Date.now();
    state.subscription.expiresAt =
      state.subscription.billingCycle === "end_of_month"
        ? getEndOfCurrentMonthTimestamp(now)
        : addThirtyDaysTimestamp(now);
    addAuditLog("تجديد اشتراك العميل", `حتى ${new Date(state.subscription.expiresAt).toLocaleDateString("ar-EG")}`, true);
    saveState();
    renderAll();
    showToast("تم تجديد الاشتراك بنجاح");
  }

  function toggleEditionMode() {
    if (!isOwner()) {
      showToast("تبديل النسخة متاح للمالك فقط");
      return;
    }
    state.editionMode = state.editionMode === "owner_system" ? "client_license" : "owner_system";
    if (state.editionMode === "client_license") {
      const allowed = getAvailableBranchesForCurrentMode();
      if (!allowed.some((b) => b.id === state.activeBranchId)) {
        state.activeBranchId = allowed[0].id;
      }
    }
    addAuditLog("تبديل وضع النسخة", state.editionMode === "owner_system" ? "نظام المالك" : "نسخة العميل", true);
    applyThemeAndWallpaper();
    saveState();
    closeDrawer();
    renderAll();
    showToast(state.editionMode === "owner_system" ? "تم التفعيل: نظام المالك" : "تم التفعيل: نسخة العميل");
  }

  function renderDrawer() {
    const emp = getCurrentEmployee();
    const activeBranch = state.branches.find((b) => b.id === state.activeBranchId) || state.branches[0];
    const pendingQrCount = state.qrOrders.filter((o) => o.status === "pending").length;

    const badgeEl = document.getElementById("drawerRoleBadge");
    if (badgeEl) {
      badgeEl.textContent = isOwner()
        ? `👑 ${emp.name} (${activeBranch ? activeBranch.name : ""})`
        : `👤 ${emp.name} (${activeBranch ? activeBranch.name : ""})`;
    }

    const modeBtn = document.getElementById("drawerEditionModeBtn");
    if (modeBtn) {
      if (!isOwner()) {
        modeBtn.classList.add("hidden");
      } else {
        modeBtn.classList.remove("hidden");
        modeBtn.textContent =
          state.editionMode === "owner_system"
            ? "🔄 التبديل إلى: نسخة العميل"
            : "👑 العودة إلى: نظام المالك";
      }
    }

    const navItems = [
      { id: "home", label: "🏠 الرئيسية", perm: "page_home" },
      { id: "manage_devices", label: "🎮 الأجهزة", perm: "page_devices" },
      { id: "manage_tables", label: "🏓 الترابيزات", perm: "page_tables" },
      { id: "manage_rooms", label: "🚪 الغرف", perm: "page_rooms" },
      { id: "manage_cafe", label: "☕ طاولات الكافيه", perm: "page_cafe" },
      { id: "buffet", label: "🛒 البوفيه والمخزون", perm: "page_buffet" },
      { id: "reports", label: "📊 التقارير المالية", perm: "page_reports" },
      { id: "shifts", label: "🕒 الشيفت", perm: "page_shifts" },
      { id: "audit", label: "🛡️ سجل المراقبة", perm: "page_audit" },
      { id: "settings", label: "⚙️ الإعدادات", perm: "page_settings", ownerOnly: true }
    ];

    const navContainer = document.getElementById("drawerNavList");
    if (navContainer) {
      navContainer.innerHTML = navItems
        .map((item) => {
          if (item.ownerOnly && !isOwner()) return "";
          const allowed = item.ownerOnly ? isOwner() : hasPerm(item.perm);
          const active = state.activeMainTab === item.id;
          return `
            <button type="button" class="drawer-item ${active ? "active" : ""} ${allowed ? "" : "locked"}"
              onclick="window.navigateMainTab('${item.id}')">
              <span>${item.label}</span>
              <span>${allowed ? (active ? "●" : "") : "??"}</span>
            </button>
          `;
        })
        .join("");
    }

    const qrBtn = document.getElementById("drawerQrBtn");
    if (qrBtn) {
      qrBtn.classList.toggle("hidden", !state.settings.qr.enabled);
      qrBtn.textContent = `📱 طلبات QR (${pendingQrCount})`;
    }
  }

  function renderHeaderAndFooter() {
    const activeBranch = state.branches.find((b) => b.id === state.activeBranchId) || state.branches[0];
    const branchBtn = document.getElementById("headerBranchBtn");
    if (branchBtn) {
      branchBtn.textContent = activeBranch ? activeBranch.name : "الفرع";
    }

    const pendingQrCount = state.qrOrders.filter((o) => o.status === "pending").length;
    const qrBadge = document.getElementById("headerQrBadge");
    if (qrBadge) {
      if (state.settings.qr.enabled && pendingQrCount > 0) {
        qrBadge.textContent = `QR (${pendingQrCount})`;
        qrBadge.classList.remove("hidden");
      } else {
        qrBadge.classList.add("hidden");
      }
    }

    const activeShift = state.activeShift;
    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftEnabled);
    const shiftPill = document.getElementById("footerShiftPill");
    if (shiftPill) {
      if (activeShift) {
        shiftPill.textContent = `🕒 الشيفت: مفتوح (${activeShift.openedByName || ""})`;
        shiftPill.style.color = "#4ade80";
      } else if (reqShift) {
        shiftPill.textContent = "⛔ يجب فتح شيفت أولاً";
        shiftPill.style.color = "#f87171";
      } else {
        shiftPill.textContent = "🕒 الشيفت: مقفول";
        shiftPill.style.color = "#94a3b8";
      }
    }

    const lastInv = getLastClosedInvoice();
    const lastInvBtn = document.getElementById("footerLastInvoiceBtn");
    if (lastInvBtn) {
      lastInvBtn.disabled = false;
      lastInvBtn.style.opacity = lastInv ? "1" : "0.75";
      lastInvBtn.title = lastInv
        ? `آخر فاتورة: ${lastInv.unitName || ""} (${formatMoney(lastInv.total || 0)} ج.م)`
        : "عرض آخر فاتورة مغلقة";
    }

    const navMap = {
      home: "navHomeBtn",
      manage_devices: "navDevicesBtn",
      buffet: "navBuffetBtn",
      shifts: "navShiftsBtn"
    };
    Object.entries(navMap).forEach(([tabKey, btnId]) => {
      const btn = document.getElementById(btnId);
      if (btn) btn.classList.toggle("active", state.activeMainTab === tabKey);
    });
  }

  function renderAll() {
    applyThemeAndWallpaper();
    renderHeaderAndFooter();
    renderDrawer();
    updateNetworkIndicator();

    const mainContainer = document.getElementById("mainViewContainer");
    if (!mainContainer) return;

    const tab = state.activeMainTab || "home";
    if (tab === "home") renderHomeView(mainContainer);
    else if (["manage_devices", "manage_tables", "manage_rooms", "manage_cafe"].includes(tab)) {
      renderManageUnitsView(mainContainer, tab);
    } else if (tab === "buffet") renderBuffetView(mainContainer);
    else if (tab === "reports") renderReportsView(mainContainer);
    else if (tab === "shifts") renderShiftsView(mainContainer);
    else if (tab === "audit") renderAuditView(mainContainer);
    else if (tab === "settings") renderSettingsView(mainContainer);
    else renderHomeView(mainContainer);
  }

  function navigateMainTab(tabName) {
    closeDrawer();
    if (tabName === "settings" && !isOwner()) {
      showToast("الإعدادات متاحة للمالك فقط");
      return;
    }
    const permMap = {
      home: "page_home",
      manage_devices: "page_devices",
      manage_tables: "page_tables",
      manage_rooms: "page_rooms",
      manage_cafe: "page_cafe",
      buffet: "page_buffet",
      reports: "page_reports",
      shifts: "page_shifts",
      audit: "page_audit",
      settings: "page_settings"
    };
    const reqPerm = permMap[tabName];
    if (reqPerm && !hasPerm(reqPerm)) {
      showToast("هذه الصفحة مقفولة على الكاشير من قِبل المالك");
      return;
    }
    state.activeMainTab = tabName;
    saveState();
    renderAll();
  }

  function setUnitFilter(cat) {
    state.activeUnitFilter = cat;
    renderAll();
  }

  function setBuffetViewFilter(cat) {
    state.buffetCategoryFilter = cat;
    renderAll();
  }

  function setSettingsSubTab(subTab) {
    state.activeSettingsTab = subTab;
    renderAll();
  }

  function setReportMode(mode) {
    state.reportFilterMode = mode;
    renderAll();
  }

  function setShiftDateFilter(dateIso) {
    state.shiftHistoryDateFilter = dateIso;
    renderAll();
  }

  function openSubModal(htmlContent) {
    const sub = document.getElementById("subModal");
    const box = document.getElementById("subModalBox");
    if (!sub || !box) return;
    box.innerHTML = htmlContent;
    sub.classList.remove("hidden");
  }

  function closeSubModal() {
    const sub = document.getElementById("subModal");
    if (sub) sub.classList.add("hidden");
  }

  function tickLiveClocks() {
    if (document.hidden) return;
    const now = Date.now();
    if (isClientSubscriptionExpired(now) && state.activeMainTab === "home") {
      renderAll();
      return;
    }

    const activeUnits = state.units.filter((u) => Boolean(u.session));
    if (activeUnits.length === 0 && !state.activeSessionUnitId) return;

    let needFullRerender = false;

    activeUnits.forEach((u) => {
      const bd = computeSessionBreakdown(u, now);
      const sKey = u.session.sessionKey || `${u.id}_${u.session.startedAt}`;

      if (bd.isFixed && bd.remainingFixedSec !== null) {
        if (bd.remainingFixedSec <= 10 && bd.remainingFixedSec > 0 && !warnedTenSecSessions.has(sKey)) {
          warnedTenSecSessions.add(sKey);
          playTenSecLoudAlert(10);
          showToast(`⚠️ تنبيه: تبقى 10 ثوانٍ على انتهاء وقت ${u.name}!`);
        }

        if (bd.remainingFixedSec <= 0 && !expiredNotifiedSessions.has(sKey)) {
          expiredNotifiedSessions.add(sKey);
          if (!warnedTenSecSessions.has(sKey)) {
            warnedTenSecSessions.add(sKey);
            playTenSecLoudAlert(10);
          }
          if (state.settings.billing.allowOvertimeOnFixed) {
            showToast(`⏳ انتهى الوقت المحدد لـ ${u.name} — تم تثبيت العدّاد والفاتورة`);
            needFullRerender = true;
          } else {
            showToast(`⏳ انتهى الوقت المحدد لـ ${u.name}`);
          }
        }
      }
    });

    if (needFullRerender) {
      renderAll();
      if (state.activeSessionUnitId) {
        const activeU = state.units.find((x) => x.id === state.activeSessionUnitId);
        if (activeU && activeU.session) openSessionModal(activeU.id);
      }
      return;
    }

    document.querySelectorAll(".live-card-clock").forEach((el) => {
      const uid = el.dataset.unitId;
      const u = state.units.find((x) => x.id === uid);
      if (u && u.session) {
        const bd = computeSessionBreakdown(u, now);
        el.textContent = formatClock(bd.displayElapsedSec);
      }
    });

    document.querySelectorAll(".live-card-hourglass").forEach((el) => {
      const uid = el.dataset.unitId;
      const u = state.units.find((x) => x.id === uid);
      if (u && u.session) {
        const bd = computeSessionBreakdown(u, now);
        if (bd.isFixed) el.textContent = `⏳ ${bd.remainingMinutesCeil} د`;
      }
    });

    if (state.activeSessionUnitId) {
      const u = state.units.find((x) => x.id === state.activeSessionUnitId);
      if (u && u.session) {
        const bd = computeSessionBreakdown(u, now);
        const modalClock = document.getElementById("liveModalClock");
        if (modalClock) modalClock.textContent = formatClock(bd.displayElapsedSec);
        const modalTotal = document.getElementById("liveModalTotalBadge");
        if (modalTotal) modalTotal.textContent = `${formatMoney(bd.total)} ج.م`;
        const modalRem = document.getElementById("liveModalRemainingBadge");
        if (modalRem) modalRem.textContent = `${formatMoney(bd.remainingDue)} ج.م`;
        const modalHg = document.getElementById("modalHourglassBadge");
        if (modalHg && bd.isFixed) modalHg.textContent = `⏳ ${bd.remainingMinutesCeil} د`;
      }
    }
  }

  function wireStaticEvents() {
    document.getElementById("openDrawerBtn")?.addEventListener("click", openDrawer);
    document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
    document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);
    document.getElementById("drawerEditionModeBtn")?.addEventListener("click", toggleEditionMode);
    document.getElementById("drawerLogoutBtn")?.addEventListener("click", logoutSystem);
    document.getElementById("drawerQrBtn")?.addEventListener("click", () => {
      closeDrawer();
      openQrModal(null);
    });

    document.getElementById("headerBranchBtn")?.addEventListener("click", () => openLoginModal(false, true));
    document.getElementById("headerQrBadge")?.addEventListener("click", () => openQrModal(null));

    document.getElementById("navHomeBtn")?.addEventListener("click", () => navigateMainTab("home"));
    document.getElementById("navDevicesBtn")?.addEventListener("click", () => navigateMainTab("manage_devices"));
    document.getElementById("navBuffetBtn")?.addEventListener("click", () => navigateMainTab("buffet"));
    document.getElementById("navShiftsBtn")?.addEventListener("click", () => navigateMainTab("shifts"));

    document.getElementById("footerLastInvoiceBtn")?.addEventListener("click", () => {
      const lastInv = getLastClosedInvoice();
      if (!lastInv) {
        showToast("لا توجد فاتورة مغلقة لعرضها بعد");
        return;
      }
      openLastClosedInvoiceModal(lastInv);
    });

    document.getElementById("sessionModal")?.addEventListener("click", (e) => {
      if (e.target.id === "sessionModal") closeSessionModal();
    });
    document.getElementById("startSessionModal")?.addEventListener("click", (e) => {
      if (e.target.id === "startSessionModal") closeStartSessionModal();
    });
    document.getElementById("addBuffetModal")?.addEventListener("click", (e) => {
      if (e.target.id === "addBuffetModal") closeAddBuffetModal();
    });
    document.getElementById("currentInvoiceModal")?.addEventListener("click", (e) => {
      if (e.target.id === "currentInvoiceModal") closeCurrentInvoiceModal();
    });
    document.getElementById("qrModal")?.addEventListener("click", (e) => {
      if (e.target.id === "qrModal") closeQrModal();
    });
    document.getElementById("subModal")?.addEventListener("click", (e) => {
      if (e.target.id === "subModal") closeSubModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const subM = document.getElementById("subModal");
      if (subM && !subM.classList.contains("hidden")) {
        closeSubModal();
        return;
      }
      const lastInvM = document.getElementById("lastClosedInvoiceModal");
      if (lastInvM && !lastInvM.classList.contains("hidden")) {
        closeLastClosedInvoiceModal();
        return;
      }
      const curInvM = document.getElementById("currentInvoiceModal");
      if (curInvM && !curInvM.classList.contains("hidden")) {
        closeCurrentInvoiceModal();
        return;
      }
      const buffM = document.getElementById("addBuffetModal");
      if (buffM && !buffM.classList.contains("hidden")) {
        closeAddBuffetModal();
        return;
      }
      const qrM = document.getElementById("qrModal");
      if (qrM && !qrM.classList.contains("hidden")) {
        closeQrModal();
        return;
      }
      const startM = document.getElementById("startSessionModal");
      if (startM && !startM.classList.contains("hidden")) {
        closeStartSessionModal();
        return;
      }
      const sessM = document.getElementById("sessionModal");
      if (sessM && !sessM.classList.contains("hidden")) {
        closeSessionModal();
        return;
      }
      const logM = document.getElementById("loginModal");
      if (logM && !logM.classList.contains("hidden") && state.isLoggedIn) {
        closeLoginModal();
      }
    });
  }

  Object.assign(window, {
    openStartSessionModal,
    closeStartSessionModal,
    setStartDraftField,
    confirmStartSessionFromModal,
    startSession,
    switchSessionMode,
    addGameToSession,
    openExtendTimeDialog,
    openTransferDialog,
    openChangeTimeDialog,
    addBuffetItemToSession,
    changeSessionBuffetQty,
    removeSessionBuffetItem,
    confirmPaymentAndClose,
    cancelSession,
    openSessionModal,
    closeSessionModal,
    setPaymentMethod,
    openCurrentInvoiceModal,
    closeCurrentInvoiceModal,
    openLastClosedInvoiceModal,
    closeLastClosedInvoiceModal,
    openAddBuffetModal,
    closeAddBuffetModal,
    setBuffetFilter,
    pickBuffetProduct,
    openQrModal,
    closeQrModal,
    approveQrOrder,
    rejectQrOrder,
    openLoginModal,
    closeLoginModal,
    logoutSystem,
    navigateMainTab,
    setUnitFilter,
    setBuffetViewFilter,
    setSettingsSubTab,
    setReportMode,
    setShiftDateFilter,
    openSubModal,
    closeSubModal,
    openUnitEditorModal,
    toggleUnitMaintenance,
    deleteUnitItem,
    deleteBuffetCatalogItem,
    openStockAdjustModal,
    openNewShift,
    closeCurrentShift,
    openEditEmployeeModal,
    deleteEmployee,
    applyThemePreset,
    renewClientSubscription,
    toggleEditionMode
  });

  wireStaticEvents();
  renderAll();
  setInterval(tickLiveClocks, 1000);

  if (!state.isLoggedIn) {
    openLoginModal(true, false);
  }
})();
