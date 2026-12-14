(() => {
  const DB_ROOT = ["https://", "cnopel-default-rtdb", ".firebaseio.com"].join("");
  const STORAGE_KEY = "CNOPEL_SYSTEM_STATE_V8";
  const LOCAL_AUTH_KEY = "CNOPEL_LOCAL_AUTH_V8";

  const THEME_PRESETS = new Array(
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
  );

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

  function addThirtyDaysTimestamp(fromTs = Date.now()) {
    return fromTs + 30 * 24 * 60 * 60 * 1000;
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
    reportSelectedDate: new Date().toISOString().slice(0, 10),

    profile: {
      ownerName: "Ozil PS — Owner",
      email: "nopel4444@gmail.com",
      businessName: "Ozil PS 2"
    },

    employees: new Array(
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
    ),

    branches: new Array(
      { id: "br-1", name: "Ozil PS 2", unlockedForClient: true },
      { id: "br-2", name: "الفرع الثاني", unlockedForClient: false },
      { id: "br-3", name: "الفرع الثالث", unlockedForClient: false },
      { id: "br-4", name: "الفرع الرابع", unlockedForClient: false }
    ),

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
        features: new Array("شاشات كبيرة / 4K", "مكيف بالكامل", "مأكولات ومشروبات", "واي فاي / كروت نت"),
        extraNotes: "",
        photos: new Array()
      }
    },
    units: new Array(
      { id: "ps-1", name: "جهاز 1", category: "بلايستيشن", singleRate: 10, multiRate: 20, gameRate: 15, maintenance: false, session: null },
      { id: "ps-2", name: "جهاز 2", category: "بلايستيشن", singleRate: 10, multiRate: 20, gameRate: 15, maintenance: false, session: null },
      { id: "ps-3", name: "جهاز 3", category: "بلايستيشن", singleRate: 12, multiRate: 24, gameRate: 15, maintenance: false, session: null },
      { id: "pp-1", name: "بينج بونج", category: "بينج بونج", singleRate: 25, multiRate: 25, gameRate: 25, maintenance: false, session: null },
      { id: "pp-2", name: "اندومي ومشاريب بدون اجهزة", category: "بينج بونج", singleRate: 0, multiRate: 0, gameRate: 0, maintenance: false, session: null },
      { id: "pp-3", name: "كارت النت", category: "بينج بونج", singleRate: 10, multiRate: 10, gameRate: 10, maintenance: false, session: null },
      { id: "bl-1", name: "بلياردو 1", category: "بلياردو", singleRate: 30, multiRate: 30, gameRate: 20, maintenance: false, session: null },
      { id: "rm-1", name: "غرفة VIP 1", category: "غرف", singleRate: 40, multiRate: 60, gameRate: 30, maintenance: false, session: null },
      { id: "cf-1", name: "طاولة كافيه 1", category: "كافيه", singleRate: 0, multiRate: 0, gameRate: 0, maintenance: false, session: null }
    ),

    buffetCatalog: new Array(
      { id: "b1", name: "اندومي صغير", price: 15, category: "وجبات", stock: 12 },
      { id: "b2", name: "اندومي كبير", price: 20, category: "وجبات", stock: 8 },
      { id: "b3", name: "بطاطس بانيه", price: 30, category: "وجبات", stock: 5 },
      { id: "b4", name: "رز بلبن", price: 20, category: "أخرى", stock: 0 },
      { id: "b5", name: "شاي", price: 10, category: "مشروبات", stock: 25 },
      { id: "b6", name: "قهوة", price: 20, category: "مشروبات", stock: 15 },
      { id: "b7", name: "كارت نت صغير", price: 5, category: "أخرى", stock: 14 },
      { id: "b8", name: "كارت نت كبير", price: 10, category: "أخرى", stock: 9 },
      { id: "b9", name: "كولا بلاستيك صغير", price: 10, category: "مشروبات", stock: 0 }
    ),

    qrOrders: new Array(),
    activeShift: null,
    unshiftedInvoices: new Array(),
    closedShiftsHistory: new Array(),
    auditLogs: new Array()
  };

  let state = loadState();
  let lastCloudHash = "";
  let isPushingCloud = false;
  let lastLocalMutationTs = 0;

  function mergeLoadedState(parsed) {
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      activeShift: parsed.activeShift !== undefined ? parsed.activeShift : null,
      unshiftedInvoices: Array.isArray(parsed.unshiftedInvoices) ? parsed.unshiftedInvoices : new Array(),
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
          photos: Array.isArray(parsed.settings?.venue?.photos) ? parsed.settings.venue.photos : new Array()
        }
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
    return {
      updatedAt: Date.now(),
      editionMode: state.editionMode,
      profile: state.profile,
      employees: state.employees,
      branches: state.branches,
      subscription: state.subscription,
      appearance: state.appearance,
      settings: state.settings,
      units: state.units,
      buffetCatalog: state.buffetCatalog,
      qrOrders: state.qrOrders,
      activeShift: state.activeShift,
      unshiftedInvoices: state.unshiftedInvoices,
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
    lastLocalMutationTs = Date.now();
    updateNetworkIndicator("syncing");
    try {
      const branchKey = state.activeBranchId || "br-1";
      const payload = getSharedCloudPayload();
      lastCloudHash = JSON.stringify({
        units: payload.units,
        buffetCatalog: payload.buffetCatalog,
        qrOrders: payload.qrOrders,
        activeShift: payload.activeShift,
        unshiftedInvoices: payload.unshiftedInvoices,
        closedShiftsHistory: payload.closedShiftsHistory,
        employees: payload.employees,
        profile: payload.profile,
        settings: payload.settings,
        appearance: payload.appearance
      });
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${branchKey}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Sync failed");
      updateNetworkIndicator("online");
    } catch {
      updateNetworkIndicator("offline");
    } finally {
      isPushingCloud = false;
    }
  }
  async function pullFromFirebase(forceRender = false) {
    if (!navigator.onLine || isPushingCloud) return;
    if (!forceRender && Date.now() - lastLocalMutationTs < 1500) return;
    try {
      const branchKey = state.activeBranchId || "br-1";
      const res = await fetch(`${DB_ROOT}/cnopel_sync_${branchKey}.json?t=${Date.now()}`);
      if (!res.ok) return;
      const cloud = await res.json();
      updateNetworkIndicator("online");
      if (!cloud || !Array.isArray(cloud.units)) {
        await pushToFirebase();
        return;
      }
      const incomingHash = JSON.stringify({
        units: cloud.units,
        buffetCatalog: cloud.buffetCatalog,
        qrOrders: cloud.qrOrders,
        activeShift: cloud.activeShift,
        unshiftedInvoices: cloud.unshiftedInvoices,
        closedShiftsHistory: cloud.closedShiftsHistory,
        employees: cloud.employees,
        profile: cloud.profile,
        settings: cloud.settings,
        appearance: cloud.appearance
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

        state = mergeLoadedState({
          ...cloud,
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

  setInterval(() => pullFromFirebase(false), 2000);
  setTimeout(() => pullFromFirebase(true), 200);

  function getCurrentEmployee() {
    return (state.employees || new Array()).find((e) => e.id === state.currentEmployeeId) || state.employees.at(0) || {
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
      return Boolean(emp.permissions.at ? emp.permissions[permKey] : emp.permissions[permKey]);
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

    if (!isOwner() && state.activeShift.openedByEmpId && state.activeShift.openedByEmpId !== state.currentEmployeeId) {
      showToast(`⛔ هذا الشيفت مفتوح باسم (${state.activeShift.openedByName}) ولا يمكن لغيره التحكم فيه`);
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
    return unlocked.length > 0 ? unlocked.slice(0, 4) : new Array(state.branches.at(0));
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
    saveState();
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

    const rawElapsedSec = Math.max(0, (nowTs - s.startedAt) / 1000);
    const isFixed = s.timeType === "fixed" && Number(s.fixedMinutes || 0) > 0;
    const fixedSec = isFixed ? Number(s.fixedMinutes) * 60 : 0;
    const isExpired = isFixed && rawElapsedSec >= fixedSec;

    let billableTotalSec = rawElapsedSec;
    if (isFixed && !state.settings.billing.allowOvertimeOnFixed) {
      billableTotalSec = Math.min(rawElapsedSec, fixedSec);
    }

    let rawTimeCost = 0;
    const segments = Array.isArray(s.segments) && s.segments.length > 0
      ? s.segments
      : new Array({ mode: s.mode || "single", at: s.startedAt });

    for (let i = 0; i < segments.length; i++) {
      const seg = segments.at(i);
      const segStart = seg.at;
      const isLast = i + 1 === segments.length;
      const segEnd = isLast ? nowTs : segments.at(i + 1).at;
      const durSec = Math.max(0, (segEnd - segStart) / 1000);
      const ratePerHour = getRateForMode(unit, seg.mode);
      if (ratePerHour > 0) {
        rawTimeCost += (durSec / 3600) * ratePerHour;
      }
    }

    if (isFixed && !state.settings.billing.allowOvertimeOnFixed && fixedSec > 0 && rawElapsedSec > fixedSec) {
      const ratio = fixedSec / Math.max(1, rawElapsedSec);
      rawTimeCost = rawTimeCost * ratio;
    }

    const timeCost = roundTimeAmount(rawTimeCost);
    const gameCount = Number(s.gameCount || 0);
    const gameCost = state.settings.billing.gamePricingEnabled
      ? gameCount * Number(s.gameRateSnapshot ?? unit.gameRate ?? 0)
      : 0;

    const buffetCost = (s.buffetItems || new Array()).reduce((sum, item) => sum + item.price * item.qty, 0);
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

    const presets = new Array(
      { label: "ربع ساعة", mins: 15 },
      { label: "تلت ساعة", mins: 20 },
      { label: "نص ساعة", mins: 30 },
      { label: "ساعة", mins: 60 },
      { label: "ساعة ونص", mins: 90 },
      { label: "ساعتين", mins: 120 }
    );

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
    const initialMode = options.mode === "multi" ? "multi" : "single";
    const timeType = options.timeType || "open";
    const fixedMinutes = Number(options.fixedMinutes || 0);
    const initialGames = Number(options.initialGames || 0);

    unit.session = {
      startedAt: now,
      mode: initialMode,
      timeType,
      fixedMinutes,
      gameCount: initialGames,
      gameRateSnapshot: Number(unit.gameRate || 0),
      buffetItems: new Array(),
      discount: 0,
      isPrepaid: Boolean(options.isPrepaid),
      prepaidAmount: Number(options.prepaidAmount || 0),
      prepaidPayMethod: options.prepaidPayMethod || "cash",
      segments: new Array({ mode: initialMode, at: now })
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
    if (!unit || !unit.session) return;
    if (unit.session.mode === newMode) {
      showToast(`الجهاز يعمل بالفعل على نمط ${newMode === "multi" ? "ملتي" : "سنجل"}`);
      return;
    }

    const now = Date.now();
    if (!Array.isArray(unit.session.segments) || unit.session.segments.length === 0) {
      unit.session.segments = new Array({ mode: unit.session.mode || "single", at: unit.session.startedAt });
    }
    unit.session.mode = newMode;
    unit.session.segments.push({ mode: newMode, at: now });
    addAuditLog("تبديل نمط اللعب", `${unit.name} إلى ${newMode === "multi" ? "ملتي" : "سنجل"}`);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
    showToast(`تم التحويل إلى ${newMode === "multi" ? "ملتي 👥" : "سنجل 👤"} — الحساب يكمل بالسعر الجديد`);
  }

  function addGameToSession(unitId, delta = 1) {
    if (!canOperateActiveShift()) return;
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    unit.session.gameCount = Math.max(0, Number(unit.session.gameCount || 0) + delta);
    addAuditLog("تعديل عدد الألعاب", `${unit.name} — العدد الحالي: ${unit.session.gameCount}`);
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
    if (!unit || !unit.session || unit.session.timeType !== "fixed") return;

    const quickAdd = new Array(15, 30, 45, 60);
    openSubModal(`
      <div class="modal-header">
        <div>
          <h3>⏳ تمديد الوقت المحدد</h3>
          <div style="font-size:0.82rem;color:var(--text-muted);">${unit.name} — المدة الحالية: ${unit.session.fixedMinutes} دقيقة</div>
        </div>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;">
        ${quickAdd.map(m => `<button type="button" class="dur-preset-btn" onclick="document.getElementById('extendMinsInput').value=${m}">+${m} د</button>`).join("")}
      </div>
      <label style="display:block;font-weight:700;margin-bottom:6px;">أو اكتب عدد الدقائق الإضافية بالأرقام:</label>
      <input id="extendMinsInput" type="number" min="1" step="1" class="input" value="15" style="margin-bottom:12px;" />
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn" onclick="window.closeSubModal()">إلغاء</button>
        <button class="btn btn-primary" id="confirmExtendTimeBtn">تأكيد التمديد</button>
      </div>
    `);

    document.getElementById("confirmExtendTimeBtn").onclick = () => {
      const addMins = Math.max(1, Number(document.getElementById("extendMinsInput").value || 0));
      unit.session.fixedMinutes = Number(unit.session.fixedMinutes || 0) + addMins;
      addAuditLog("تمديد وقت محدد", `${unit.name} (+${addMins} د -> الإجمالي ${unit.session.fixedMinutes} د)`);
      saveState();
      closeSubModal();
      renderAll();
      if (state.activeSessionUnitId === unit.id) openSessionModal(unit.id);
      showToast(`تم تمديد الوقت +${addMins} دقيقة (الإجمالي ${unit.session.fixedMinutes} د)`);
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

    const presets = new Array(
      { label: "ربع (15د)", mins: 15 },
      { label: "تلت (20د)", mins: 20 },
      { label: "نص (30د)", mins: 30 },
      { label: "ساعة (60د)", mins: 60 },
      { label: "ساعة ونص (90د)", mins: 90 },
      { label: "ساعتين (120د)", mins: 120 }
    );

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

    const item = unit.session.buffetItems.at(idx);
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

    const item = unit.session.buffetItems.at(idx);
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
      buffetItems: structuredClone(unit.session.buffetItems || new Array()),
      discount: bd.discount,
      prepaidAmount: bd.prepaidAmount,
      total: bd.total,
      remainingDue: bd.remainingDue,
      paymentMethod: state.selectedPaymentMethod
    };

    if (state.activeShift) {
      state.activeShift.closedInvoices.unshift(inv);
    } else {
      state.unshiftedInvoices.unshift(inv);
    }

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

    (unit.session.buffetItems || new Array()).forEach((item) => {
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
            <button class="btn btn-primary" onclick="window.addGameToSession('${unit.id}', 1)">+1 جيم</button>
            ${
              bd.gameCount > 0
                ? `<button class="btn" onclick="window.addGameToSession('${unit.id}', -1)">-1</button>`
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
            <div style="font-size:0.78rem;color:var(--text-muted);">${s.isPrepaid ? `مدفوع مقدماً: ${bd.prepaidAmount} ج.م` : "فعّله إذا دفع العميل الحساب مقدماً"}</div>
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
          onclick="window.switchSessionMode('${unit.id}', 'single')">👤 سنجل (${unit.singleRate} ج.م)</button>
        <button class="mode-btn ${s.mode === "multi" ? "active" : ""} ${hasPerm("can_switch_mode") ? "" : "btn-disabled"}"
          onclick="window.switchSessionMode('${unit.id}', 'multi')">👥 ملتي (${unit.multiRate} ج.م)</button>
      </div>
      <div class="action-strip-3" style="${bd.isFixed ? "" : "grid-template-columns:1fr 1fr;"}">
        <button class="btn ${hasPerm("can_transfer_session") ? "" : "btn-disabled"}" onclick="window.openTransferDialog('${unit.id}')">نقل الحجز</button>
        <button class="btn ${hasPerm("can_change_time") ? "" : "btn-disabled"}" onclick="window.openChangeTimeDialog('${unit.id}')">تغيير الوقت</button>
        ${bd.isFixed ? `<button class="btn btn-warn ${hasPerm("can_change_time") ? "" : "btn-disabled"}" onclick="window.openExtendTimeDialog('${unit.id}')">⏳ تمديد الوقت</button>` : ""}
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
            <strong id="liveModalRemainingBadge">${bd.remainingDue} ج.م</strong>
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

  function setPaymentMethod(unitId, method) {
    state.selectedPaymentMethod = method;
    saveState();
    openSessionModal(unitId);
  }

  function closeSessionModal() {
    state.activeSessionUnitId = null;
    document.getElementById("sessionModal").classList.add("hidden");
  }

  function openAddBuffetModal(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;

    const listHtml = state.buffetCatalog
      .map((item) => {
        const out = Number(item.stock) <= 0;
        return `
          <div class="buffet-item-row">
            <div>
              <strong>${item.name}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted);">${item.price} ج.م — متاح: ${item.stock}</div>
            </div>
            <button class="btn btn-primary ${out ? "btn-disabled" : ""}"
              onclick="window.addBuffetItemToSession('${unit.id}', '${item.id}'); window.openAddBuffetModal('${unit.id}');">
              ${out ? "نفذ" : "+ إضافة"}
            </button>
          </div>
        `;
      })
      .join("");

    const box = document.getElementById("addBuffetBox");
    box.innerHTML = `
      <div class="modal-header">
        <h3>إضافة بوفيه — ${unit.name}</h3>
        <button class="icon-btn" onclick="window.closeAddBuffetModal()">✕</button>
      </div>
      <div style="max-height:55vh;overflow-y:auto;">${listHtml}</div>
      <div style="margin-top:12px;text-align:left;">
        <button class="btn" onclick="window.closeAddBuffetModal()">تم</button>
      </div>
    `;
    document.getElementById("addBuffetModal").classList.remove("hidden");
  }

  function closeAddBuffetModal() {
    document.getElementById("addBuffetModal").classList.add("hidden");
  }

  function openCurrentInvoiceModal(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    const s = unit.session;
    const bd = computeSessionBreakdown(unit);
    const invCfg = state.settings.invoice;
    const headerTitle = invCfg.customEnabled && invCfg.shopName ? invCfg.shopName : state.profile.businessName;

    const box = document.getElementById("currentInvoiceBox");
    box.innerHTML = `
      <div class="modal-header">
        <div>
          <div style="font-size:0.78rem;color:var(--text-muted);">${headerTitle}</div>
          <h3>الفاتورة الحالية — ${unit.name}</h3>
        </div>
        <button class="icon-btn" onclick="window.closeCurrentInvoiceModal()">✕</button>
      </div>
      <div class="buffet-box" style="font-size:0.9rem;">
        <div class="summary-line"><span>النمط الحالي:</span><strong>${s.mode === "multi" ? "ملتي" : "سنجل"}</strong></div>
        <div class="summary-line"><span>الوقت المنقضي:</span><strong>${formatClock(bd.elapsedSec)}</strong></div>
        <div class="summary-line"><span>تكلفة الوقت:</span><strong>${bd.timeCost} ج.م</strong></div>
        ${state.settings.billing.gamePricingEnabled ? `<div class="summary-line"><span>سعر الألعاب (${bd.gameCount}):</span><strong>${bd.gameCost} ج.م</strong></div>` : ""}
        <div class="summary-line"><span>تكلفة البوفيه:</span><strong>${bd.buffetCost} ج.م</strong></div>
        ${bd.discount > 0 ? `<div class="summary-line" style="color:#f87171;"><span>الخصم:</span><strong>- ${bd.discount} ج.م</strong></div>` : ""}
        ${s.isPrepaid ? `<div class="summary-line" style="color:#86efac;"><span>مدفوع مقدماً:</span><strong>- ${bd.prepaidAmount} ج.م</strong></div>` : ""}
        <hr style="border-color:var(--border);margin:8px 0;" />
        <div class="summary-line" style="font-size:1.05rem;"><strong>الإجمالي الكلي:</strong><strong>${bd.total} ج.م</strong></div>
        ${s.isPrepaid ? `<div class="summary-line" style="font-size:1rem;color:#c4b5fd;"><strong>المتبقي للتحصيل:</strong><strong>${bd.remainingDue} ج.م</strong></div>` : ""}
        ${invCfg.customEnabled && invCfg.invoiceFooterNote ? `<div style="margin-top:10px;text-align:center;font-size:0.78rem;color:var(--text-muted);">${invCfg.invoiceFooterNote}</div>` : ""}
      </div>
      <div style="text-align:left;">
        <button class="btn btn-primary" onclick="window.closeCurrentInvoiceModal()">إغلاق</button>
      </div>
    `;
    document.getElementById("currentInvoiceModal").classList.remove("hidden");
  }

  function closeCurrentInvoiceModal() {
    document.getElementById("currentInvoiceModal").classList.add("hidden");
  }

  function openSubModal(innerHtml) {
    const box = document.getElementById("subModalBox");
    box.innerHTML = innerHtml;
    document.getElementById("subModal").classList.remove("hidden");
  }

  function closeSubModal() {
    document.getElementById("subModal").classList.add("hidden");
  }

  function openLoginModal() {
    const allowedBranches = getAvailableBranchesForCurrentMode();
    if (!allowedBranches.some((b) => b.id === state.activeBranchId)) {
      state.activeBranchId = allowedBranches.at(0).id;
    }

    const emps = state.employees || new Array();
    let selectedEmpId = state.currentEmployeeId;
    if (!emps.some((e) => e.id === selectedEmpId)) {
      selectedEmpId = emps.length ? emps.at(0).id : "emp-owner";
    }

    const renderLoginBox = () => {
      const box = document.getElementById("loginModalBox");
      box.innerHTML = `
        <div class="modal-header">
          <div>
            <h3>🔐 تسجيل الدخول / تبديل الفرع</h3>
            <div style="font-size:0.78rem;color:var(--text-muted);">${state.profile.businessName}</div>
          </div>
          ${state.isLoggedIn ? `<button class="icon-btn" onclick="window.closeLoginModal()">✕</button>` : ""}
        </div>

        <label style="display:block;font-weight:700;margin-bottom:6px;">اختر الحساب / الموظف</label>
        <select id="loginEmpSelect" class="select" style="margin-bottom:10px;">
          ${emps.map((e) => `<option value="${e.id}" ${e.id === selectedEmpId ? "selected" : ""}>${e.name} (${e.role === "owner" ? "المالك" : "كاشير"})</option>`).join("")}
        </select>

        <label style="display:block;font-weight:700;margin-bottom:6px;">الفرع</label>
        <select id="loginBranchSelect" class="select" style="margin-bottom:10px;">
          ${allowedBranches.map((b) => `<option value="${b.id}" ${b.id === state.activeBranchId ? "selected" : ""}>${b.name}</option>`).join("")}
        </select>

        <label style="display:block;font-weight:700;margin-bottom:6px;">الرقم السري (PIN)</label>
        <input id="loginPinInput" type="password" inputmode="numeric" class="input" placeholder="أدخل الرقم السري (1234 للمالك)..." style="margin-bottom:12px;" />

        <button class="btn btn-primary" style="width:100%;" id="confirmLoginBtn">دخول ▶</button>
      `;
      document.getElementById("loginModal").classList.remove("hidden");

      document.getElementById("loginEmpSelect").onchange = (e) => {
        selectedEmpId = e.target.value;
        renderLoginBox();
      };

      document.getElementById("confirmLoginBtn").onclick = () => {
        const chosenEmp = emps.find((e) => e.id === selectedEmpId);
        const branchId = document.getElementById("loginBranchSelect").value;
        const pinVal = (document.getElementById("loginPinInput").value || "").trim();

        if (!chosenEmp) return;
        if (chosenEmp.pin && pinVal !== String(chosenEmp.pin)) {
          showToast("الرقم السري (PIN) غير صحيح");
          return;
        }

        state.isLoggedIn = true;
        state.currentEmployeeId = chosenEmp.id;
        state.currentRole = chosenEmp.role === "owner" ? "owner" : "cashier";
        state.activeBranchId = branchId;

        if (!hasPerm("page_" + state.activeMainTab)) {
          state.activeMainTab = "home";
        }

        addAuditLog("تسجيل دخول", `${chosenEmp.name}`);
        saveState();
        closeLoginModal();
        pullFromFirebase(true);
        renderAll();
        showToast(`أهلاً بك ${chosenEmp.name}`);
      };
    };

    renderLoginBox();
  }

  function closeLoginModal() {
    document.getElementById("loginModal").classList.add("hidden");
  }
  function handleLogout() {
    const emp = getCurrentEmployee();
    addAuditLog("تسجيل خروج", emp ? emp.name : "");
    state.isLoggedIn = false;
    closeDrawer();
    saveState();
    renderAll();
    openLoginModal();
  }

  function openQrModal() {
    const pending = (state.qrOrders || new Array()).filter((q) => q.status === "pending");
    const box = document.getElementById("qrModalBox");
    box.innerHTML = `
      <div class="modal-header">
        <h3>📱 طلبات QR الواردة (${pending.length})</h3>
        <button class="icon-btn" onclick="window.closeQrModal()">✕</button>
      </div>
      <div style="max-height:55vh;overflow-y:auto;">
        ${
          pending.length === 0
            ? `<div style="color:var(--text-muted);text-align:center;padding:18px;">لا توجد طلبات QR جديدة حالياً</div>`
            : pending
                .map(
                  (q) => `
              <div class="buffet-item-row">
                <div>
                  <strong>${q.unitName || "طاولة"}</strong>
                  <div style="font-size:0.8rem;color:var(--text-muted);">${q.itemName || "طلب"} × ${q.qty || 1}</div>
                </div>
                <button class="btn btn-success" onclick="window.acceptQrOrder('${q.id}')">تم التسليم</button>
              </div>
            `
                )
                .join("")
        }
      </div>
      <div style="margin-top:12px;text-align:left;">
        <button class="btn" onclick="window.closeQrModal()">إغلاق</button>
      </div>
    `;
    document.getElementById("qrModal").classList.remove("hidden");
  }

  function closeQrModal() {
    document.getElementById("qrModal").classList.add("hidden");
  }

  function acceptQrOrder(qrId) {
    const order = (state.qrOrders || new Array()).find((q) => q.id === qrId);
    if (order) {
      order.status = "done";
      saveState();
      renderAll();
      openQrModal();
      showToast("تم تأكيد طلب QR");
    }
  }

  const VIEW_TITLES = {
    home: "الرئيسية",
    devices: "الأجهزة",
    tables: "الترابيزات",
    rooms: "الغرف",
    cafe: "الكافيه",
    buffet: "البوفيه والمخزون",
    shifts: "الشيفت",
    reports: "التقارير",
    audit: "سجل المراقبة",
    settings: "الإعدادات"
  };

  function renderTopAndDrawerProfile() {
    const emp = getCurrentEmployee();
    const roleLabel = isOwner() ? "المالك" : "كاشير";
    const allowedBranches = getAvailableBranchesForCurrentMode();
    if (!allowedBranches.some((b) => b.id === state.activeBranchId)) {
      state.activeBranchId = allowedBranches.at(0).id;
    }
    const branchObj = allowedBranches.find((b) => b.id === state.activeBranchId) || allowedBranches.at(0);
    const branchName = branchObj ? branchObj.name : state.profile.businessName;
    const pageTitle = VIEW_TITLES[state.activeMainTab] || "الرئيسية";

    const topTitleEl = document.getElementById("topPageBranchTitle");
    if (topTitleEl) topTitleEl.textContent = `${pageTitle} — ${branchName}`;

    const activeCount = state.units.filter((u) => Boolean(u.session)).length;
    const topCountEl = document.getElementById("activeUnitsCount");
    if (topCountEl) topCountEl.textContent = String(activeCount);

    const floatBtn = document.getElementById("floatingInvoiceBtn");
    const floatCount = document.getElementById("floatingActiveCount");
    if (floatBtn && floatCount) {
      floatCount.textContent = String(activeCount);
      if (activeCount > 0) {
        floatBtn.classList.remove("hidden");
      } else {
        floatBtn.classList.add("hidden");
      }
    }

    const drawerBranchEl = document.getElementById("activeBranchNameLabel");
    if (drawerBranchEl) drawerBranchEl.textContent = branchName;

    const drawerRoleEl = document.getElementById("activeRoleBadge");
    if (drawerRoleEl) drawerRoleEl.textContent = emp ? `${emp.name} (${roleLabel})` : roleLabel;
  }

  function renderDrawerMenu() {
    const viewToPerm = {
      home: "page_home",
      devices: "page_devices",
      tables: "page_tables",
      rooms: "page_rooms",
      cafe: "page_cafe",
      buffet: "page_buffet",
      shifts: "page_shifts",
      reports: "page_reports",
      audit: "page_audit",
      settings: "page_settings"
    };

    document.querySelectorAll(".drawer-item[data-view]").forEach((btn) => {
      const rawView = btn.dataset.view;
      const mapped = rawView.startsWith("manage_") ? rawView.replace("manage_", "") : rawView;
      const allowed = hasPerm(viewToPerm[mapped] || "page_home");
      btn.classList.toggle("active", state.activeMainTab === mapped);
      btn.classList.toggle("locked", !allowed);
    });
  }

  function switchMainTab(tabId) {
    const mapped = tabId.startsWith("manage_") ? tabId.replace("manage_", "") : tabId;
    if (!hasPerm("page_" + mapped)) {
      showToast("غير مسموح لك بفتح هذه الصفحة");
      return;
    }
    state.activeMainTab = mapped;
    closeDrawer();
    saveState();
    renderAll();
  }

  function renderAlertsAndHeader() {
    const bannerArea = document.getElementById("alertBannerArea");
    if (!bannerArea) return;

    const banners = new Array();
    const expiredFixed = state.units.filter((u) => u.session && computeSessionBreakdown(u).isExpired);
    if (expiredFixed.length > 0) {
      banners.push(`
        <div class="alert-banner warn">
          <span>⏰ انتهى الوقت المحدد لـ: <strong>${expiredFixed.map((u) => u.name).join(" ، ")}</strong></span>
          <button class="btn btn-warn" onclick="window.openSessionModal('${expiredFixed.at(0).id}')">فتح الفاتورة</button>
        </div>
      `);
    }

    const reqShift = Boolean(state.settings.shiftConfig && state.settings.shiftConfig.requireShiftEnabled);
    if (reqShift && !state.activeShift) {
      banners.push(`
        <div class="alert-banner info">
          <span>⚠️ لا يوجد شيفت مفتوح حالياً — ابدأ شيفت لتفعيل الحجز والتحصيل</span>
          <button class="btn btn-primary" onclick="window.switchMainTab('shifts')">بدء شيفت</button>
        </div>
      `);
    }

    if (isClientSubscriptionExpired()) {
      banners.push(`
        <div class="alert-banner danger">
          <span>⛔ انتهت صلاحية اشتراك العميل — تواصل مع الإدارة للتجديد</span>
        </div>
      `);
    }

    bannerArea.innerHTML = banners.join("");

    const pendingQr = (state.qrOrders || new Array()).filter((q) => q.status === "pending").length;
    const qrBtn = document.getElementById("btnQrInboxDrawer");
    const qrCountEl = document.getElementById("pendingQrCount");
    if (qrBtn && qrCountEl) {
      if (state.settings.qr.enabled) {
        qrBtn.classList.remove("hidden");
        qrCountEl.textContent = String(pendingQr);
      } else {
        qrBtn.classList.add("hidden");
      }
    }
  }
  function renderHomeView(container) {
    const busyCount = state.units.filter((u) => Boolean(u.session)).length;
    const freeCount = state.units.filter((u) => !u.session && !u.maintenance).length;
    const categories = new Array("الكل", "بلايستيشن", "بينج بونج", "بلياردو", "غرف", "كافيه");

    const filteredUnits = state.activeUnitFilter === "الكل"
      ? state.units
      : state.units.filter((u) => u.category === state.activeUnitFilter);

    const cardsHtml = filteredUnits
      .map((u) => {
        const isBusy = Boolean(u.session);
        const bd = isBusy ? computeSessionBreakdown(u) : null;
        return `
          <div class="unit-card ${isBusy ? "busy" : ""} ${u.maintenance ? "maint" : ""}"
            onclick="${isBusy ? `window.openSessionModal('${u.id}')` : `window.openStartSessionModal('${u.id}')`}">
            <div class="unit-card-top">
              <div>
                <div class="unit-name">${u.name}</div>
                <span class="unit-cat-pill">${u.category}</span>
              </div>
              <span class="status-badge ${u.maintenance ? "status-maint" : isBusy ? "status-busy" : "status-free"}">
                ${u.maintenance ? "صيانة" : isBusy ? "مشغول" : "متاح"}
              </span>
            </div>

            ${isBusy ? `
              <div class="unit-live-box">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:0.8rem;color:var(--text-muted);">${u.session.mode === "multi" ? "👥 ملتي" : "👤 سنجل"}</span>
                  <strong class="unit-clock" data-unit-clock="${u.id}">${formatClock(bd.elapsedSec)}</strong>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                  <span style="font-size:0.78rem;color:var(--text-muted);">الحساب الحالي:</span>
                  <strong style="color:#c4b5fd;" data-unit-total="${u.id}">${bd.total} ج.م</strong>
                </div>
              </div>
            ` : `
              <div style="margin-top:12px;font-size:0.82rem;color:var(--text-muted);display:flex;justify-content:space-between;">
                <span>سنجل: ${u.singleRate} ج.م</span>
                <span>ملتي: ${u.multiRate} ج.م</span>
              </div>
            `}
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="stats-strip">
        <div class="stat-pill"><span>الأجهزة النشطة</span><strong style="color:#a78bfa;">${busyCount} / ${state.units.length}</strong></div>
        <div class="stat-pill"><span>المتاح حالياً</span><strong style="color:#4ade80;">${freeCount}</strong></div>
      </div>

      <div class="filter-bar">
        ${categories
          .map(
            (cat) => `
          <button class="filter-chip ${state.activeUnitFilter === cat ? "active" : ""}"
            onclick="window.setUnitFilter('${cat}')">${cat}</button>
        `
          )
          .join("")}
      </div>

      <div class="units-grid">${cardsHtml}</div>
    `;
  }

  function setUnitFilter(cat) {
    state.activeUnitFilter = cat;
    saveState();
    renderAll();
  }

  function renderUnitsManageView(container, categoryFilter, title) {
    const canManage = hasPerm("can_manage_devices") || hasPerm("can_manage_rooms");
    const list = state.units.filter((u) => u.category === categoryFilter);

    container.innerHTML = `
      <div class="section-header">
        <h2>${title}</h2>
        ${canManage ? `<button class="btn btn-primary" onclick="window.openAddUnitModal('${categoryFilter}')">+ إضافة جديد</button>` : ""}
      </div>

      <div class="units-grid">
        ${list
          .map(
            (u) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong>${u.name}</strong>
              <span class="status-badge ${u.maintenance ? "status-maint" : u.session ? "status-busy" : "status-free"}">
                ${u.maintenance ? "صيانة" : u.session ? "مشغول" : "متاح"}
              </span>
            </div>
            <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:10px;">
              سنجل: <strong>${u.singleRate}</strong> ج.م | ملتي: <strong>${u.multiRate}</strong> ج.م | جيم: <strong>${u.gameRate || 0}</strong> ج.م
            </div>
            ${
              canManage
                ? `
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn" onclick="window.openEditUnitModal('${u.id}')">تعديل</button>
                <button class="btn" onclick="window.toggleUnitMaintenance('${u.id}')">${u.maintenance ? "إنهاء الصيانة" : "صيانة"}</button>
                <button class="btn btn-danger" onclick="window.deleteUnit('${u.id}')">حذف</button>
              </div>
            `
                : ""
            }
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  function openAddUnitModal(defaultCat) {
    const cats = new Array("بلايستيشن", "بينج بونج", "بلياردو", "غرف", "كافيه");
    openSubModal(`
      <div class="modal-header">
        <h3>إضافة وحدة جديدة</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:5px;">الاسم</label>
      <input id="newUnitName" class="input" placeholder="مثال: جهاز 4" style="margin-bottom:10px;" />
      <label style="display:block;font-weight:700;margin-bottom:5px;">القسم</label>
      <select id="newUnitCat" class="select" style="margin-bottom:10px;">
        ${cats.map((c) => `<option value="${c}" ${c === defaultCat ? "selected" : ""}>${c}</option>`).join("")}
      </select>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px;">
        <div><label style="font-size:0.78rem;">سعر السنجل</label><input id="newUnitSingle" type="number" class="input" value="10" /></div>
        <div><label style="font-size:0.78rem;">سعر الملتي</label><input id="newUnitMulti" type="number" class="input" value="20" /></div>
        <div><label style="font-size:0.78rem;">سعر الجيم</label><input id="newUnitGame" type="number" class="input" value="15" /></div>
      </div>
      <button class="btn btn-primary" style="width:100%;" id="saveNewUnitBtn">حفظ</button>
    `);

    document.getElementById("saveNewUnitBtn").onclick = () => {
      const name = (document.getElementById("newUnitName").value || "").trim();
      if (!name) return showToast("اكتب الاسم أولاً");
      state.units.push({
        id: "u-" + Date.now(),
        name,
        category: document.getElementById("newUnitCat").value,
        singleRate: Number(document.getElementById("newUnitSingle").value || 0),
        multiRate: Number(document.getElementById("newUnitMulti").value || 0),
        gameRate: Number(document.getElementById("newUnitGame").value || 0),
        maintenance: false,
        session: null
      });
      addAuditLog("إضافة جهاز/وحدة", name);
      saveState();
      closeSubModal();
      renderAll();
    };
  }
  function openEditUnitModal(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit) return;
    openSubModal(`
      <div class="modal-header">
        <h3>تعديل — ${unit.name}</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:5px;">الاسم</label>
      <input id="editUnitName" class="input" value="${unit.name}" style="margin-bottom:10px;" />
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px;">
        <div><label style="font-size:0.78rem;">سعر السنجل</label><input id="editUnitSingle" type="number" class="input" value="${unit.singleRate}" /></div>
        <div><label style="font-size:0.78rem;">سعر الملتي</label><input id="editUnitMulti" type="number" class="input" value="${unit.multiRate}" /></div>
        <div><label style="font-size:0.78rem;">سعر الجيم</label><input id="editUnitGame" type="number" class="input" value="${unit.gameRate || 0}" /></div>
      </div>
      <button class="btn btn-primary" style="width:100%;" id="saveEditUnitBtn">حفظ التعديلات</button>
    `);

    document.getElementById("saveEditUnitBtn").onclick = () => {
      const name = (document.getElementById("editUnitName").value || "").trim();
      if (!name) return;
      unit.name = name;
      unit.singleRate = Number(document.getElementById("editUnitSingle").value || 0);
      unit.multiRate = Number(document.getElementById("editUnitMulti").value || 0);
      unit.gameRate = Number(document.getElementById("editUnitGame").value || 0);
      addAuditLog("تعديل أسعار/بيانات", unit.name);
      saveState();
      closeSubModal();
      renderAll();
    };
  }

  function toggleUnitMaintenance(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || unit.session) return showToast("أغلق الجلسة النشطة أولاً");
    unit.maintenance = !unit.maintenance;
    addAuditLog("تغيير حالة الصيانة", `${unit.name} (${unit.maintenance ? "صيانة" : "متاح"})`);
    saveState();
    renderAll();
  }

  function deleteUnit(unitId) {
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || unit.session) return showToast("لا يمكن حذف وحدة عليها جلسة نشطة");
    state.units = state.units.filter((u) => u.id !== unitId);
    addAuditLog("حذف وحدة", unit.name);
    saveState();
    renderAll();
  }

  function renderBuffetView(container) {
    const canStock = hasPerm("can_manage_stock");
    const cats = new Array("الكل", "وجبات", "مشروبات", "أخرى");
    const filtered = state.buffetCatalog.filter((item) => {
      const matchCat = state.buffetCategoryFilter === "الكل" || item.category === state.buffetCategoryFilter;
      const matchQ = !state.buffetSearchQuery || item.name.includes(state.buffetSearchQuery);
      return matchCat && matchQ;
    });

    container.innerHTML = `
      <div class="section-header">
        <h2>البوفيه والمخزون</h2>
        ${canStock ? `<button class="btn btn-primary" onclick="window.openAddBuffetProductModal()">+ صنف جديد</button>` : ""}
      </div>

      <div class="filter-bar">
        ${cats
          .map(
            (c) => `
          <button class="filter-chip ${state.buffetCategoryFilter === c ? "active" : ""}"
            onclick="window.setBuffetCatFilter('${c}')">${c}</button>
        `
          )
          .join("")}
      </div>

      <div class="units-grid">
        ${filtered
          .map(
            (p) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${p.name}</strong>
              <span class="unit-cat-pill">${p.category}</span>
            </div>
            <div style="margin:8px 0;font-size:0.88rem;display:flex;justify-content:space-between;">
              <span>السعر: <strong>${p.price} ج.م</strong></span>
              <span style="color:${p.stock > 0 ? "#4ade80" : "#f87171"};">المخزون: <strong>${p.stock}</strong></span>
            </div>
            ${
              canStock
                ? `
              <div style="display:flex;gap:6px;margin-top:8px;">
                <button class="btn" onclick="window.adjustBuffetStock('${p.id}', 1)">+1 مخزون</button>
                <button class="btn" onclick="window.adjustBuffetStock('${p.id}', -1)">-1</button>
                <button class="btn btn-danger" onclick="window.deleteBuffetProduct('${p.id}')">حذف</button>
              </div>
            `
                : ""
            }
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  function setBuffetCatFilter(c) {
    state.buffetCategoryFilter = c;
    renderAll();
  }

  function adjustBuffetStock(prodId, delta) {
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod) return;
    prod.stock = Math.max(0, Number(prod.stock || 0) + delta);
    saveState();
    renderAll();
  }

  function deleteBuffetProduct(prodId) {
    state.buffetCatalog = state.buffetCatalog.filter((p) => p.id !== prodId);
    saveState();
    renderAll();
  }

  function openAddBuffetProductModal() {
    openSubModal(`
      <div class="modal-header">
        <h3>إضافة صنف للبوفيه</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:5px;">اسم الصنف</label>
      <input id="newProdName" class="input" placeholder="مثال: عصير مانجو" style="margin-bottom:10px;" />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <div><label style="font-size:0.78rem;">السعر (ج.م)</label><input id="newProdPrice" type="number" class="input" value="15" /></div>
        <div><label style="font-size:0.78rem;">الكمية بالمخزون</label><input id="newProdStock" type="number" class="input" value="10" /></div>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:5px;">القسم</label>
      <select id="newProdCat" class="select" style="margin-bottom:12px;">
        <option value="وجبات">وجبات</option>
        <option value="مشروبات">مشروبات</option>
        <option value="أخرى">أخرى</option>
      </select>
      <button class="btn btn-primary" style="width:100%;" id="saveNewProdBtn">إضافة الصنف</button>
    `);

    document.getElementById("saveNewProdBtn").onclick = () => {
      const name = (document.getElementById("newProdName").value || "").trim();
      if (!name) return showToast("اكتب اسم الصنف");
      state.buffetCatalog.push({
        id: "b-" + Date.now(),
        name,
        price: Number(document.getElementById("newProdPrice").value || 0),
        stock: Number(document.getElementById("newProdStock").value || 0),
        category: document.getElementById("newProdCat").value
      });
      addAuditLog("إضافة صنف بوفيه", name);
      saveState();
      closeSubModal();
      renderAll();
    };
  }

  function renderShiftsView(container) {
    const canClose = hasPerm("can_close_shift");
    const s = state.activeShift;
    const hideTotal = !isOwner() && state.settings.shiftConfig.hideShiftTotalFromCashier;
    const hideInvoices = !isOwner() && state.settings.shiftConfig.hideShiftInvoicesFromCashier;

    if (!s) {
      container.innerHTML = `
        <div class="section-header"><h2>إدارة الشيفتات</h2></div>
        <div class="card" style="text-align:center;padding:24px;">
          <h3 style="margin-bottom:8px;">لا يوجد شيفت مفتوح حالياً</h3>
          <p style="color:var(--text-muted);font-size:0.88rem;margin-bottom:14px;">ابدأ شيفت جديد لتسجيل الفواتير والإيرادات</p>
          <button class="btn btn-primary" onclick="window.startNewShift()">▶ بدء شيفت جديد</button>
        </div>

        <h3 style="margin:18px 0 10px;">سجل الشيفتات المغلقة</h3>
        ${renderClosedShiftsHistoryHtml()}
      `;
      return;
    }

    const totalCash = s.closedInvoices.filter((i) => i.paymentMethod === "cash").reduce((a, b) => a + b.total, 0);
    const totalInsta = s.closedInvoices.filter((i) => i.paymentMethod === "instapay").reduce((a, b) => a + b.total, 0);
    const grandTotal = totalCash + totalInsta;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>الشيفت الحالي النشط</h2>
          <div style="font-size:0.82rem;color:var(--text-muted);">بواسطة: <strong>${s.openedByName}</strong> • بدأ: ${formatTimeOnly(s.startedAt)}</div>
        </div>
        ${canClose ? `<button class="btn btn-danger" onclick="window.closeCurrentShift()">إغلاق الشيفت</button>` : ""}
      </div>

      ${
        hideTotal
          ? `<div class="card" style="margin-bottom:14px;color:var(--text-muted);">إجمالي مبيعات الشيفت مخفي عن الكاشير بواسطة المالك.</div>`
          : `
        <div class="stats-strip">
          <div class="stat-pill"><span>إجمالي الشيفت</span><strong style="color:#4ade80;">${grandTotal} ج.م</strong></div>
          <div class="stat-pill"><span>كاش</span><strong>${totalCash} ج.م</strong></div>
          <div class="stat-pill"><span>إنستاباي</span><strong>${totalInsta} ج.م</strong></div>
          <div class="stat-pill"><span>عدد الفواتير</span><strong>${s.closedInvoices.length}</strong></div>
        </div>
      `
      }

      ${
        hideInvoices
          ? `<div class="card" style="color:var(--text-muted);">قائمة فواتير الشيفت مخفية عن الكاشير.</div>`
          : `
        <h3 style="margin:12px 0 8px;">فواتير الشيفت (${s.closedInvoices.length})</h3>
        <div class="units-grid">
          ${
            s.closedInvoices.length === 0
              ? `<div style="color:var(--text-muted);">لا توجد فواتير مغلقة في هذا الشيفت بعد</div>`
              : s.closedInvoices
                  .map(
                    (inv) => `
              <div class="card">
                <div style="display:flex;justify-content:space-between;">
                  <strong>${inv.unitName} (${inv.id})</strong>
                  <strong style="color:#c4b5fd;">${inv.total} ج.م</strong>
                </div>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">
                  ${formatTimeOnly(inv.closedAt)} • ${inv.paymentMethod === "instapay" ? "إنستاباي" : "كاش"}
                </div>
              </div>
            `
                  )
                  .join("")
          }
        </div>
      `
      }
    `;
  }

  function renderClosedShiftsHistoryHtml() {
    if (!state.closedShiftsHistory || state.closedShiftsHistory.length === 0) {
      return `<div style="color:var(--text-muted);font-size:0.86rem;">لا يوجد سجل شيفتات سابقة</div>`;
    }
    return `
      <div class="units-grid">
        ${state.closedShiftsHistory
          .slice(0, 20)
          .map(
            (sh) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;">
              <strong>${sh.openedByName}</strong>
              <strong style="color:#4ade80;">${sh.grandTotal} ج.م</strong>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">
              ${sh.dateIso} • فواتير: ${sh.invoicesCount} (كاش: ${sh.cashTotal} | إنستاباي: ${sh.instapayTotal})
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  function startNewShift() {
    if (state.activeShift) return;
    const emp = getCurrentEmployee();
    state.activeShift = {
      id: "SHF-" + Date.now(),
      openedByEmpId: emp ? emp.id : "emp-owner",
      openedByName: emp ? emp.name : "المالك",
      startedAt: Date.now(),
      closedInvoices: new Array(),
      cancelledSessions: new Array()
    };
    addAuditLog("بدء شيفت", state.activeShift.openedByName);
    saveState();
    renderAll();
    showToast("تم بدء الشيفت بنجاح");
  }

  function closeCurrentShift() {
    if (!state.activeShift) return;
    const busy = state.units.some((u) => Boolean(u.session));
    if (busy) {
      showToast("يوجد أجهزة مشغولة حالياً — أغلق كل الجلسات قبل إنهاء الشيفت");
      return;
    }
    const s = state.activeShift;
    const cashTotal = s.closedInvoices.filter((i) => i.paymentMethod === "cash").reduce((a, b) => a + b.total, 0);
    const instapayTotal = s.closedInvoices.filter((i) => i.paymentMethod === "instapay").reduce((a, b) => a + b.total, 0);

    state.closedShiftsHistory.unshift({
      id: s.id,
      openedByName: s.openedByName,
      startedAt: s.startedAt,
      closedAt: Date.now(),
      dateIso: new Date().toISOString().slice(0, 10),
      invoicesCount: s.closedInvoices.length,
      cashTotal,
      instapayTotal,
      grandTotal: cashTotal + instapayTotal,
      closedInvoices: s.closedInvoices
    });

    addAuditLog("إغلاق شيفت", `${s.openedByName} — الإجمالي ${cashTotal + instapayTotal} ج.م`);
    state.activeShift = null;
    saveState();
    renderAll();
    showToast("تم إغلاق الشيفت وترحيله للسجل");
  }

  function getAllHistoricalInvoices() {
    const activeInvs = state.activeShift ? state.activeShift.closedInvoices || new Array() : new Array();
    const unshifted = state.unshiftedInvoices || new Array();
    const closedShiftInvs = (state.closedShiftsHistory || new Array()).flatMap((sh) => sh.closedInvoices || new Array());
    return new Array(...activeInvs, ...unshifted, ...closedShiftInvs);
  }

  function renderReportsView(container) {
    if (!hasPerm("can_view_financials") && !isOwner()) {
      container.innerHTML = `<div class="card">غير مصرح بعرض التقارير المالية</div>`;
      return;
    }

    const allInvs = getAllHistoricalInvoices();
    const selDate = state.reportSelectedDate || new Date().toISOString().slice(0, 10);
    const filtered = allInvs.filter((inv) => inv.dateIso === selDate);

    const totalRev = filtered.reduce((a, b) => a + Number(b.total || 0), 0);
    const cashRev = filtered.filter((i) => i.paymentMethod === "cash").reduce((a, b) => a + Number(b.total || 0), 0);
    const instaRev = filtered.filter((i) => i.paymentMethod === "instapay").reduce((a, b) => a + Number(b.total || 0), 0);

    container.innerHTML = `
      <div class="section-header">
        <h2>التقارير المالية</h2>
        <input type="date" id="reportDateInput" class="input" style="width:auto;" value="${selDate}" />
      </div>

      <div class="stats-strip">
        <div class="stat-pill"><span>إجمالي اليوم</span><strong style="color:#4ade80;">${totalRev} ج.م</strong></div>
        <div class="stat-pill"><span>كاش</span><strong>${cashRev} ج.م</strong></div>
        <div class="stat-pill"><span>إنستاباي</span><strong>${instaRev} ج.م</strong></div>
        <div class="stat-pill"><span>الفواتير</span><strong>${filtered.length}</strong></div>
      </div>

      <div class="units-grid">
        ${
          filtered.length === 0
            ? `<div style="color:var(--text-muted);">لا توجد فواتير مسجلة في هذا التاريخ</div>`
            : filtered
                .map(
                  (inv) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;">
                <strong>${inv.unitName} (${inv.id})</strong>
                <strong style="color:#c4b5fd;">${inv.total} ج.م</strong>
              </div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">
                وقت: ${inv.timeCost} ج.م • بوفيه: ${inv.buffetCost} ج.م • ${inv.paymentMethod === "instapay" ? "إنستاباي" : "كاش"}
              </div>
            </div>
          `
                )
                .join("")
        }
      </div>
    `;

    document.getElementById("reportDateInput").onchange = (e) => {
      state.reportSelectedDate = e.target.value;
      renderAll();
    };
  }

  function renderAuditView(container) {
    container.innerHTML = `
      <div class="section-header">
        <h2>سجل المراقبة</h2>
        ${isOwner() ? `<button class="btn btn-danger" onclick="window.clearAuditLogs()">مسح السجل</button>` : ""}
      </div>
      <div class="units-grid">
        ${
          state.auditLogs.length === 0
            ? `<div style="color:var(--text-muted);">لا توجد حركات مسجلة</div>`
            : state.auditLogs
                .slice(0, 80)
                .map(
                  (l) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;font-size:0.84rem;">
                <strong>${l.action}</strong>
                <span style="color:var(--text-muted);">${l.time}</span>
              </div>
              <div style="font-size:0.8rem;color:#c4b5fd;margin-top:3px;">${l.details}</div>
              <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">بواسطة: ${l.role}</div>
            </div>
          `
                )
                .join("")
        }
      </div>
    `;
  }

  function clearAuditLogs() {
    state.auditLogs = new Array();
    saveState();
    renderAll();
  }
  function renderSettingsView(container) {
    if (!isOwner() && !hasPerm("page_settings")) {
      container.innerHTML = `<div class="card">غير مصرح بالدخول للإعدادات</div>`;
      return;
    }

    const tabs = new Array(
      { id: "profile", label: "المكان والفروع" },
      { id: "billing", label: "الحساب والوقت" },
      { id: "employees", label: "الموظفين والصلاحيات" },
      { id: "appearance", label: "المظهر" }
    );

    const st = state.activeSettingsTab || "profile";
    let bodyHtml = "";

    if (st === "profile") {
      bodyHtml = `
        <div class="card" style="margin-bottom:12px;">
          <h3 style="margin-bottom:10px;">بيانات المكان</h3>
          <label style="display:block;font-size:0.82rem;margin-bottom:4px;">اسم المكان / المحل</label>
          <input id="setBizName" class="input" value="${state.profile.businessName}" style="margin-bottom:10px;" />
          <label style="display:block;font-size:0.82rem;margin-bottom:4px;">اسم المالك</label>
          <input id="setOwnerName" class="input" value="${state.profile.ownerName}" style="margin-bottom:10px;" />
          <button class="btn btn-primary" id="saveProfileBtn">حفظ البيانات</button>
        </div>

        <div class="card">
          <h3 style="margin-bottom:10px;">أسماء الفروع</h3>
          ${state.branches
            .map(
              (b, idx) => `
            <div style="display:flex;gap:8px;margin-bottom:8px;align-items:center;">
              <span style="min-width:60px;font-size:0.82rem;">فرع ${idx + 1}:</span>
              <input class="input branch-name-inp" data-br-id="${b.id}" value="${b.name}" />
            </div>
          `
            )
            .join("")}
          <button class="btn btn-primary" id="saveBranchesBtn" style="margin-top:6px;">حفظ أسماء الفروع</button>
        </div>
      `;
    } else if (st === "billing") {
      const b = state.settings.billing;
      const sh = state.settings.shiftConfig;
      bodyHtml = `
        <div class="card">
          <h3 style="margin-bottom:10px;">إعدادات الحساب والشيفت</h3>
          <div class="setting-row">
            <div><div class="setting-title">تقريب الحساب لأقرب 5 جنيه</div></div>
            <label class="switch"><input type="checkbox" id="chkRoundFive" ${b.roundToFive ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">تفعيل التسعير بالجيم (Game)</div></div>
            <label class="switch"><input type="checkbox" id="chkGamePrice" ${b.gamePricingEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">السماح بالخصم في الفاتورة</div></div>
            <label class="switch"><input type="checkbox" id="chkAllowDisc" ${b.allowDiscount ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">تفعيل الدفع المقدم (حاسب مقدماً)</div></div>
            <label class="switch"><input type="checkbox" id="chkPrepaid" ${b.prepaidEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">إلزام فتح شيفت قبل العمل</div></div>
            <label class="switch"><input type="checkbox" id="chkReqShift" ${sh.requireShiftEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">إخفاء إجمالي الشيفت عن الكاشير</div></div>
            <label class="switch"><input type="checkbox" id="chkHideShiftTot" ${sh.hideShiftTotalFromCashier ? "checked" : ""} /><span class="slider"></span></label>
          </div>
        </div>
      `;
    } else if (st === "employees") {
      bodyHtml = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h3>الموظفين وأرقام الدخول (PIN)</h3>
            <button class="btn btn-primary" onclick="window.openAddEmployeeModal()">+ موظف</button>
          </div>
          ${state.employees
            .map(
              (emp) => `
            <div class="buffet-item-row">
              <div>
                <strong>${emp.name}</strong>
                <div style="font-size:0.78rem;color:var(--text-muted);">${emp.role === "owner" ? "المالك" : "كاشير"} • PIN: ${emp.pin}</div>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn" onclick="window.openEditEmpPinModal('${emp.id}')">تغيير PIN</button>
                ${emp.role !== "owner" ? `<button class="btn btn-danger" onclick="window.deleteEmployee('${emp.id}')">حذف</button>` : ""}
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    } else if (st === "appearance") {
      bodyHtml = `
        <div class="card">
          <h3 style="margin-bottom:10px;">اختر لون النظام</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;">
            ${THEME_PRESETS.map(
              (t) => `
              <button class="btn ${state.appearance.themeId === t.id ? "btn-primary" : ""}"
                onclick="window.selectThemePreset('${t.id}')">
                <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${t.primary};margin-left:6px;"></span>
                ${t.name}
              </button>
            `
            ).join("")}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="section-header"><h2>الإعدادات</h2></div>
      <div class="filter-bar">
        ${tabs
          .map(
            (t) => `
          <button class="filter-chip ${st === t.id ? "active" : ""}"
            onclick="window.setSettingsTab('${t.id}')">${t.label}</button>
        `
          )
          .join("")}
      </div>
      ${bodyHtml}
    `;

    bindSettingsEvents();
  }
  function bindSettingsEvents() {
    const saveProf = document.getElementById("saveProfileBtn");
    if (saveProf) {
      saveProf.onclick = () => {
        state.profile.businessName = (document.getElementById("setBizName").value || "").trim() || state.profile.businessName;
        state.profile.ownerName = (document.getElementById("setOwnerName").value || "").trim() || state.profile.ownerName;
        saveState();
        renderAll();
        showToast("تم حفظ بيانات المكان");
      };
    }

    const saveBr = document.getElementById("saveBranchesBtn");
    if (saveBr) {
      saveBr.onclick = () => {
        document.querySelectorAll(".branch-name-inp").forEach((inp) => {
          const br = state.branches.find((b) => b.id === inp.dataset.brId);
          if (br && inp.value.trim()) br.name = inp.value.trim();
        });
        saveState();
        renderAll();
        showToast("تم حفظ أسماء الفروع");
      };
    }

    const bindChk = (id, obj, key) => {
      const el = document.getElementById(id);
      if (el) {
        el.onchange = (e) => {
          obj[key] = e.target.checked;
          saveState();
          renderAll();
        };
      }
    };

    bindChk("chkRoundFive", state.settings.billing, "roundToFive");
    bindChk("chkGamePrice", state.settings.billing, "gamePricingEnabled");
    bindChk("chkAllowDisc", state.settings.billing, "allowDiscount");
    bindChk("chkPrepaid", state.settings.billing, "prepaidEnabled");
    bindChk("chkReqShift", state.settings.shiftConfig, "requireShiftEnabled");
    bindChk("chkHideShiftTot", state.settings.shiftConfig, "hideShiftTotalFromCashier");
  }

  function setSettingsTab(tabId) {
    state.activeSettingsTab = tabId;
    renderAll();
  }

  function selectThemePreset(themeId) {
    const preset = THEME_PRESETS.find((t) => t.id === themeId);
    if (!preset) return;
    state.appearance.themeId = preset.id;
    state.appearance.primaryColor = preset.primary;
    state.appearance.primaryHoverColor = preset.hover;
    state.appearance.bgMain = preset.bgMain;
    state.appearance.bgSurface = preset.bgSurface;
    state.appearance.bgCard = preset.bgCard;
    state.appearance.bgInput = preset.bgInput;
    saveState();
    renderAll();
  }

  function openAddEmployeeModal() {
    openSubModal(`
      <div class="modal-header">
        <h3>إضافة كاشير جديد</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:5px;">اسم الموظف</label>
      <input id="newEmpName" class="input" placeholder="مثال: أحمد كاشير" style="margin-bottom:10px;" />
      <label style="display:block;font-weight:700;margin-bottom:5px;">الرقم السري (PIN)</label>
      <input id="newEmpPin" type="text" inputmode="numeric" class="input" value="1111" style="margin-bottom:12px;" />
      <button class="btn btn-primary" style="width:100%;" id="saveNewEmpBtn">إضافة</button>
    `);

    document.getElementById("saveNewEmpBtn").onclick = () => {
      const name = (document.getElementById("newEmpName").value || "").trim();
      const pin = (document.getElementById("newEmpPin").value || "").trim() || "0000";
      if (!name) return showToast("اكتب اسم الموظف");
      state.employees.push({
        id: "emp-" + Date.now(),
        name,
        role: "cashier",
        pin,
        permissions: { ...DEFAULT_PERMISSIONS }
      });
      addAuditLog("إضافة موظف", name);
      saveState();
      closeSubModal();
      renderAll();
    };
  }

  function openEditEmpPinModal(empId) {
    const emp = state.employees.find((e) => e.id === empId);
    if (!emp) return;
    openSubModal(`
      <div class="modal-header">
        <h3>تغيير PIN — ${emp.name}</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <input id="editEmpPinInput" type="text" inputmode="numeric" class="input" value="${emp.pin}" style="margin-bottom:12px;" />
      <button class="btn btn-primary" style="width:100%;" id="saveEditEmpPinBtn">حفظ الرقم السري</button>
    `);
    document.getElementById("saveEditEmpPinBtn").onclick = () => {
      const pin = (document.getElementById("editEmpPinInput").value || "").trim();
      if (!pin) return;
      emp.pin = pin;
      saveState();
      closeSubModal();
      renderAll();
      showToast("تم تحديث الرقم السري");
    };
  }

  function deleteEmployee(empId) {
    state.employees = state.employees.filter((e) => e.id !== empId);
    saveState();
    renderAll();
  }

  function renderMainContent() {
    const container = document.getElementById("mainContent");
    if (!container) return;

    switch (state.activeMainTab) {
      case "home":
        renderHomeView(container);
        break;
      case "devices":
        renderUnitsManageView(container, "بلايستيشن", "إدارة أجهزة البلايستيشن");
        break;
      case "tables":
        renderUnitsManageView(container, "بينج بونج", "إدارة الترابيزات");
        break;
      case "rooms":
        renderUnitsManageView(container, "غرف", "إدارة الغرف");
        break;
      case "cafe":
        renderUnitsManageView(container, "كافيه", "طاولات الكافيه");
        break;
      case "buffet":
        renderBuffetView(container);
        break;
      case "shifts":
        renderShiftsView(container);
        break;
      case "reports":
        renderReportsView(container);
        break;
      case "audit":
        renderAuditView(container);
        break;
      case "settings":
        renderSettingsView(container);
        break;
      default:
        renderHomeView(container);
    }
  }

  function renderAll() {
    applyThemeAndWallpaper();
    renderTopAndDrawerProfile();
    renderDrawerMenu();
    renderAlertsAndHeader();
    renderMainContent();
  }

  setInterval(() => {
    const now = Date.now();
    state.units.forEach((u) => {
      if (!u.session) return;
      const bd = computeSessionBreakdown(u, now);
      const clk = document.querySelector(`[data-unit-clock="${u.id}"]`);
      const tot = document.querySelector(`[data-unit-total="${u.id}"]`);
      if (clk) clk.textContent = formatClock(bd.elapsedSec);
      if (tot) tot.textContent = `${bd.total} ج.م`;

      if (state.activeSessionUnitId === u.id) {
        const mClk = document.getElementById("liveModalClock");
        const mTot = document.getElementById("liveModalTotalBadge");
        const mRem = document.getElementById("liveModalRemainingBadge");
        if (mClk) mClk.textContent = formatClock(bd.elapsedSec);
        if (mTot) mTot.textContent = `${bd.total} ج.م`;
        if (mRem) mRem.textContent = `${bd.remainingDue} ج.م`;
      }
    });
  }, 1000);

  Object.assign(window, {
    openDrawer,
    closeDrawer,
    switchMainTab,
    setUnitFilter,
    openStartSessionModal,
    closeStartSessionModal,
    setStartDraftField,
    confirmStartSessionFromModal,
    openSessionModal,
    closeSessionModal,
    switchSessionMode,
    addGameToSession,
    openExtendTimeDialog,
    openTransferDialog,
    openChangeTimeDialog,
    openAddBuffetModal,
    closeAddBuffetModal,
    addBuffetItemToSession,
    changeSessionBuffetQty,
    removeSessionBuffetItem,
    setPaymentMethod,
    confirmPaymentAndClose,
    cancelSession,
    openCurrentInvoiceModal,
    closeCurrentInvoiceModal,
    closeSubModal,
    openLoginModal,
    closeLoginModal,
    handleLogout,
    openQrModal,
    closeQrModal,
    acceptQrOrder,
    openAddUnitModal,
    openEditUnitModal,
    toggleUnitMaintenance,
    deleteUnit,
    setBuffetCatFilter,
    adjustBuffetStock,
    deleteBuffetProduct,
    openAddBuffetProductModal,
    startNewShift,
    closeCurrentShift,
    clearAuditLogs,
    setSettingsTab,
    selectThemePreset,
    openAddEmployeeModal,
    openEditEmpPinModal,
    deleteEmployee
  });

  document.getElementById("btnMenuDrawer")?.addEventListener("click", openDrawer);
  document.getElementById("btnCloseDrawer")?.addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);
  document.getElementById("btnRefreshApp")?.addEventListener("click", () => {
    pullFromFirebase(true);
    renderAll();
    showToast("تم التحديث");
  });
  document.getElementById("btnSwitchBranchModal")?.addEventListener("click", () => {
    closeDrawer();
    openLoginModal();
  });
  document.getElementById("btnLogoutSystem")?.addEventListener("click", handleLogout);
  document.getElementById("btnQrInboxDrawer")?.addEventListener("click", () => {
    closeDrawer();
    openQrModal();
  });
  document.getElementById("floatingInvoiceBtn")?.addEventListener("click", () => {
    const firstBusy = state.units.find((u) => Boolean(u.session));
    if (firstBusy) openSessionModal(firstBusy.id);
  });

  document.querySelectorAll(".drawer-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.filter) state.activeUnitFilter = btn.dataset.filter;
      switchMainTab(btn.dataset.view);
    });
  });

  renderAll();
  if (!state.isLoggedIn) {
    openLoginModal();
  }
})();
