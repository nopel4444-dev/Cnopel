(() => {
  const DB_ROOT = "https://firebaseio.com";
  const STORAGE_KEY = "CNOPEL_SYSTEM_STATE_V3";
  const LOCAL_AUTH_KEY = "CNOPEL_LOCAL_AUTH_V3";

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
    activeMainTab: "home",
    activeUnitFilter: "الكل",
    activeSettingsTab: "permissions",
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

    security: {
      ownerPin: "1234",
      cashierPin: "0000"
    },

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
      permissions: {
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
        can_pause_session: true,
        can_switch_mode: true,
        can_add_game: true,
        can_discount: false
      },
      billing: {
        roundToFive: false,
        allowOvertimeOnFixed: false,
        allowDiscount: true,
        prepaidEnabled: true,
        gamePricingEnabled: true
      },
      shiftConfig: {
        requireShiftForCashier: false
      },
      qr: { enabled: true },
      invoice: {
        customEnabled: false,
        shopName: "Ozil PS 2",
        invoiceFooterNote: "شكراً لزيارتكم — نتمنى لكم وقتاً ممتعاً"
      },
      venue: {
        visibilityEnabled: false,
        venueName: "Ozil PS 2",
        address: "",
        storeOrMapUrl: ""
      }
    },

    units: [
      { id: "ps-1", name: "جهاز 1", category: "بلايستيشن", singleRate: 10, multiRate: 20, gameRate: 15, maintenance: false, session: null },
      { id: "ps-2", name: "جهاز 2", category: "بلايستيشن", singleRate: 10, multiRate: 20, gameRate: 15, maintenance: false, session: null },
      { id: "ps-3", name: "جهاز 3", category: "بلايستيشن", singleRate: 12, multiRate: 24, gameRate: 15, maintenance: false, session: null },
      { id: "pp-1", name: "بينج بونج", category: "بينج بونج", singleRate: 0, multiRate: 0, gameRate: 25, maintenance: false, session: null },
      { id: "pp-2", name: "اندومي ومشاريب بدون اجهزة", category: "بينج بونج", singleRate: 0, multiRate: 0, gameRate: 0, maintenance: false, session: null },
      { id: "pp-3", name: "كارت النت", category: "بينج بونج", singleRate: 0, multiRate: 0, gameRate: 10, maintenance: false, session: null },
      { id: "bl-1", name: "بلياردو 1", category: "بلياردو", singleRate: 30, multiRate: 30, gameRate: 20, maintenance: false, session: null },
      { id: "rm-1", name: "غرفة VIP 1", category: "غرف", singleRate: 40, multiRate: 60, gameRate: 30, maintenance: false, session: null },
      { id: "cf-1", name: "طاولة كافيه 1", category: "كافيه", singleRate: 0, multiRate: 0, gameRate: 0, maintenance: false, session: null }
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
    activeShift: {
      id: "SHF-INIT",
      openedAt: Date.now(),
      openedByRole: "owner",
      openedByName: "المالك",
      closedInvoices: [],
      cancelledSessions: []
    },
    closedShiftsHistory: [],
    auditLogs: []
  };

  let state = loadState();
  let lastCloudHash = "";
  let isPushingCloud = false;

  function mergeLoadedState(parsed) {
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      security: { ...structuredClone(DEFAULT_STATE.security), ...(parsed.security || {}) },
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
        venue: { ...structuredClone(DEFAULT_STATE.settings.venue), ...((parsed.settings && parsed.settings.venue) || {}) }
      }
    };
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
        activeBranchId: state.activeBranchId
      }));
    } catch {}
  }

  function getSharedCloudPayload() {
    return {
      updatedAt: Date.now(),
      editionMode: state.editionMode,
      security: state.security,
      branches: state.branches,
      subscription: state.subscription,
      appearance: state.appearance,
      settings: state.settings,
      units: state.units,
      buffetCatalog: state.buffetCatalog,
      qrOrders: state.qrOrders,
      activeShift: state.activeShift,
      closedShiftsHistory: state.closedShiftsHistory,
      auditLogs: state.auditLogs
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
    } else if (status === "syncing") {
      dot.style.background = "#38bdf8";
      dot.style.boxShadow = "0 0 8px #38bdf8";
      txt.textContent = "مزامنة";
      txt.style.color = "#38bdf8";
    } else {
      dot.style.background = "#22c55e";
      dot.style.boxShadow = "0 0 8px #22c55e";
      txt.textContent = "متصل";
      txt.style.color = "#4ade80";
    }
  }

  async function pushToFirebase() {
    if (!navigator.onLine) {
      updateNetworkIndicator("offline");
      return;
    }
    isPushingCloud = true;
    updateNetworkIndicator("syncing");
    try {
      const branchKey = state.activeBranchId || "br-1";
      const payload = getSharedCloudPayload();
      lastCloudHash = JSON.stringify({
        units: payload.units,
        buffetCatalog: payload.buffetCatalog,
        qrOrders: payload.qrOrders,
        activeShift: payload.activeShift,
        closedShiftsHistory: payload.closedShiftsHistory,
        settings: payload.settings,
        appearance: payload.appearance
      });
      await fetch(`${DB_ROOT}/cnopel_v3_${branchKey}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      updateNetworkIndicator("online");
    } catch {
      updateNetworkIndicator("offline");
    } finally {
      isPushingCloud = false;
    }
  }

  async function pullFromFirebase(forceRender = false) {
    if (!navigator.onLine || isPushingCloud) return;
    try {
      const branchKey = state.activeBranchId || "br-1";
      const res = await fetch(`${DB_ROOT}/cnopel_v3_${branchKey}.json`);
      if (!res.ok) return;
      const cloud = await res.json();
      updateNetworkIndicator("online");
      if (!cloud || !cloud.units) {
        await pushToFirebase();
        return;
      }
      const incomingHash = JSON.stringify({
        units: cloud.units,
        buffetCatalog: cloud.buffetCatalog,
        qrOrders: cloud.qrOrders,
        activeShift: cloud.activeShift,
        closedShiftsHistory: cloud.closedShiftsHistory,
        settings: cloud.settings,
        appearance: cloud.appearance
      });
      if (incomingHash !== lastCloudHash || forceRender) {
        lastCloudHash = incomingHash;
        const keepLoggedIn = state.isLoggedIn;
        const keepRole = state.currentRole;
        const keepTab = state.activeMainTab;
        const keepFilter = state.activeUnitFilter;
        const keepSettingsTab = state.activeSettingsTab;
        const keepModalUnit = state.activeSessionUnitId;
        const keepPay = state.selectedPaymentMethod;
        const keepBranch = state.activeBranchId;

        state = mergeLoadedState({
          ...cloud,
          isLoggedIn: keepLoggedIn,
          currentRole: keepRole,
          activeMainTab: keepTab,
          activeUnitFilter: keepFilter,
          activeSettingsTab: keepSettingsTab,
          activeSessionUnitId: keepModalUnit,
          selectedPaymentMethod: keepPay,
          activeBranchId: keepBranch
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        renderAll();
        if (state.activeSessionUnitId) {
          const u = state.units.find((x) => x.id === state.activeSessionUnitId);
          if (u && u.session) openSessionModal(u.id);
          else closeSessionModal();
        }
      }
    } catch {
      updateNetworkIndicator("offline");
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saveLocalAuth();
    pushToFirebase();
  }

  setInterval(() => pullFromFirebase(false), 2500);
  setTimeout(() => pullFromFirebase(true), 250);

  function isOwner() {
    return state.currentRole === "owner";
  }

  function hasPerm(permKey) {
    if (isOwner()) return true;
    return Boolean(state.settings.permissions[permKey]);
  }

  function canOperateActiveShift() {
    if (isOwner()) return true;
    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftForCashier);
    if (!reqShift) return true;
    if (!state.activeShift) {
      showToast("يجب فتح شيفت أولاً قبل تنفيذ أي عملية!");
      state.activeMainTab = "shifts";
      renderAll();
      return false;
    }
    if (state.activeShift.openedByRole && state.activeShift.openedByRole !== state.currentRole) {
      showToast(`هذا الشيفت مفتوح باسم (${state.activeShift.openedByName}) ولا يمكن لغيره التحكم فيه`);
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

  function addAuditLog(action, details) {
    state.auditLogs.unshift({
      id: "log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      time: new Date().toLocaleTimeString("ar-EG"),
      dateIso: new Date().toISOString().slice(0, 10),
      role: state.currentRole === "owner" ? "المالك" : "الكاشير",
      action,
      details
    });
    if (state.auditLogs.length > 250) state.auditLogs.length = 250;
    saveState();
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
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
    if (amount <= 0) return 0;
    if (!state.settings.billing.roundToFive) return Number(amount.toFixed(2));
    return Math.ceil(amount / 5) * 5;
  }

  function getRateForMode(unit, mode) {
    return mode === "multi" ? Number(unit.multiRate || 0) : Number(unit.singleRate || 0);
  }

  function calculateEstimatedTimeCost(unit, mode, minutes) {
    if (mode === "game" && state.settings.billing.gamePricingEnabled) {
      return Number(unit.gameRate || 0);
    }
    const rate = getRateForMode(unit, mode);
    if (rate <= 0 || minutes <= 0) return 0;
    return roundTimeAmount((minutes / 60) * rate);
  }

  function computeSessionBreakdown(unit, nowTs = Date.now()) {
    const s = unit.session;
    if (!s) {
      return {
        elapsedSec: 0, billableSec: 0, isFixed: false, fixedSec: 0, isExpired: false,
        timeCost: 0, gameCount: 0, gameCost: 0, buffetCost: 0, discount: 0,
        prepaidAmount: 0, subtotal: 0, total: 0, remainingDue: 0
      };
    }

    const pausedAccum = s.pausedAccumSec || 0;
    const currentPauseSec = s.paused && s.pausedAt ? Math.max(0, (nowTs - s.pausedAt) / 1000) : 0;
    const rawElapsedSec = Math.max(0, (nowTs - s.startedAt) / 1000 - pausedAccum - currentPauseSec);

    const isFixed = s.timeType === "fixed" && Number(s.fixedMinutes || 0) > 0;
    const fixedSec = isFixed ? Number(s.fixedMinutes) * 60 : 0;
    const isExpired = isFixed && rawElapsedSec >= fixedSec;

    let billableTotalSec = rawElapsedSec;
    if (isFixed && !state.settings.billing.allowOvertimeOnFixed) {
      billableTotalSec = Math.min(rawElapsedSec, fixedSec);
    }

    let rawTimeCost = 0;
    const segments = s.segments || [];
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const segStart = seg.at;
      const segEnd = i + 1 < segments.length ? segments[i + 1].at : nowTs;
      const segPause = seg.pausedSec || 0;
      const durSec = Math.max(0, (segEnd - segStart) / 1000 - segPause);
      const ratePerHour = getRateForMode(unit, seg.mode);
      if (ratePerHour > 0) rawTimeCost += (durSec / 3600) * ratePerHour;
    }

    if (isFixed && !state.settings.billing.allowOvertimeOnFixed && fixedSec > 0) {
      const ratio = Math.min(1, billableTotalSec / Math.max(1, rawElapsedSec));
      rawTimeCost = rawTimeCost * ratio;
    }

    const timeCost = roundTimeAmount(rawTimeCost);
    const gameCount = Number(s.gameCount || 0);
    const gameCost = state.settings.billing.gamePricingEnabled
      ? gameCount * Number(s.gameRateSnapshot ?? unit.gameRate ?? 0)
      : 0;

    const buffetCost = (s.buffetItems || []).reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = state.settings.billing.allowDiscount ? Number(s.discount || 0) : 0;
    const prepaidAmount = s.isPrepaid ? Number(s.prepaidAmount || 0) : 0;

    const subtotal = timeCost + gameCost + buffetCost;
    const total = Math.max(0, subtotal - discount);
    const remainingDue = Math.max(0, total - prepaidAmount);

    return {
      elapsedSec: rawElapsedSec, billableSec: billableTotalSec, isFixed, fixedSec, isExpired,
      timeCost, gameCount, gameCost, buffetCost, discount, prepaidAmount,
      subtotal, total, remainingDue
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
      : (d.mode === "game" ? Number(unit.gameRate || 0) : 0);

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
            <strong>${unit.name}</strong> (${unit.category})
          </div>
        </div>
        <button class="icon-btn" onclick="window.closeStartSessionModal()">✕</button>
      </div>

      <label style="display:block;font-weight:800;margin-bottom:6px;font-size:0.86rem;">اختر النمط:</label>
      <div class="start-choice-grid" style="${showGameOpt ? "grid-template-columns:repeat(3,1fr);" : ""}">
        <button type="button" class="start-choice-card ${d.mode === "single" ? "active" : ""}"
          onclick="window.setStartDraftField('mode', 'single')">
          <div style="font-size:1.3rem;">👤</div>
          <div style="font-weight:800;margin-top:3px;">سنجل</div>
          <div style="font-size:0.76rem;color:#60a5fa;margin-top:2px;">${unit.singleRate} ج.م/س</div>
        </button>

        <button type="button" class="start-choice-card ${d.mode === "multi" ? "active" : ""}"
          onclick="window.setStartDraftField('mode', 'multi')">
          <div style="font-size:1.3rem;">👥</div>
          <div style="font-weight:800;margin-top:3px;">ملتي</div>
          <div style="font-size:0.76rem;color:#60a5fa;margin-top:2px;">${unit.multiRate} ج.م/س</div>
        </button>

        ${showGameOpt ? `
          <button type="button" class="start-choice-card ${d.mode === "game" ? "active" : ""}"
            onclick="window.setStartDraftField('mode', 'game')">
            <div style="font-size:1.3rem;">🎯</div>
            <div style="font-weight:800;margin-top:3px;">جيم</div>
            <div style="font-size:0.76rem;color:#fbbf24;margin-top:2px;">${unit.gameRate} ج.م/جيم</div>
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
          <input id="startCustomMinsInput" type="number" min="1" step="5" class="input"
            value="${d.fixedMinutes}" placeholder="أو اكتب عدد الدقائق هنا..." />
          <div class="est-cost-pill" id="startEstCostLabel">
            التكلفة المحسوبة: <strong>${estCost} ج.م</strong> (${d.fixedMinutes} دقيقة)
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
        const val = Math.max(1, Number(e.target.value || 1));
        pendingStartDraft.fixedMinutes = val;
        const newEst = calculateEstimatedTimeCost(unit, pendingStartDraft.mode, val);
        const lbl = document.getElementById("startEstCostLabel");
        if (lbl) lbl.innerHTML = `التكلفة المحسوبة: <strong>${newEst} ج.م</strong> (${val} دقيقة)`;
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
    const d = pendingStartDraft;
    const unit = state.units.find((u) => u.id === d.unitId);
    if (!unit) return;

    const estPrepaid = d.isPrepaid
      ? (d.timeType === "fixed"
          ? calculateEstimatedTimeCost(unit, d.mode, d.fixedMinutes)
          : (d.mode === "game" ? Number(unit.gameRate || 0) : Number(getRateForMode(unit, d.mode) || 0)))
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
    const initialMode = options.mode || "single";
    const timeType = options.timeType || "open";
    const fixedMinutes = Number(options.fixedMinutes || 0);
    const initialGames = Number(options.initialGames || 0);

    unit.session = {
      startedAt: now,
      mode: initialMode,
      timeType,
      fixedMinutes,
      paused: false,
      pausedAt: null,
      pausedAccumSec: 0,
      gameCount: initialGames,
      gameRateSnapshot: Number(unit.gameRate || 0),
      buffetItems: [],
      discount: 0,
      isPrepaid: Boolean(options.isPrepaid),
      prepaidAmount: Number(options.prepaidAmount || 0),
      prepaidPayMethod: options.prepaidPayMethod || "cash",
      segments: [{ mode: initialMode, at: now, pausedSec: 0 }]
    };

    addAuditLog("بدء جلسة", `${unit.name} (${initialMode === "multi" ? "ملتي" : "سنجل"})${unit.session.isPrepaid ? " — مدفوع مقدماً" : ""}`);
    saveState();
    renderAll();
    openSessionModal(unit.id);
  }
  function switchSessionMode(unitId, newMode) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_switch_mode")) {
      showToast("غير مسموح للكاشير بتغيير النمط بين سنجل وملتي");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session || unit.session.mode === newMode) return;

    const now = Date.now();
    unit.session.mode = newMode;
    unit.session.segments.push({ mode: newMode, at: now, pausedSec: 0 });
    addAuditLog("تبديل نمط اللعب", `${unit.name} إلى ${newMode === "multi" ? "ملتي" : "سنجل"}`);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
  }

  function togglePauseSession(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_pause_session")) {
      showToast("غير مسموح للكاشير بالإيقاف المؤقت");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    const s = unit.session;
    const now = Date.now();

    if (!s.paused) {
      s.paused = true;
      s.pausedAt = now;
      addAuditLog("إيقاف مؤقت", unit.name);
    } else {
      const pauseDur = s.pausedAt ? Math.max(0, (now - s.pausedAt) / 1000) : 0;
      s.pausedAccumSec = (s.pausedAccumSec || 0) + pauseDur;
      if (s.segments && s.segments.length > 0) {
        const lastSeg = s.segments[s.segments.length - 1];
        lastSeg.pausedSec = (lastSeg.pausedSec || 0) + pauseDur;
      }
      s.paused = false;
      s.pausedAt = null;
      addAuditLog("استئناف الجلسة", unit.name);
    }

    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
  }

  function addGameToSession(unitId, delta = 1) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_add_game")) {
      showToast("غير مسموح للكاشير بتعديل الجيم");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    unit.session.gameCount = Math.max(0, Number(unit.session.gameCount || 0) + delta);
    addAuditLog("تعديل عدد الألعاب", `${unit.name} — العدد الحالي: ${unit.session.gameCount}`);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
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
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <p style="margin-bottom:10px;font-size:0.88rem;">
        نقل الجلسة من <strong>${sourceUnit.name}</strong> (المدة: ${formatClock(bd.elapsedSec)} — الإجمالي: <strong>${bd.total} ج.م</strong>).
      </p>
      <label style="display:block;font-weight:700;margin-bottom:6px;">اختر الجهاز / الترابيزة الجديدة:</label>
      <select id="transferTargetSelect" class="select" style="margin-bottom:14px;">
        ${freeUnits.map((u) => `<option value="${u.id}">${u.name} (${u.category})</option>`).join("")}
      </select>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="window.closeSubModal()">إلغاء</button>
        <button class="btn btn-primary" id="confirmTransferBtn">تأكيد نقل الجلسة</button>
      </div>
    `);

    document.getElementById("confirmTransferBtn").onclick = () => {
      const targetId = document.getElementById("transferTargetSelect").value;
      const targetUnit = state.units.find((u) => u.id === targetId);
      if (!targetUnit || targetUnit.session) return;

      targetUnit.session = sourceUnit.session;
      sourceUnit.session = null;
      addAuditLog("نقل حجز", `من ${sourceUnit.name} إلى ${targetUnit.name}`);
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
      { label: "ربع (15د)", mins: 15 },
      { label: "تلت (20د)", mins: 20 },
      { label: "نص (30د)", mins: 30 },
      { label: "ساعة (60د)", mins: 60 },
      { label: "ساعة ونص (90د)", mins: 90 },
      { label: "ساعتين (120د)", mins: 120 }
    ];

    openSubModal(`
      <div class="modal-header">
        <h3>تغيير الوقت — ${unit.name}</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:6px;">نوع الوقت</label>
      <select id="changeTimeType" class="select" style="margin-bottom:10px;">
        <option value="open" ${s.timeType === "open" ? "selected" : ""}>⏱️ وقت مفتوح</option>
        <option value="fixed" ${s.timeType === "fixed" ? "selected" : ""}>⏳ وقت محدد (بالدقائق)</option>
      </select>
      <div id="fixedMinutesBox" class="${s.timeType === "fixed" ? "" : "hidden"}" style="margin-bottom:12px;">
        <div class="duration-presets-grid">
          ${presets.map(p => `<button type="button" class="dur-preset-btn" onclick="document.getElementById('changeFixedMinutes').value=${p.mins}">${p.label}</button>`).join("")}
        </div>
        <label style="display:block;font-weight:700;margin-bottom:6px;">المدة المحددة (دقيقة)</label>
        <input id="changeFixedMinutes" type="number" min="1" step="5" class="input" value="${s.fixedMinutes || 60}" />
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="window.closeSubModal()">إلغاء</button>
        <button class="btn btn-primary" id="saveTimeChangeBtn">حفظ الوقت</button>
      </div>
    `);

    const sel = document.getElementById("changeTimeType");
    sel.onchange = () => {
      document.getElementById("fixedMinutesBox").classList.toggle("hidden", sel.value !== "fixed");
    };

    document.getElementById("saveTimeChangeBtn").onclick = () => {
      s.timeType = sel.value;
      s.fixedMinutes = sel.value === "fixed" ? Math.max(1, Number(document.getElementById("changeFixedMinutes").value || 60)) : 0;
      addAuditLog("تغيير وقت الجلسة", `${unit.name} (${s.timeType === "fixed" ? s.fixedMinutes + " دقيقة" : "مفتوح"})`);
      saveState();
      closeSubModal();
      renderAll();
      openSessionModal(unit.id);
    };
  }

  function addBuffetItemToSession(unitId, catalogId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_add_buffet")) {
      showToast("غير مسموح للكاشير بإضافة بوفيه");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    const prod = state.buffetCatalog.find((p) => p.id === catalogId);
    if (!unit || !unit.session || !prod) return;

    if (Number(prod.stock) <= 0) {
      showToast(`الصنف "${prod.name}" نفذ ولا يمكن طلبه`);
      return;
    }

    prod.stock = Math.max(0, Number(prod.stock) - 1);
    const existing = unit.session.buffetItems.find((i) => i.id === prod.id);
    if (existing) {
      existing.qty += 1;
    } else {
      unit.session.buffetItems.push({
        id: prod.id,
        name: prod.name,
        price: Number(prod.price),
        qty: 1
      });
    }

    addAuditLog("إضافة بوفيه", `${prod.name} إلى ${unit.name}`);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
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

    addAuditLog("تعديل كمية بوفيه", `${item.name} في ${unit.name} (${delta > 0 ? "+1" : "-1"})`);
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

    addAuditLog("حذف صنف بوفيه", `${item.name} من ${unit.name}`);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
  }

  function confirmPaymentAndClose(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_end_session")) {
      showToast("غير مسموح للكاشير بإنهاء الجلسات");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;

    const bd = computeSessionBreakdown(unit);
    const closedAt = Date.now();
    const inv = {
      id: "INV-" + closedAt.toString().slice(-6),
      unitId: unit.id,
      unitName: unit.name,
      category: unit.category,
      mode: unit.session.mode,
      startedAt: unit.session.startedAt,
      closedAt,
      dateIso: new Date(closedAt).toISOString().slice(0, 10),
      timeCost: bd.timeCost,
      gameCount: bd.gameCount,
      gameCost: bd.gameCost,
      buffetCost: bd.buffetCost,
      buffetItems: structuredClone(unit.session.buffetItems || []),
      discount: bd.discount,
      prepaidAmount: bd.prepaidAmount,
      total: bd.total,
      remainingDue: bd.remainingDue,
      paymentMethod: state.selectedPaymentMethod
    };

    if (!state.activeShift) {
      state.activeShift = {
        id: "SHF-" + closedAt.toString().slice(-5),
        openedAt: closedAt,
        openedByRole: state.currentRole,
        openedByName: isOwner() ? "المالك" : "الكاشير",
        closedInvoices: [],
        cancelledSessions: []
      };
    }

    state.activeShift.closedInvoices.unshift(inv);
    addAuditLog(
      "تأكيد الدفع وإغلاق",
      `${unit.name} — الإجمالي ${inv.total} ج.م (${inv.paymentMethod === "instapay" ? "إنستاباي" : "كاش"})`
    );
    unit.session = null;
    state.activeSessionUnitId = null;
    saveState();
    closeSessionModal();
    renderAll();
    showToast(`تم تحصيل ${inv.remainingDue} ج.م وإغلاق ${unit.name}`);
  }

  function cancelSession(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_cancel_session")) {
      showToast("غير مسموح للكاشير بإلغاء الجلسة");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;

    (unit.session.buffetItems || []).forEach((item) => {
      const prod = state.buffetCatalog.find((p) => p.id === item.id);
      if (prod) prod.stock = Number(prod.stock) + Number(item.qty || 0);
    });

    const bd = computeSessionBreakdown(unit);
    if (state.activeShift) {
      state.activeShift.cancelledSessions.unshift({
        id: "CNL-" + Date.now().toString().slice(-6),
        unitName: unit.name,
        cancelledAt: Date.now(),
        estimatedAmount: bd.total
      });
    }

    addAuditLog("إلغاء جلسة", `${unit.name} (قيمة مقدرة ${bd.total} ج.م)`);
    unit.session = null;
    state.activeSessionUnitId = null;
    saveState();
    closeSessionModal();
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
              const lineTotal = item.price * item.qty;
              return `
                <div class="buffet-item-row">
                  <div>
                    <strong>${item.name}</strong>
                    <div style="font-size:0.78rem;color:var(--text-muted);">${item.qty} × ${item.price} ج.م = ${lineTotal} ج.م</div>
                  </div>
                  <div style="display:flex;gap:5px;">
                    <button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', 1)">+</button>
                    ${
                      item.qty > 1
                        ? `<button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', -1)">-</button>`
                        : ""
                    }
                    <button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.removeSessionBuffetItem('${unit.id}', '${item.id}')">✕</button>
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
              عدد الألعاب: <strong>${bd.gameCount}</strong> — الإجمالي: <strong>${bd.gameCost} ج.م</strong>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-primary ${hasPerm("can_add_game") ? "" : "btn-disabled"}" onclick="window.addGameToSession('${unit.id}', 1)">+1 جيم</button>
            ${
              bd.gameCount > 0
                ? `<button class="btn ${hasPerm("can_add_game") ? "" : "btn-disabled"}" onclick="window.addGameToSession('${unit.id}', -1)">-1</button>`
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
          <input id="sessionDiscountInput" type="number" min="0" class="input" style="width:100px;text-align:center;" value="${bd.discount}" />
        </div>
      `
      : "";

    const prepaidToggleHtml = state.settings.billing.prepaidEnabled
      ? `
        <div class="setting-row" style="margin-bottom:10px;">
          <div>
            <div class="setting-title">💵 حاسب مقدماً</div>
            <div class="setting-desc">${s.isPrepaid ? `مدفوع مقدماً: ${bd.prepaidAmount} ج.م` : "فعّله إذا دفع العميل الحساب مقدماً"}</div>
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
            ${s.paused ? `<span style="color:#fde68a;">• متوقف مؤقتاً</span>` : ""}
            ${bd.isFixed ? `<span class="hourglass-badge">⏳ محدد (${s.fixedMinutes} د)</span>` : ""}
            ${s.isPrepaid ? `<span class="prepaid-badge">✅ مدفوع مقدماً</span>` : ""}
          </div>
        </div>
        <div style="text-align:left;">
          <div id="liveModalClock" style="font-size:1.25rem;font-weight:800;font-variant-numeric:tabular-nums;">${formatClock(bd.elapsedSec)}</div>
          <span class="unit-cat-pill">${s.mode === "multi" ? "ملتي" : "سنجل"}</span>
          <button class="icon-btn" style="margin-right:6px;" onclick="window.closeSessionModal()">✕</button>
        </div>
      </div>

      <div class="mode-switch-bar">
        <button class="mode-btn ${s.mode === "single" ? "active" : ""} ${hasPerm("can_switch_mode") ? "" : "btn-disabled"}"
          onclick="window.switchSessionMode('${unit.id}', 'single')">سنجل</button>
        <button class="mode-btn ${s.mode === "multi" ? "active" : ""} ${hasPerm("can_switch_mode") ? "" : "btn-disabled"}"
          onclick="window.switchSessionMode('${unit.id}', 'multi')">ملتي</button>
      </div>

      <div class="action-strip-3">
        <button class="btn ${hasPerm("can_transfer_session") ? "" : "btn-disabled"}" onclick="window.openTransferDialog('${unit.id}')">نقل الحجز</button>
        <button class="btn ${hasPerm("can_change_time") ? "" : "btn-disabled"}" onclick="window.openChangeTimeDialog('${unit.id}')">تغيير الوقت</button>
        <button class="btn btn-warn ${hasPerm("can_pause_session") ? "" : "btn-disabled"}" onclick="window.togglePauseSession('${unit.id}')">
          ${s.paused ? "استئناف" : "إيقاف مؤقت"}
        </button>
      </div>

      ${gameBoxHtml}

      <div class="buffet-box">
        <div style="font-weight:800;margin-bottom:6px;">البوفيه</div>
        <div id="sessionBuffetList">${buffetRowsHtml}</div>
        <button class="btn btn-primary ${hasPerm("can_add_buffet") ? "" : "btn-disabled"}"
          style="width:100%;margin-top:9px;" onclick="window.openAddBuffetModal('${unit.id}')">
          + أضف بوفيه
        </button>
      </div>

      ${discountBoxHtml}
      ${prepaidToggleHtml}

      <div class="invoice-summary-box">
        <div class="summary-line" style="cursor:pointer;" onclick="window.openCurrentInvoiceModal('${unit.id}')">
          <strong>عرض الفاتورة الحالية</strong>
          <strong style="color:#c4b5fd;" id="liveModalTotalBadge">${bd.total} ج.م</strong>
        </div>
        ${s.isPrepaid ? `
          <div class="summary-line" style="color:#86efac;font-size:0.86rem;">
            <span>مدفوع مقدماً:</span>
            <strong>- ${bd.prepaidAmount} ج.م</strong>
          </div>
          <div class="summary-line" style="font-weight:800;">
            <span>المتبقي للتحصيل الآن:</span>
            <strong>${bd.remainingDue} ج.م</strong>
          </div>
        ` : ""}
        <div class="pay-method-grid" style="margin-top:9px;margin-bottom:0;">
          <button class="pay-btn ${state.selectedPaymentMethod === "cash" ? "active" : ""}"
            onclick="window.setPaymentMethod('${unit.id}', 'cash')">كاش</button>
          <button class="pay-btn ${state.selectedPaymentMethod === "instapay" ? "active" : ""}"
            onclick="window.setPaymentMethod('${unit.id}', 'instapay')">إنستاباي</button>
        </div>
      </div>

      <div class="footer-actions-row">
        <button class="btn btn-success" onclick="window.confirmPaymentAndClose('${unit.id}')">تأكيد الدفع وإغلاق</button>
        <button class="btn btn-danger ${hasPerm("can_cancel_session") ? "" : "btn-disabled"}"
          onclick="window.cancelSession('${unit.id}')">إلغاء</button>
      </div>
    `;

    const discInp = document.getElementById("sessionDiscountInput");
    if (discInp) {
      discInp.onchange = (e) => {
        s.discount = Math.max(0, Number(e.target.value || 0));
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
          s.prepaidAmount = bd.timeCost + bd.gameCost;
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
                  <strong>${item.price * item.qty} ج.م</strong>
                  <button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', 1);window.openCurrentInvoiceModal('${unit.id}')">+</button>
                  <button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', -1);window.openCurrentInvoiceModal('${unit.id}')">-</button>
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
        <button class="icon-btn" onclick="window.closeCurrentInvoiceModal()">✕</button>
      </div>

      <div class="invoice-summary-box">
        <div style="font-weight:800;color:#c4b5fd;margin-bottom:6px;">تفاصيل اللعب</div>
        <div class="summary-line">
          <span>${unit.name} — ${s.mode === "multi" ? "ملتي" : "سنجل"} (${formatMinutesHuman(bd.billableSec)})</span>
          <strong>${bd.timeCost} ج.م</strong>
        </div>
        ${
          bd.gameCount > 0
            ? `<div class="summary-line"><span>ألعاب (${bd.gameCount} جيم)</span><strong>${bd.gameCost} ج.م</strong></div>`
            : ""
        }
      </div>

      <div class="invoice-summary-box">
        <div style="font-weight:800;color:#c4b5fd;margin-bottom:6px;">البوفيه</div>
        ${buffetDetailHtml}
      </div>

      <div class="invoice-summary-box">
        <div class="summary-line"><span>اللعب</span><strong>${bd.timeCost + bd.gameCost} ج.م</strong></div>
        <div class="summary-line"><span>البوفيه</span><strong>${bd.buffetCost} ج.م</strong></div>
        ${bd.discount > 0 ? `<div class="summary-line" style="color:#fca5a5;"><span>الخصم</span><strong>- ${bd.discount} ج.م</strong></div>` : ""}
        ${s.isPrepaid ? `<div class="summary-line" style="color:#86efac;"><span>مدفوع مقدماً</span><strong>- ${bd.prepaidAmount} ج.م</strong></div>` : ""}
        <div class="summary-line total"><span>المطلوب تحصيله</span><span>${bd.remainingDue} ج.م</span></div>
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

      <button class="btn btn-primary" style="width:100%;" onclick="window.closeCurrentInvoiceModal()">إغلاق</button>
    `;

    document.getElementById("currentInvoiceModal").classList.remove("hidden");
  }

  function closeCurrentInvoiceModal() {
    document.getElementById("currentInvoiceModal").classList.add("hidden");
  }

  function openAddBuffetModal(unitId) {
    if (!canOperateActiveShift()) return;
    if (!hasPerm("can_add_buffet")) {
      showToast("غير مسموح للكاشير بإضافة بوفيه");
      return;
    }

    const cats = ["الكل", "مشروبات", "وجبات", "أخرى"];
    const counts = {
      الكل: state.buffetCatalog.length,
      مشروبات: state.buffetCatalog.filter((i) => i.category === "مشروبات").length,
      وجبات: state.buffetCatalog.filter((i) => i.category === "وجبات").length,
      أخرى: state.buffetCatalog.filter((i) => i.category === "أخرى").length
    };

    const filtered = state.buffetCatalog.filter((item) => {
      const matchCat = state.buffetCategoryFilter === "الكل" || item.category === state.buffetCategoryFilter;
      const q = (state.buffetSearchQuery || "").trim().toLowerCase();
      const matchQ = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    const box = document.getElementById("addBuffetBox");
    box.innerHTML = `
      <div class="modal-header">
        <h3>أضف بوفيه</h3>
        <button class="icon-btn" onclick="window.closeAddBuffetModal()">✕</button>
      </div>

      <div class="filter-row">
        ${cats
          .map((c) => {
            const label = c === "الكل" ? "الكل" : `${c} (${counts[c] || 0})`;
            return `<button class="filter-chip ${state.buffetCategoryFilter === c ? "active" : ""}" onclick="window.setBuffetFilter('${unitId}', '${c}')">${label}</button>`;
          })
          .join("")}
      </div>

      <input id="buffetSearchInput" class="input" placeholder="ابحث عن منتج..." value="${state.buffetSearchQuery || ""}" />

      <div class="catalog-grid">
        ${filtered
          .map((item) => {
            const isOut = Number(item.stock) <= 0;
            return `
              <div class="catalog-card ${isOut ? "sold-out" : ""}" ${isOut ? "" : `onclick="window.pickBuffetProduct('${unitId}', '${item.id}')"`}>
                <div style="font-weight:800;">${item.name}</div>
                <div style="color:#c4b5fd;font-weight:700;margin-top:4px;">${item.price} ج.م</div>
                ${
                  isOut
                    ? `<span class="sold-out-badge">نفذ</span>`
                    : `<div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">متاح: ${item.stock}</div>`
                }
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    const searchInput = document.getElementById("buffetSearchInput");
    searchInput.oninput = (e) => {
      state.buffetSearchQuery = e.target.value;
      openAddBuffetModal(unitId);
    };

    document.getElementById("addBuffetModal").classList.remove("hidden");
  }

  function closeAddBuffetModal() {
    document.getElementById("addBuffetModal").classList.add("hidden");
  }

  function setBuffetFilter(unitId, cat) {
    state.buffetCategoryFilter = cat;
    openAddBuffetModal(unitId);
  }

  function pickBuffetProduct(unitId, prodId) {
    addBuffetItemToSession(unitId, prodId);
    openAddBuffetModal(unitId);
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
          <button class="icon-btn" onclick="window.closeQrModal()">✕</button>
        </div>

        <label style="display:block;font-weight:700;margin-bottom:6px;">اختر صنفاً ليطلبه العميل:</label>
        <select id="qrProdSelect" class="select" style="margin-bottom:10px;">
          ${availableProducts.map((p) => `<option value="${p.id}">${p.name} — ${p.price} ج.م (متاح ${p.stock})</option>`).join("")}
        </select>

        <label style="display:block;font-weight:700;margin-bottom:6px;">الكمية</label>
        <input id="qrQtyInput" type="number" min="1" max="20" class="input" value="1" style="margin-bottom:12px;" />

        <button class="btn btn-primary" style="width:100%;" id="submitCustomerQrBtn">إرسال طلب العميل عبر QR</button>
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
          price: Number(prod.price),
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
          <button class="icon-btn" onclick="window.closeQrModal()">✕</button>
        </div>
        ${
          pending.length === 0
            ? `<p style="color:var(--text-muted);">لا توجد طلبات QR معلقة حالياً</p>`
            : pending
                .map(
                  (o) => `
                  <div class="buffet-item-row">
                    <div>
                      <strong>${o.unitName}</strong>: ${o.prodName} × ${o.qty} (${o.price * o.qty} ج.م)
                    </div>
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-success" onclick="window.approveQrOrder('${o.id}')">موافقة</button>
                      <button class="btn btn-danger" onclick="window.rejectQrOrder('${o.id}')">رفض</button>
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

    for (let i = 0; i < order.qty; i++) {
      addBuffetItemToSession(order.unitId, order.prodId);
    }

    order.status = "approved";
    addAuditLog("موافقة طلب QR", `${order.unitName} — ${order.prodName} × ${order.qty}`);
    saveState();
    renderAll();
    openQrModal();
  }

  function rejectQrOrder(orderId) {
    const order = state.qrOrders.find((o) => o.id === orderId);
    if (!order) return;
    order.status = "rejected";
    addAuditLog("رفض طلب QR", `${order.unitName} — ${order.prodName}`);
    saveState();
    renderAll();
    openQrModal();
  }

  function openLoginModal(forceLock = false, branchSwitchOnly = false) {
    const allowedBranches = getAvailableBranchesForCurrentMode();
    if (!allowedBranches.some((b) => b.id === state.activeBranchId)) {
      state.activeBranchId = allowedBranches[0].id;
    }

    const box = document.getElementById("loginModalBox");
    box.innerHTML = `
      <div class="modal-header">
        <div>
          <strong style="font-size:1.1rem;">C.Nopel</strong>
          <div style="font-size:0.8rem;color:var(--text-muted);">
            ${branchSwitchOnly ? "تبديل الفرع النشط" : "تسجيل الدخول واختيار الفرع"}
          </div>
        </div>
        ${forceLock ? "" : `<button class="icon-btn" onclick="window.closeLoginModal()">✕</button>`}
      </div>

      <label style="display:block;font-weight:700;margin-bottom:6px;">الفرع</label>
      <select id="loginBranchSelect" class="select" style="margin-bottom:10px;">
        ${allowedBranches
          .map((b) => `<option value="${b.id}" ${b.id === state.activeBranchId ? "selected" : ""}>${b.name}</option>`)
          .join("")}
      </select>

      ${branchSwitchOnly ? "" : `
        <label style="display:block;font-weight:700;margin-bottom:6px;">المستخدم</label>
        <select id="loginUserSelect" class="select" style="margin-bottom:10px;">
          <option value="owner" ${isOwner() ? "selected" : ""}>المالك</option>
          <option value="cashier" ${!isOwner() ? "selected" : ""}>الكاشير</option>
        </select>

        <label style="display:block;font-weight:700;margin-bottom:6px;">الرقم السري (PIN)</label>
        <input id="loginPinInput" type="password" class="input" placeholder="••••" style="margin-bottom:14px;" />
      `}

      <button class="btn btn-primary" style="width:100%;" id="submitLoginBtn">
        ${branchSwitchOnly ? "فتح الفرع" : "دخول"}
      </button>
    `;

    document.getElementById("submitLoginBtn").onclick = () => {
      const selectedBranch = document.getElementById("loginBranchSelect").value;
      if (!branchSwitchOnly) {
        const selectedRole = document.getElementById("loginUserSelect").value;
        const enteredPin = (document.getElementById("loginPinInput").value || "").trim();
        const expectedPin = selectedRole === "owner"
          ? String(state.security.ownerPin || "1234")
          : String(state.security.cashierPin || "0000");

        if (enteredPin !== expectedPin) {
          showToast("الرقم السري غير صحيح!");
          return;
        }
        state.currentRole = selectedRole;
        state.isLoggedIn = true;
      }

      state.activeBranchId = selectedBranch;
      if (!isOwner() && state.activeMainTab === "settings") {
        state.activeMainTab = "home";
      }
      saveLocalAuth();
      lastCloudHash = "";
      closeLoginModal();
      pullFromFirebase(true);
      renderAll();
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
              ? `<button class="btn btn-success" style="margin-top:12px;" onclick="window.renewClientSubscription()">تجديد الاشتراك الآن</button>`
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

    const cardsHtml = filteredUnits
      .map((u) => {
        const isBusy = Boolean(u.session);
        const bd = computeSessionBreakdown(u);
        let ratesText = "";
        if (Number(u.singleRate || 0) === 0 && Number(u.multiRate || 0) === 0) {
          ratesText = Number(u.gameRate || 0) > 0 ? `🎯 ${u.gameRate} ج.م/جيم` : `0 ج.م`;
        } else {
          ratesText = `👤 ${u.singleRate} ج.م &nbsp; 👥 ${u.multiRate} ج.م`;
        }

        return `
          <div class="unit-card ${isBusy ? "busy" : ""} ${bd.isExpired ? "expired-alert" : ""} ${u.maintenance ? "maintenance-card" : ""}">
            <div class="unit-top">
              <span class="unit-cat-pill">${u.category}</span>
              <div style="display:flex;align-items:center;gap:5px;">
                ${isBusy && bd.isFixed ? `<span class="hourglass-badge" title="وقت محدد">⏳ ${u.session.fixedMinutes}د</span>` : ""}
                <span class="status-dot-indicator ${isBusy ? "busy" : ""}"></span>
              </div>
            </div>

            <div class="unit-name">${u.name}</div>
            <div class="unit-rates-row">${ratesText}</div>

            ${isBusy && u.session.isPrepaid ? `<div><span class="prepaid-badge">✅ مدفوع مقدماً</span></div>` : ""}

            ${
              isBusy
                ? `
                  <div class="unit-live-box">
                    <div style="display:flex;justify-content:space-between;font-weight:800;">
                      <span>${u.session.mode === "multi" ? "ملتي" : "سنجل"}</span>
                      <span class="live-card-clock" data-unit-id="${u.id}">${formatClock(bd.elapsedSec)}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin-top:3px;color:#c4b5fd;">
                      <span>${u.session.isPrepaid ? "المتبقي" : "الإجمالي"}</span>
                      <strong class="live-card-total" data-unit-id="${u.id}">${u.session.isPrepaid ? bd.remainingDue : bd.total} ج.م</strong>
                    </div>
                  </div>
                `
                : ""
            }

            <div class="unit-actions">
              ${
                u.maintenance
                  ? `<button class="btn btn-warn btn-disabled" style="flex:1;">🔧 صيانة</button>`
                  : isBusy
                    ? `<button class="start-gradient-btn" onclick="window.openSessionModal('${u.id}')">الفاتورة ◀</button>`
                    : `<button class="start-gradient-btn ${hasPerm("can_start_session") ? "" : "btn-disabled"}" onclick="window.openStartSessionModal('${u.id}')">ابدأ الحجز ▶</button>`
              }
              ${
                state.settings.qr.enabled && !u.maintenance
                  ? `<button class="qr-mini-btn" onclick="window.openQrModal('${u.id}')">QR</button>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="filter-row">
        ${categories
          .map((cat) => {
            const count =
              cat === "الكل"
                ? state.units.length
                : state.units.filter((u) => u.category === cat).length;
            return `<button class="filter-chip ${state.activeUnitFilter === cat ? "active" : ""}"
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
        ${canEdit ? `<button class="btn btn-primary" onclick="window.openUnitEditorModal(null, '${cfg.defaultCat}')">${cfg.addLabel}</button>` : ""}
      </div>

      <div class="units-grid">
        ${list.map((u) => {
          const isBusy = Boolean(u.session);
          return `
            <div class="manage-unit-card">
              <div class="unit-top">
                <span class="unit-cat-pill">${u.category}</span>
                <span style="font-size:0.75rem;font-weight:800;color:${u.maintenance ? "#fbbf24" : (isBusy ? "#4ade80" : "#94a3b8")};">
                  ${u.maintenance ? "🔧 صيانة" : (isBusy ? "🟢 مشغول" : "متاح")}
                </span>
              </div>
              <div class="unit-name">${u.name}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);">
                سنجل: <strong style="color:#60a5fa;">${u.singleRate} ج.م/س</strong> •
                ملتي: <strong style="color:#60a5fa;">${u.multiRate} ج.م/س</strong>
              </div>
              <div style="font-size:0.76rem;color:#fbbf24;">
                سعر الجيم: <strong>${u.gameRate || 0} ج.م</strong>
              </div>
              ${canEdit ? `
                <div class="manage-actions-bar">
                  <button class="mini-btn" onclick="window.openUnitEditorModal('${u.id}', '${u.category}')">✏️ تعديل</button>
                  <button class="mini-btn" onclick="window.toggleUnitMaintenance('${u.id}')" title="صيانة">🔧</button>
                  <button class="mini-btn" style="color:#fca5a5;" onclick="window.deleteUnitItem('${u.id}')" title="مسح">🗑️</button>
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

    openSubModal(`
      <div class="modal-header">
        <h3>${existing ? `تعديل — ${existing.name}` : "إضافة عنصر جديد"}</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">الاسم</label>
          <input id="editUnitName" class="input" placeholder="مثال: جهاز 4 أو غرفة VIP 2" value="${existing ? existing.name : ""}" />
        </div>
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">القسم</label>
          <select id="editUnitCat" class="select">
            ${allCats.map(c => `<option value="${c}" ${(existing ? existing.category : defaultCategory) === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
        </div>
        <div class="grid-2">
          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.82rem;">سعر الساعة سنجل (0 مسموح)</label>
            <input id="editUnitSingle" type="number" min="0" class="input" value="${existing ? existing.singleRate : 10}" />
          </div>
          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.82rem;">سعر الساعة ملتي (0 مسموح)</label>
            <input id="editUnitMulti" type="number" min="0" class="input" value="${existing ? existing.multiRate : 20}" />
          </div>
        </div>
        <div>
          <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.84rem;">سعر الجيم (0 مسموح)</label>
          <input id="editUnitGame" type="number" min="0" class="input" value="${existing ? (existing.gameRate || 0) : 15}" />
        </div>
        <button class="btn btn-primary" style="width:100%;" id="saveUnitEditorBtn">حفظ التعديلات</button>
      </div>
    `);

    document.getElementById("saveUnitEditorBtn").onclick = () => {
      const name = document.getElementById("editUnitName").value.trim();
      if (!name) {
        showToast("يرجى كتابة الاسم");
        return;
      }
      const category = document.getElementById("editUnitCat").value;
      const singleRate = Math.max(0, Number(document.getElementById("editUnitSingle").value || 0));
      const multiRate = Math.max(0, Number(document.getElementById("editUnitMulti").value || 0));
      const gameRate = Math.max(0, Number(document.getElementById("editUnitGame").value || 0));

      if (existing) {
        existing.name = name;
        existing.category = category;
        existing.singleRate = singleRate;
        existing.multiRate = multiRate;
        existing.gameRate = gameRate;
        addAuditLog("تعديل جهاز/مكان", `${name} (سنجل ${singleRate} / ملتي ${multiRate} / جيم ${gameRate})`);
      } else {
        state.units.push({
          id: "u-" + Date.now(),
          name,
          category,
          singleRate,
          multiRate,
          gameRate,
          maintenance: false,
          session: null
        });
        addAuditLog("إضافة جهاز/مكان", `${name} (${category})`);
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
    addAuditLog("حالة الصيانة", `${unit.name}: ${unit.maintenance ? "صيانة" : "متاح"}`);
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
    addAuditLog("حذف جهاز/مكان", unit.name);
    saveState();
    renderAll();
    showToast(`تم حذف ${unit.name}`);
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
        ${canStock ? `<button class="btn btn-primary" id="btnAddNewCatalogItem">+ إضافة منتج</button>` : ""}
      </div>

      <div class="filter-row">
        ${cats
          .map(
            (c) => `<button class="filter-chip ${state.buffetCategoryFilter === c ? "active" : ""}"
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
                  ${isOut ? `<span class="sold-out-badge">نفذ</span>` : ""}
                </div>
                <div class="unit-name">${p.name}</div>
                <div style="font-size:1.05rem;font-weight:800;color:#fff;">${p.price} ج.م</div>
                <div style="font-size:0.8rem;color:${isOut ? "#fca5a5" : "#4ade80"};font-weight:700;">
                  ${p.stock} قطعة
                </div>
                ${
                  canStock
                    ? `<div style="display:flex;gap:5px;margin-top:auto;">
                        <button class="mini-btn" style="flex:1;" onclick="window.adjustCatalogStock('${p.id}', 1)">+1</button>
                        <button class="mini-btn" style="flex:1;" onclick="window.adjustCatalogStock('${p.id}', 5)">+5</button>
                        <button class="mini-btn" style="flex:1;" onclick="window.adjustCatalogStock('${p.id}', -1)">-1</button>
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
            <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <input id="newProdName" class="input" placeholder="اسم الصنف" />
            <select id="newProdCat" class="select">
              <option value="مشروبات">مشروبات</option>
              <option value="وجبات">وجبات</option>
              <option value="أخرى">أخرى</option>
            </select>
            <input id="newProdPrice" type="number" min="0" class="input" placeholder="السعر (ج.م)" />
            <input id="newProdStock" type="number" min="0" class="input" placeholder="الكمية في المخزون" />
            <button class="btn btn-primary" id="saveNewProdBtn">حفظ الصنف</button>
          </div>
        `);

        document.getElementById("saveNewProdBtn").onclick = () => {
          const name = document.getElementById("newProdName").value.trim();
          const category = document.getElementById("newProdCat").value;
          const price = Math.max(0, Number(document.getElementById("newProdPrice").value || 0));
          const stock = Math.max(0, Number(document.getElementById("newProdStock").value || 0));
          if (!name) return;

          state.buffetCatalog.push({ id: "b-" + Date.now(), name, category, price, stock });
          addAuditLog("إضافة صنف بوفيه", `${name} — ${price} ج.م (مخزون ${stock})`);
          saveState();
          closeSubModal();
          renderAll();
        };
      };
    }
  }

  function adjustCatalogStock(prodId, delta) {
    if (!hasPerm("can_manage_stock")) return;
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod) return;
    prod.stock = Math.max(0, Number(prod.stock || 0) + delta);
    addAuditLog("تعديل مخزون بوفيه", `${prod.name} -> ${prod.stock}`);
    saveState();
    renderAll();
  }
  function renderShiftsView(container) {
    if (!hasPerm("page_shifts")) {
      container.innerHTML = `<div class="panel"><h3>الشيفت مقفول</h3><p class="setting-desc">ليس لديك صلاحية الوصول للشيفت.</p></div>`;
      return;
    }

    const active = state.activeShift;
    let activeBoxHtml = "";

    if (!active) {
      activeBoxHtml = `
        <div class="panel" style="text-align:center;padding:24px 16px;">
          <div style="font-size:2.2rem;margin-bottom:6px;">🕒</div>
          <h3 style="margin-bottom:4px;">لا يوجد شيفت مفتوح</h3>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:14px;">افتح شيفت لتتبع إيرادات الجلسات</div>
          <button class="start-gradient-btn" style="padding:11px 24px;" onclick="window.openNewShift()">▶ بدء الشيفت</button>
        </div>
      `;
    } else {
      const invoices = active.closedInvoices || [];
      const cashSum = invoices.filter((i) => i.paymentMethod === "cash").reduce((s, i) => s + Number(i.total || 0), 0);
      const instapaySum = invoices.filter((i) => i.paymentMethod === "instapay").reduce((s, i) => s + Number(i.total || 0), 0);
      const totalSum = cashSum + instapaySum;
      const canClose = hasPerm("can_close_shift");

      activeBoxHtml = `
        <div class="panel" style="border-color:rgba(34,197,94,0.5);">
          <div class="panel-title">
            <div>
              <span style="color:#4ade80;">● شيفت مفتوح</span>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">
                المسؤول: <strong>${active.openedByName || "المالك"}</strong> • فُتح ${formatTimeOnly(active.openedAt)}
              </div>
            </div>
            <button class="btn btn-danger ${canClose ? "" : "btn-disabled"}" onclick="window.closeCurrentShift()">🔒 إغلاق الشيفت</button>
          </div>
          <div class="summary-line"><span>🧾 عدد الفواتير</span><strong>${invoices.length}</strong></div>
          <div class="summary-line"><span>💵 كاش</span><strong>${cashSum} ج.م</strong></div>
          <div class="summary-line"><span>📱 إنستاباي</span><strong>${instapaySum} ج.م</strong></div>
          <div class="summary-line total"><span>الإجمالي الحالي</span><span style="color:#c4b5fd;">${totalSum} ج.م</span></div>
        </div>
      `;
    }

    const filterDate = state.shiftHistoryDateFilter || new Date().toISOString().slice(0, 10);
    const matchingShifts = (state.closedShiftsHistory || []).filter((sh) => sh.dateIso === filterDate);

    const historyHtml = matchingShifts.length === 0
      ? `<div style="text-align:center;color:var(--text-muted);padding:16px 0;font-size:0.86rem;">لا يوجد شيفتات لهذا اليوم</div>`
      : matchingShifts.map((sh) => `
          <div class="buffet-box" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${sh.id} • ${sh.openedByName || "المالك"}</strong>
              <strong style="color:#4ade80;">${sh.total} ج.م</strong>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">
              من ${formatTimeOnly(sh.openedAt)} إلى ${formatTimeOnly(sh.closedAt)} • الفواتير: ${sh.invoicesCount}
            </div>
            <div style="font-size:0.78rem;margin-top:4px;">
              💵 كاش: <strong>${sh.cashSum || 0} ج.م</strong> &nbsp;|&nbsp; 📱 إنستاباي: <strong>${sh.instapaySum || 0} ج.م</strong>
            </div>
          </div>
        `).join("");

    container.innerHTML = `
      ${activeBoxHtml}
      <div class="panel">
        <div class="panel-title"><span>سجل جميع الشيفتات</span></div>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;">
          <input id="shiftHistoryDateInput" type="date" class="input" value="${filterDate}" />
          <button class="btn" onclick="window.setShiftDateFilter(new Date().toISOString().slice(0,10))">اليوم</button>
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
    const now = Date.now();
    state.activeShift = {
      id: "SHF-" + now.toString().slice(-5),
      openedAt: now,
      openedByRole: state.currentRole,
      openedByName: isOwner() ? "المالك" : "الكاشير",
      closedInvoices: [],
      cancelledSessions: []
    };
    addAuditLog("بدء شيفت جديد", `بواسطة ${state.activeShift.openedByName}`);
    saveState();
    renderAll();
    showToast("تم فتح الشيفت بنجاح");
  }

  function closeCurrentShift() {
    if (!state.activeShift) return;
    if (!hasPerm("can_close_shift")) {
      showToast("إغلاق الشيفت مقفول على الكاشير من قِبل المالك");
      return;
    }
    if (!isOwner() && state.activeShift.openedByRole !== state.currentRole) {
      showToast("صاحب الشيفت فقط أو المالك يمكنه إغلاق هذا الشيفت");
      return;
    }

    const invoices = state.activeShift.closedInvoices || [];
    const cashSum = invoices.filter((i) => i.paymentMethod === "cash").reduce((s, i) => s + Number(i.total || 0), 0);
    const instapaySum = invoices.filter((i) => i.paymentMethod === "instapay").reduce((s, i) => s + Number(i.total || 0), 0);
    const total = cashSum + instapaySum;
    const closedAt = Date.now();

    state.closedShiftsHistory.unshift({
      id: state.activeShift.id || ("SHF-" + closedAt.toString().slice(-5)),
      dateIso: new Date(state.activeShift.openedAt).toISOString().slice(0, 10),
      openedAt: state.activeShift.openedAt,
      closedAt,
      openedByName: state.activeShift.openedByName || "المالك",
      invoicesCount: invoices.length,
      cashSum,
      instapaySum,
      total,
      invoices: structuredClone(invoices)
    });

    addAuditLog("إغلاق شيفت", `عدد الفواتير: ${invoices.length} — الإجمالي: ${total} ج.م`);
    state.activeShift = null;
    saveState();
    renderAll();
    showToast("تم إغلاق الشيفت وحفظه في السجل");
  }

  function getAllHistoricalInvoices() {
    const activeInvs = (state.activeShift && state.activeShift.closedInvoices) ? state.activeShift.closedInvoices : [];
    const pastInvs = (state.closedShiftsHistory || []).flatMap((sh) => sh.invoices || []);
    const map = new Map();
    [...activeInvs, ...pastInvs].forEach((inv) => {
      if (inv && inv.id) map.set(inv.id, inv);
    });
    return Array.from(map.values()).sort((a, b) => Number(b.closedAt || 0) - Number(a.closedAt || 0));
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

    const playSum = filteredInvoices.reduce((s, i) => s + Number(i.timeCost || 0) + Number(i.gameCost || 0), 0);
    const buffetSum = filteredInvoices.reduce((s, i) => s + Number(i.buffetCost || 0), 0);
    const totalSum = filteredInvoices.reduce((s, i) => s + Number(i.total || 0), 0);

    const cashInvs = filteredInvoices.filter((i) => i.paymentMethod === "cash");
    const instaInvs = filteredInvoices.filter((i) => i.paymentMethod === "instapay");
    const cashSum = cashInvs.reduce((s, i) => s + Number(i.total || 0), 0);
    const instaSum = instaInvs.reduce((s, i) => s + Number(i.total || 0), 0);

    // 1. إيرادات حسب المصدر
    const sourceMap = {};
    filteredInvoices.forEach((inv) => {
      const key = inv.unitName || "غير محدد";
      if (!sourceMap[key]) sourceMap[key] = { name: key, count: 0, amount: 0 };
      sourceMap[key].count += 1;
      sourceMap[key].amount += Number(inv.total || 0);
    });
    const sourcesList = Object.values(sourceMap).sort((a, b) => b.amount - a.amount);
    const maxSourceAmt = sourcesList.length > 0 ? Math.max(1, sourcesList[0].amount) : 1;

    // 2. المنتجات المباعة وأكثر منتجات البوفيه مبيعاً
    const prodSalesMap = {};
    let totalSoldPieces = 0;
    filteredInvoices.forEach((inv) => {
      (inv.buffetItems || []).forEach((item) => {
        const key = item.name;
        if (!prodSalesMap[key]) prodSalesMap[key] = { name: key, qty: 0, revenue: 0 };
        prodSalesMap[key].qty += Number(item.qty || 0);
        prodSalesMap[key].revenue += Number(item.price || 0) * Number(item.qty || 0);
        totalSoldPieces += Number(item.qty || 0);
      });
    });
    const topProducts = Object.values(prodSalesMap).sort((a, b) => b.qty - a.qty);

    container.innerHTML = `
      <div class="mode-switch-bar">
        <button class="mode-btn ${state.reportFilterMode === "day" ? "active" : ""}" onclick="window.setReportMode('day')">اليوم</button>
        <button class="mode-btn ${state.reportFilterMode === "range" ? "active" : ""}" onclick="window.setReportMode('range')">نطاق مخصص 📅</button>
      </div>

      ${state.reportFilterMode === "day" ? `
        <div style="margin-bottom:12px;">
          <input id="reportDayInput" type="date" class="input" value="${selDay}" />
        </div>
      ` : `
        <div class="panel" style="margin-bottom:12px;">
          <div class="grid-2">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.8rem;">من تاريخ ووقت:</label>
              <input id="reportStartDt" type="datetime-local" class="input" value="${state.reportRangeStart || ""}" />
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;font-size:0.8rem;">إلى تاريخ ووقت:</label>
              <input id="reportEndDt" type="datetime-local" class="input" value="${state.reportRangeEnd || ""}" />
            </div>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:8px;" id="applyReportRangeBtn">عرض تقرير النطاق</button>
        </div>
      `}

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">🎮</span>
          <div style="font-size:1.3rem;font-weight:800;color:#60a5fa;">${filteredInvoices.length}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">عدد الحجوزات</div>
        </div>
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">⏱️</span>
          <div style="font-size:1.3rem;font-weight:800;color:#4ade80;">${playSum} ج.م</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">إيرادات اللعب</div>
        </div>
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">🧃</span>
          <div style="font-size:1.3rem;font-weight:800;color:#fbbf24;">${buffetSum} ج.م</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">إيرادات البوفيه</div>
        </div>
        <div class="unit-card" style="align-items:center;text-align:center;">
          <span style="font-size:1.3rem;">💰</span>
          <div style="font-size:1.3rem;font-weight:800;color:#c084fc;">${totalSum} ج.م</div>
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
                    <strong style="color:#60a5fa;">${src.amount} ج.م</strong>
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
          <strong>${cashSum} ج.م</strong>
        </div>
        <div class="summary-line">
          <span>📱 إنستاباي (${instaInvs.length} حجز)</span>
          <strong>${instaSum} ج.م</strong>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">
          <span>أكثر منتجات البوفيه مبيعاً</span>
          <button class="mini-btn" onclick="window.navigateMainTab('buffet')">🛒 بيع بوفيه</button>
        </div>
        ${topProducts.length === 0
          ? `<div style="text-align:center;color:var(--text-muted);font-size:0.85rem;">لا توجد مبيعات بوفيه</div>`
          : topProducts.map((p, idx) => `
              <div class="buffet-item-row">
                <div><strong>#${idx + 1} ${p.name}</strong> (${p.qty} قطعة)</div>
                <strong style="color:#fbbf24;">${p.revenue} ج.م</strong>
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
                  <strong>${inv.unitName} (${inv.mode === "multi" ? "ملتي" : "سنجل"})</strong>
                  <strong style="color:#4ade80;">${inv.total} ج.م</strong>
                </div>
                <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px;">
                  ${inv.id} • ${formatTimeOnly(inv.closedAt)} • ${inv.paymentMethod === "instapay" ? "📱 إنستاباي" : "💵 كاش"}
                </div>
                <div style="font-size:0.78rem;margin-top:4px;">
                  اللعب: <strong>${Number(inv.timeCost || 0) + Number(inv.gameCost || 0)} ج.م</strong> •
                  البوفيه: <strong>${Number(inv.buffetCost || 0)} ج.م</strong>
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
    addAuditLog("تجديد اشتراك العميل", `حتى ${new Date(state.subscription.expiresAt).toLocaleDateString("ar-EG")}`);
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
      { id: "permissions", label: "🔑 صلاحيات الكاشير" },
      { id: "shift_security", label: "🕒 الشيفت والأمان" },
      { id: "branches_sub", label: "🏢 الفروع والاشتراك" },
      { id: "appearance", label: "🎨 الألوان والخلفية" },
      { id: "billing", label: "💰 الحسابات والإجمالي" },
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
      ["can_change_time", "⏱️ تغيير الوقت"],
      ["can_pause_session", "⏸️ إيقاف مؤقت"],
      ["can_switch_mode", "👥 تبديل سنجل/ملتي"],
      ["can_add_game", "🎯 تعديل الجيم"]
    ];

    let bodyHtml = "";

    if (state.activeSettingsTab === "permissions") {
      bodyHtml = `
        <div class="panel">
          <div class="panel-title">
            <div>
              <span>🔑 صلاحيات الكاشير</span>
              <div style="font-size:0.78rem;color:var(--text-muted);font-weight:500;">اختر ما يمكن للكاشير فعله</div>
            </div>
          </div>

          <div style="font-size:0.84rem;font-weight:800;color:var(--text-muted);margin-bottom:6px;">الدور</div>
          <div class="grid-2" style="margin-bottom:14px;">
            <div class="setting-row" style="margin-bottom:0;border-color:${isOwner() ? "var(--primary)" : "var(--border-subtle)"};">
              <div>
                <div class="setting-title">👑 مالك</div>
                <div class="setting-desc">كل الصلاحيات</div>
              </div>
            </div>
            <div class="setting-row" style="margin-bottom:0;border-color:${!isOwner() ? "var(--primary)" : "var(--border-subtle)"};">
              <div>
                <div class="setting-title">🛡️ كاشير</div>
                <div class="setting-desc">صلاحيات محددة</div>
              </div>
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

          <button class="start-gradient-btn" style="width:100%;padding:12px;" id="savePermissionsBtn">حفظ الصلاحيات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "shift_security") {
      const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftForCashier);
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>🕒 نظام الشيفت الإلزامي (اختياري)</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">إلزام الكاشير بفتح شيفت قبل العمل</div>
              <div class="setting-desc">عند التفعيل: لا يمكن للكاشير بدء حجز أو إضافة بوفيه أو إغلاق فاتورة إلا بعد فتح شيفت، ولا يمكن فتح شيفتين معاً، وصاحب الشيفت فقط يتحكم فيه.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRequireShift" ${reqShift ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="panel-title" style="margin-top:14px;"><span>🔐 الأرقام السرية للدخول (PIN)</span></div>
          <div class="grid-2">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">الرقم السري للمالك</label>
              <input id="cfgOwnerPin" type="text" class="input" value="${state.security.ownerPin || "1234"}" />
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">الرقم السري للكاشير</label>
              <input id="cfgCashierPin" type="text" class="input" value="${state.security.cashierPin || "0000"}" />
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveShiftSecurityBtn">حفظ إعدادات الشيفت والأمان</button>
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
                <option value="30_days" ${sub.billingCycle === "30_days" ? "selected" : ""}>30 يوماً</option>
                <option value="calendar_month" ${sub.billingCycle === "calendar_month" ? "selected" : ""}>حسب أيام الشهر بالضبط</option>
              </select>
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn btn-success" style="width:100%;" id="btnRenewSubNow">تجديد الاشتراك</button>
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveBranchesSubBtn">حفظ الفروع والاشتراك</button>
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
            <button class="btn btn-primary" id="saveAppearanceBtn">حفظ الألوان والخلفية</button>
            <button type="button" class="btn btn-danger" id="btnRemoveWallpaper">حذف الخلفية</button>
          </div>
        </div>
      `;
    } else if (state.activeSettingsTab === "billing") {
      const b = state.settings.billing;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>التحكم في حساب الإجمالي</span></div>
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
              <div class="setting-title">حساب الوقت الإضافي في الوقت المحدد</div>
              <div class="setting-desc">عند الإيقاف يتوقف الحساب بمجرد انتهاء الوقت المحدد.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgOvertimeFixed" ${b.allowOvertimeOnFixed ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">إدخال مبلغ الخصم</div>
              <div class="setting-desc">يسمح بإدخال خصم بالجنيه داخل الفاتورة عند تفعيله.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgAllowDiscount" ${b.allowDiscount ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">الدفع المسبق</div>
              <div class="setting-desc">يسمح بتحصيل قيمة الحجز مقدماً عند بدء الجلسة.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgPrepaidEnabled" ${b.prepaidEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">التسعير بسعر الجيم</div>
              <div class="setting-desc">تفعيل إضافة وحساب سعر الجيم داخل الفاتورة.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgGamePricing" ${b.gamePricingEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:8px;" id="saveBillingBtn">حفظ التغييرات</button>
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
          <button class="btn btn-primary" style="width:100%;margin-top:8px;" id="saveQrBtn">حفظ التغييرات</button>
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
          <button class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveInvoiceBtn">حفظ التغييرات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "venue") {
      const v = state.settings.venue;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>بيانات المكان</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل بيانات المكان</div>
              <div class="setting-desc">حفظ بيانات المكان ورابط الموقع داخل النظام.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgVenueVis" ${v.visibilityEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="grid-2" style="margin-top:10px;">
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
          <button class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveVenueBtn">حفظ التغييرات</button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="settings-tabs">
        ${tabs
          .map(
            (t) => `<button class="filter-chip ${state.activeSettingsTab === t.id ? "active" : ""}"
              onclick="window.setSettingsTab('${t.id}')">${t.label}</button>`
          )
          .join("")}
      </div>
      ${bodyHtml}
    `;

    document.getElementById("savePermissionsBtn")?.addEventListener("click", () => {
      document.querySelectorAll(".perm-toggle").forEach((el) => {
        state.settings.permissions[el.dataset.permKey] = el.checked;
      });
      addAuditLog("تحديث صلاحيات الكاشير", "تم حفظ الصلاحيات بواسطة المالك");
      saveState();
      renderAll();
      showToast("تم حفظ صلاحيات الكاشير");
    });

    document.getElementById("saveShiftSecurityBtn")?.addEventListener("click", () => {
      state.settings.shiftConfig.requireShiftForCashier = document.getElementById("cfgRequireShift").checked;
      const oPin = document.getElementById("cfgOwnerPin").value.trim();
      const cPin = document.getElementById("cfgCashierPin").value.trim();
      if (oPin) state.security.ownerPin = oPin;
      if (cPin) state.security.cashierPin = cPin;
      addAuditLog("تحديث الشيفت والأمان", state.settings.shiftConfig.requireShiftForCashier ? "الشيفت إلزامي" : "الشيفت اختياري");
      saveState();
      renderAll();
      showToast("تم حفظ إعدادات الشيفت والأمان");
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
          cycle === "calendar_month"
            ? getEndOfCurrentMonthTimestamp(Date.now())
            : addThirtyDaysTimestamp(Date.now());
      }

      const allowed = getAvailableBranchesForCurrentMode();
      if (!allowed.some((b) => b.id === state.activeBranchId)) {
        state.activeBranchId = allowed[0].id;
      }

      addAuditLog("تحديث الفروع والاشتراك", mode === "owner_system" ? "نسخة المالك" : "نسخة عميل");
      saveState();
      renderAll();
      showToast("تم حفظ الفروع والاشتراك");
    });

    document.getElementById("btnRenewSubNow")?.addEventListener("click", () => {
      state.subscription.billingCycle = document.getElementById("cfgSubCycle").value;
      renewClientSubscription();
    });

    document.getElementById("btnResetThemeColor")?.addEventListener("click", () => {
      selectThemePreset("royal-purple");
    });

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
        addAuditLog("تحديث الألوان والخلفية", "تم حفظ المظهر الجديد");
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
      addAuditLog("تحديث إعدادات الحساب", "تم حفظ إعدادات الوقت والإجمالي");
      saveState();
      renderAll();
      showToast("تم حفظ إعدادات الحساب");
    });

    document.getElementById("saveQrBtn")?.addEventListener("click", () => {
      state.settings.qr.enabled = document.getElementById("cfgQrEnabled").checked;
      addAuditLog("تحديث إعداد QR", state.settings.qr.enabled ? "تم التفعيل" : "تم الإيقاف");
      saveState();
      renderAll();
      showToast("تم حفظ إعداد QR");
    });

    document.getElementById("saveInvoiceBtn")?.addEventListener("click", () => {
      state.settings.invoice.customEnabled = document.getElementById("cfgInvCustom").checked;
      state.settings.invoice.shopName = document.getElementById("cfgShopName").value.trim() || "Ozil PS 2";
      state.settings.invoice.invoiceFooterNote = document.getElementById("cfgInvNote").value.trim();
      addAuditLog("تحديث تخصيص الفاتورة", state.settings.invoice.shopName);
      saveState();
      renderAll();
      showToast("تم حفظ بيانات الفاتورة");
    });

    document.getElementById("saveVenueBtn")?.addEventListener("click", () => {
      state.settings.venue.visibilityEnabled = document.getElementById("cfgVenueVis").checked;
      state.settings.venue.venueName = document.getElementById("cfgVenueName").value.trim();
      state.settings.venue.address = document.getElementById("cfgVenueAddr").value.trim();
      state.settings.venue.storeOrMapUrl = document.getElementById("cfgVenueUrl").value.trim();
      addAuditLog("تحديث بيانات المكان", state.settings.venue.venueName || "تم الحفظ");
      saveState();
      renderAll();
      showToast("تم حفظ بيانات المكان");
    });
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
    saveState();
    renderAll();
    showToast(`تم تغيير لون التطبيق إلى: ${preset.name}`);
  }

  function renderAlertsAndHeader() {
    applyThemeAndWallpaper();

    const busyUnits = state.units.filter((u) => Boolean(u.session));
    document.getElementById("activeUnitsCount").textContent = String(busyUnits.length);

    const activeBr = state.branches.find((b) => b.id === state.activeBranchId) || state.branches[0];
    const brName = activeBr ? activeBr.name : "Ozil PS 2";
    document.getElementById("activeBranchNameLabel").textContent = brName;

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
    const topTitleEl = document.getElementById("topPageBranchTitle");
    if (topTitleEl) {
      topTitleEl.textContent = `${pageTitles[state.activeMainTab] || "الرئيسية"} — ${brName}`;
    }

    const floatingBtn = document.getElementById("floatingInvoiceBtn");
    if (floatingBtn) {
      if (busyUnits.length > 0) {
        floatingBtn.classList.remove("hidden");
        document.getElementById("floatingActiveCount").textContent = String(busyUnits.length);
        floatingBtn.onclick = () => openSessionModal(busyUnits[0].id);
      } else {
        floatingBtn.classList.add("hidden");
      }
    }

    const roleBadge = document.getElementById("activeRoleBadge");
    if (roleBadge) {
      roleBadge.textContent = isOwner() ? "المالك — كل الصلاحيات" : "كاشير — صلاحيات محددة";
    }

    const qrBtn = document.getElementById("btnQrInboxDrawer");
    const pendingQr = state.qrOrders.filter((o) => o.status === "pending").length;
    if (qrBtn) {
      if (state.settings.qr.enabled) {
        qrBtn.classList.remove("hidden");
        document.getElementById("pendingQrCount").textContent = String(pendingQr);
      } else {
        qrBtn.classList.add("hidden");
      }
    }

    const expiredUnits = busyUnits.filter((u) => computeSessionBreakdown(u).isExpired);
    const alertArea = document.getElementById("alertBannerArea");
    if (expiredUnits.length > 0) {
      alertArea.innerHTML = expiredUnits
        .map(
          (u) => `
          <div class="alert-banner">
            <span>⏳ تنبيه: انتهى الوقت المحدد على <strong>${u.name}</strong></span>
            <button class="btn btn-primary" onclick="window.openSessionModal('${u.id}')">فتح الفاتورة</button>
          </div>
        `
        )
        .join("");
    } else {
      alertArea.innerHTML = "";
    }

    document.querySelectorAll(".drawer-item").forEach((item) => {
      const sameView = item.dataset.view === state.activeMainTab;
      item.classList.toggle("active", sameView);
    });
  }

  function renderAll() {
    renderAlertsAndHeader();
    if (!state.isLoggedIn) {
      openLoginModal(true, false);
    }
    const main = document.getElementById("mainContent");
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
    state.units.forEach((u) => {
      if (!u.session) return;
      const bd = computeSessionBreakdown(u, now);
      const clockEl = document.querySelector(`.live-card-clock[data-unit-id="${u.id}"]`);
      const totalEl = document.querySelector(`.live-card-total[data-unit-id="${u.id}"]`);
      if (clockEl) clockEl.textContent = formatClock(bd.elapsedSec);
      if (totalEl) totalEl.textContent = `${u.session.isPrepaid ? bd.remainingDue : bd.total} ج.م`;

      if (state.activeSessionUnitId === u.id) {
        const modalClock = document.getElementById("liveModalClock");
        const modalTotal = document.getElementById("liveModalTotalBadge");
        const modalRem = document.getElementById("liveModalRemainingBadge");
        if (modalClock) modalClock.textContent = formatClock(bd.elapsedSec);
        if (modalTotal) modalTotal.textContent = `${bd.total} ج.م`;
        if (modalRem) modalRem.textContent = `${bd.remainingDue} ج.م`;
      }
    });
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
    pullFromFirebase(true);
    showToast("تم التحديث والمزامنة");
  });

  document.getElementById("btnQrInboxDrawer")?.addEventListener("click", () => {
    closeDrawer();
    openQrModal(null);
  });

  window.openSubModal = (html) => {
    document.getElementById("subModalBox").innerHTML = html;
    document.getElementById("subModal").classList.remove("hidden");
  };
  window.closeSubModal = () => document.getElementById("subModal").classList.add("hidden");
  window.closeLoginModal = closeLoginModal;
  window.navigateMainTab = (tab) => { state.activeMainTab = tab; renderAll(); };
  window.setUnitFilter = (cat) => { state.activeUnitFilter = cat; renderAll(); };
  window.setBuffetViewFilter = (cat) => { state.buffetCategoryFilter = cat; renderAll(); };
  window.setSettingsTab = (tabId) => { state.activeSettingsTab = tabId; renderAll(); };
  window.setShiftDateFilter = (d) => { state.shiftHistoryDateFilter = d; renderAll(); };
  window.setReportMode = (m) => { state.reportFilterMode = m; renderAll(); };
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
  window.togglePauseSession = togglePauseSession;
  window.addGameToSession = addGameToSession;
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
  window.openQrModal = openQrModal;
  window.closeQrModal = closeQrModal;
  window.approveQrOrder = approveQrOrder;
  window.rejectQrOrder = rejectQrOrder;
  window.openUnitEditorModal = openUnitEditorModal;
  window.toggleUnitMaintenance = toggleUnitMaintenance;
  window.deleteUnitItem = deleteUnitItem;
  window.adjustCatalogStock = adjustCatalogStock;
  window.openNewShift = openNewShift;
  window.closeCurrentShift = closeCurrentShift;

  renderAll();
})();
