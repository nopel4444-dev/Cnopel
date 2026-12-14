(() => {
  const STORAGE_KEY = "CNOPEL_SYSTEM_STATE_V2";

  const THEME_PRESETS = [
    { id: "royal-purple", name: "بنفسجي ملكي", primary: "#7c3aed", hover: "#6d28d9" },
    { id: "ocean-blue", name: "أزرق محيطي", primary: "#2563eb", hover: "#1d4ed8" },
    { id: "emerald-mint", name: "أخضر زمردي", primary: "#059669", hover: "#047857" },
    { id: "crimson-red", name: "أحمر قرمزي", primary: "#dc2626", hover: "#b91c1c" },
    { id: "amber-gold", name: "ذهبي عنبر", primary: "#d97706", hover: "#b45309" },
    { id: "cyan-neon", name: "سماوي عصري", primary: "#0891b2", hover: "#0e7490" }
  ];

  // حساب نهاية الشهر الفعلي بالأيام (28 / 30 / 31)
  function getEndOfCurrentMonthTimestamp(fromTs = Date.now()) {
    const d = new Date(fromTs);
    return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
  }

  function addThirtyDaysTimestamp(fromTs = Date.now()) {
    return fromTs + 30 * 24 * 60 * 60 * 1000;
  }

  const DEFAULT_STATE = {
    // وضع النسخة: "owner_system" (نسختك الخاصة مدى الحياة) أو "client_license" (نسخة مباعة لعميل باشتراك وفروع محددة)
    editionMode: "owner_system",
    currentRole: "owner", // "owner" | "cashier"
    activeMainTab: "home",
    activeUnitFilter: "الكل",
    activeSettingsTab: "permissions",
    buffetCategoryFilter: "الكل",
    buffetSearchQuery: "",
    activeSessionUnitId: null,
    selectedPaymentMethod: "cash", // "cash" | "instapay"
    activeBranchId: "br-1",

    // حتى 4 فروع كحد أقصى
    branches: [
      { id: "br-1", name: "الفرع الأول (Ozil PS 2)", unlockedForClient: true },
      { id: "br-2", name: "الفرع الثاني", unlockedForClient: false },
      { id: "br-3", name: "الفرع الثالث", unlockedForClient: false },
      { id: "br-4", name: "الفرع الرابع", unlockedForClient: false }
    ],

    // إعدادات الاشتراك للعملاء (النسخة الخاصة بالمالك لا تُقفل أبداً)
    subscription: {
      enabledForClient: false,
      billingCycle: "30_days", // "30_days" | "calendar_month"
      expiresAt: addThirtyDaysTimestamp(Date.now())
    },

    // مظهر التطبيق والألوان والخلفيات
    appearance: {
      themeId: "royal-purple",
      primaryColor: "#7c3aed",
      primaryHoverColor: "#6d28d9",
      // صورة الخلفية تظهر عند المالك والكاشير في نسختك فقط ولا تنتقل للعملاء
      ownerOnlyWallpaperDataUrl: "",
      ownerOnlyWallpaperEnabled: false
    },

    settings: {
      permissions: {
        page_home: true,
        page_buffet: true,
        page_shifts: true,
        page_audit: false,
        page_settings: false,
        can_start_session: true,
        can_transfer_session: true,
        can_change_time: true,
        can_pause_session: true,
        can_switch_mode: true,
        can_add_game: true,
        can_add_buffet: true,
        can_modify_buffet: false,
        can_discount: false,
        can_cancel_session: false,
        can_close_shift: false
      },
      billing: {
        roundToFive: false,
        allowOvertimeOnFixed: false,
        allowDiscount: true,
        prepaidEnabled: true,
        gamePricingEnabled: true
      },
      qr: {
        enabled: true
      },
      invoice: {
        customEnabled: false,
        shopName: "C.Nopel Lounge",
        invoiceFooterNote: "شكراً لزيارتكم — نتمنى لكم وقتاً ممتعاً"
      },
      venue: {
        visibilityEnabled: false,
        venueName: "C.Nopel",
        address: "",
        storeOrMapUrl: ""
      }
    },

    units: [
      { id: "ps-1", name: "جهاز 1", category: "بلايستيشن", singleRate: 10, multiRate: 20, gameRate: 15, session: null },
      { id: "ps-2", name: "جهاز 2", category: "بلايستيشن", singleRate: 10, multiRate: 20, gameRate: 15, session: null },
      { id: "ps-3", name: "جهاز 3", category: "بلايستيشن", singleRate: 12, multiRate: 24, gameRate: 15, session: null },
      { id: "pp-1", name: "بينج بونج", category: "بينج بونج", singleRate: 0, multiRate: 0, gameRate: 25, session: null },
      { id: "pp-2", name: "اندومي ومشاريب بدون اجهزة", category: "بينج بونج", singleRate: 0, multiRate: 0, gameRate: 0, session: null },
      { id: "pp-3", name: "كارت النت", category: "بينج بونج", singleRate: 0, multiRate: 0, gameRate: 10, session: null },
      { id: "bl-1", name: "بلياردو 1", category: "بلياردو", singleRate: 30, multiRate: 30, gameRate: 20, session: null },
      { id: "rm-1", name: "غرفة VIP 1", category: "غرف", singleRate: 40, multiRate: 60, gameRate: 30, session: null },
      { id: "cf-1", name: "طاولة كافيه 1", category: "كافيه", singleRate: 0, multiRate: 0, gameRate: 0, session: null }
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
    currentShift: {
      openedAt: Date.now(),
      openedBy: "owner",
      closedInvoices: [],
      cancelledSessions: []
    },
    closedShiftsHistory: [],
    auditLogs: []
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        branches: Array.isArray(parsed.branches) && parsed.branches.length > 0
          ? parsed.branches.slice(0, 4)
          : structuredClone(DEFAULT_STATE.branches),
        subscription: {
          ...structuredClone(DEFAULT_STATE.subscription),
          ...(parsed.subscription || {})
        },
        appearance: {
          ...structuredClone(DEFAULT_STATE.appearance),
          ...(parsed.appearance || {})
        },
        settings: {
          ...structuredClone(DEFAULT_STATE.settings),
          ...(parsed.settings || {}),
          permissions: {
            ...structuredClone(DEFAULT_STATE.settings.permissions),
            ...((parsed.settings && parsed.settings.permissions) || {})
          },
          billing: {
            ...structuredClone(DEFAULT_STATE.settings.billing),
            ...((parsed.settings && parsed.settings.billing) || {})
          },
          qr: {
            ...structuredClone(DEFAULT_STATE.settings.qr),
            ...((parsed.settings && parsed.settings.qr) || {})
          },
          invoice: {
            ...structuredClone(DEFAULT_STATE.settings.invoice),
            ...((parsed.settings && parsed.settings.invoice) || {})
          },
          venue: {
            ...structuredClone(DEFAULT_STATE.settings.venue),
            ...((parsed.settings && parsed.settings.venue) || {})
          }
        }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function isOwner() {
    return state.currentRole === "owner";
  }

  function hasPerm(permKey) {
    if (isOwner()) return true;
    return Boolean(state.settings.permissions[permKey]);
  }

  // نسخة المالك لا تُقفل أبداً، بينما نسخة العميل تُقفل إذا انتهت مدة الاشتراك ولم يتم التجديد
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

    // الخلفية تظهر عند المالك والكاشير في نسختك فقط ولا تظهر في نسخ العملاء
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

  function addAuditLog(action, details) {
    state.auditLogs.unshift({
      id: "log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      time: new Date().toLocaleTimeString("ar-EG"),
      role: state.currentRole === "owner" ? "المالك" : "الكاشير",
      action,
      details
    });
    if (state.auditLogs.length > 200) state.auditLogs.length = 200;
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
    if (!state.settings.billing.roundToFive) {
      return Number(amount.toFixed(2));
    }
    return Math.ceil(amount / 5) * 5;
  }

  function getRateForMode(unit, mode) {
    if (mode === "multi") return Number(unit.multiRate || 0);
    return Number(unit.singleRate || 0);
  }

  function computeSessionBreakdown(unit, nowTs = Date.now()) {
    const s = unit.session;
    if (!s) {
      return {
        elapsedSec: 0,
        billableSec: 0,
        isFixed: false,
        fixedSec: 0,
        isExpired: false,
        timeCost: 0,
        gameCount: 0,
        gameCost: 0,
        buffetCost: 0,
        discount: 0,
        subtotal: 0,
        total: 0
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
      if (ratePerHour > 0) {
        rawTimeCost += (durSec / 3600) * ratePerHour;
      }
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
    const discount = Number(s.discount || 0);
    const subtotal = timeCost + gameCost + buffetCost;
    const total = Math.max(0, subtotal - discount);

    return {
      elapsedSec: rawElapsedSec,
      billableSec: billableTotalSec,
      isFixed,
      fixedSec,
      isExpired,
      timeCost,
      gameCount,
      gameCost,
      buffetCost,
      discount,
      subtotal,
      total
    };
  }

  function startSession(unitId, options = {}) {
    if (isClientSubscriptionExpired()) {
      showToast("انتهت فترة الاشتراك — يرجى التجديد للمتابعة");
      return;
    }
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
      segments: [{ mode: initialMode, at: now, pausedSec: 0 }]
    };

    addAuditLog("بدء جلسة", `${unit.name} (${initialMode === "multi" ? "ملتي" : "سنجل"})`);
    saveState();
    renderAll();
    openSessionModal(unit.id);
  }

  function switchSessionMode(unitId, newMode) {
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
    if (!hasPerm("can_transfer_session")) {
      showToast("غير مسموح للكاشير بنقل الحجز");
      return;
    }
    const sourceUnit = state.units.find((u) => u.id === unitId);
    if (!sourceUnit || !sourceUnit.session) return;

    const freeUnits = state.units.filter((u) => !u.session && u.id !== unitId);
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
      <p style="margin-bottom:10px;font-size:0.9rem;">
        نقل الجلسة من <strong>${sourceUnit.name}</strong> (المدة: ${formatClock(bd.elapsedSec)} — الإجمالي الحالي: <strong>${bd.total} ج.م</strong>).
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
    if (!hasPerm("can_change_time")) {
      showToast("غير مسموح للكاشير بتغيير الوقت");
      return;
    }
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;
    const s = unit.session;

    openSubModal(`
      <div class="modal-header">
        <h3>تغيير الوقت — ${unit.name}</h3>
        <button class="icon-btn" onclick="window.closeSubModal()">✕</button>
      </div>
      <label style="display:block;font-weight:700;margin-bottom:6px;">نوع الوقت</label>
      <select id="changeTimeType" class="select" style="margin-bottom:10px;">
        <option value="open" ${s.timeType === "open" ? "selected" : ""}>وقت مفتوح</option>
        <option value="fixed" ${s.timeType === "fixed" ? "selected" : ""}>وقت محدد (بالدقائق)</option>
      </select>
      <div id="fixedMinutesBox" class="${s.timeType === "fixed" ? "" : "hidden"}" style="margin-bottom:12px;">
        <label style="display:block;font-weight:700;margin-bottom:6px;">المدة المحددة (دقيقة)</label>
        <input id="changeFixedMinutes" type="number" min="5" step="5" class="input" value="${s.fixedMinutes || 60}" />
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
      if (item.qty <= 0) {
        unit.session.buffetItems.splice(idx, 1);
      }
    }

    addAuditLog("تعديل كمية بوفيه", `${item.name} في ${unit.name} (${delta > 0 ? "+1" : "-1"})`);
    saveState();
    renderAll();
    if (state.activeSessionUnitId === unitId) openSessionModal(unitId);
  }

  function removeSessionBuffetItem(unitId, itemId) {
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
    const unit = state.units.find((u) => u.id === unitId);
    if (!unit || !unit.session) return;

    const bd = computeSessionBreakdown(unit);
    const inv = {
      id: "INV-" + Date.now().toString().slice(-6),
      unitName: unit.name,
      category: unit.category,
      mode: unit.session.mode,
      startedAt: unit.session.startedAt,
      closedAt: Date.now(),
      timeCost: bd.timeCost,
      gameCount: bd.gameCount,
      gameCost: bd.gameCost,
      buffetCost: bd.buffetCost,
      buffetItems: structuredClone(unit.session.buffetItems || []),
      discount: bd.discount,
      total: bd.total,
      paymentMethod: state.selectedPaymentMethod
    };

    state.currentShift.closedInvoices.unshift(inv);
    addAuditLog(
      "تأكيد الدفع وإغلاق",
      `${unit.name} — الإجمالي ${inv.total} ج.م (${inv.paymentMethod === "instapay" ? "إنستاباي" : "كاش"})`
    );
    unit.session = null;
    state.activeSessionUnitId = null;
    saveState();
    closeSessionModal();
    renderAll();
    showToast(`تم تحصيل ${inv.total} ج.م وإغلاق ${unit.name}`);
  }

  function cancelSession(unitId) {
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
    state.currentShift.cancelledSessions.unshift({
      id: "CNL-" + Date.now().toString().slice(-6),
      unitName: unit.name,
      cancelledAt: Date.now(),
      estimatedAmount: bd.total
    });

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
        ? `<div style="color:var(--text-muted);font-size:0.88rem;padding:8px 0;">لا يوجد بوفيه بعد</div>`
        : s.buffetItems
            .map((item) => {
              const lineTotal = item.price * item.qty;
              return `
                <div class="buffet-item-row">
                  <div>
                    <strong>${item.name}</strong>
                    <div style="font-size:0.8rem;color:var(--text-muted);">${item.qty} × ${item.price} ج.م = ${lineTotal} ج.م</div>
                  </div>
                  <div class="qty-controls">
                    <button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', 1)">+</button>
                    ${
                      item.qty > 1
                        ? `<button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.changeSessionBuffetQty('${unit.id}', '${item.id}', -1)">-</button>`
                        : `<button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.removeSessionBuffetItem('${unit.id}', '${item.id}')">✕</button>`
                    }
                    ${
                      item.qty > 1
                        ? `<button class="mini-btn ${canModBuffet ? "" : "btn-disabled"}" onclick="window.removeSessionBuffetItem('${unit.id}', '${item.id}')">✕</button>`
                        : ""
                    }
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
            <div style="font-size:0.82rem;color:var(--text-muted);">
              عدد الألعاب: <strong>${bd.gameCount}</strong> — إجمالي الجيم: <strong>${bd.gameCost} ج.م</strong>
            </div>
          </div>
          <div class="qty-controls">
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

    const box = document.getElementById("sessionModalBox");
    box.innerHTML = `
      <div class="modal-header">
        <div>
          <div style="font-size:0.82rem;color:var(--text-muted);">الفاتورة</div>
          <h2 style="font-size:1.25rem;">${unit.name}</h2>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:2px;">
            بدأ الساعة ${formatTimeOnly(s.startedAt)}
            ${s.paused ? ` • <span style="color:#fde68a;">متوقف مؤقتاً</span>` : ""}
            ${bd.isFixed ? ` • <span style="color:#c4b5fd;">وقت محدد (${s.fixedMinutes} د)</span>` : ""}
          </div>
        </div>
        <div style="text-align:left;">
          <div id="liveModalClock" style="font-size:1.35rem;font-weight:800;font-variant-numeric:tabular-nums;">${formatClock(bd.elapsedSec)}</div>
          <span class="status-tag active">${s.mode === "multi" ? "ملتي" : "سنجل"}</span>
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
          style="width:100%;margin-top:10px;" onclick="window.openAddBuffetModal('${unit.id}')">
          + أضف بوفيه
        </button>
      </div>

      <div class="invoice-summary-box">
        <div class="summary-line" style="cursor:pointer;" onclick="window.openCurrentInvoiceModal('${unit.id}')">
          <strong>عرض الفاتورة الحالية</strong>
          <strong style="color:#c4b5fd;" id="liveModalTotalBadge">${bd.total} ج.م</strong>
        </div>
        <div class="pay-method-grid" style="margin-top:10px;margin-bottom:0;">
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
        ? `<div style="color:var(--text-muted);font-size:0.88rem;">لا يوجد بوفيه مضاف</div>`
        : s.buffetItems
            .map(
              (item) => `
              <div class="buffet-item-row">
                <div><strong>${item.name}</strong> × ${item.qty}</div>
                <div style="display:flex;align-items:center;gap:8px;">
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
          <div style="font-size:0.84rem;color:var(--text-muted);">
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
        <div class="summary-line">
          <span>اللعب</span>
          <strong>${bd.timeCost + bd.gameCost} ج.م</strong>
        </div>
        <div class="summary-line">
          <span>البوفيه</span>
          <strong>${bd.buffetCost} ج.م</strong>
        </div>
        <div class="summary-line total">
          <span>الإجمالي</span>
          <span>${bd.total} ج.م</span>
        </div>
        <div class="summary-line">
          <span>طريقة الدفع</span>
          <strong>${state.selectedPaymentMethod === "instapay" ? "إنستاباي" : "كاش"}</strong>
        </div>
      </div>

      ${
        invCfg.customEnabled && invCfg.invoiceFooterNote
          ? `<div style="text-align:center;font-size:0.84rem;color:var(--text-muted);margin-bottom:10px;">${invCfg.invoiceFooterNote}</div>`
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
            return `<button class="filter-chip ${state.buffetCategoryFilter === c ? "active" : ""}"
              onclick="window.setBuffetFilter('${unitId}', '${c}')">${label}</button>`;
          })
          .join("")}
      </div>

      <input id="buffetSearchInput" class="input" placeholder="ابحث عن منتج..." value="${state.buffetSearchQuery || ""}" />

      <div class="catalog-grid">
        ${filtered
          .map((item) => {
            const isOut = Number(item.stock) <= 0;
            return `
              <div class="catalog-card ${isOut ? "sold-out" : ""}"
                ${isOut ? "" : `onclick="window.pickBuffetProduct('${unitId}', '${item.id}')"`}>
                <div style="font-weight:800;">${item.name}</div>
                <div style="color:#c4b5fd;font-weight:700;margin-top:4px;">${item.price} ج.م</div>
                ${
                  isOut
                    ? `<span class="sold-out-badge">نفذ</span>`
                    : `<div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">متاح: ${item.stock}</div>`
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
            <div style="font-size:0.82rem;color:var(--text-muted);">يمسح العميل الكود ويطلب من مكانه، ثم يوافق الموظف على الطلب</div>
          </div>
          <button class="icon-btn" onclick="window.closeQrModal()">✕</button>
        </div>

        <label style="display:block;font-weight:700;margin-bottom:6px;">اختر صنفاً ليطلبه العميل من مكانه:</label>
        <select id="qrProdSelect" class="select" style="margin-bottom:10px;">
          ${availableProducts.map((p) => `<option value="${p.id}">${p.name} — ${p.price} ج.م (متاح ${p.stock})</option>`).join("")}
        </select>

        <label style="display:block;font-weight:700;margin-bottom:6px;">الكمية</label>
        <input id="qrQtyInput" type="number" min="1" value="1" class="input" style="margin-bottom:12px;" />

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

  // نافذة تسجيل الدخول / اختيار الفرع مع رسم ذراع بلايستيشن صغير أسفل C.Nopel
  function openLoginModal() {
    const allowedBranches = getAvailableBranchesForCurrentMode();
    if (!allowedBranches.some((b) => b.id === state.activeBranchId)) {
      state.activeBranchId = allowedBranches[0].id;
    }

    const box = document.getElementById("loginModalBox");
    box.innerHTML = `
      <div class="modal-header">
        <div class="login-brand-block">
          <span class="brand-chip">C.Nopel</span>
          <div class="ps-controller-badge" aria-hidden="true">
            <svg viewBox="0 0 64 36" width="28" height="16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M17.5 8C11.5 8 7 13.5 5.5 23.5C4.7 28.8 8.2 32 12.2 31.2C15.4 30.6 17.5 28 19.6 25.4H44.4C46.5 28 48.6 30.6 51.8 31.2C55.8 32 59.3 28.8 58.5 23.5C57 13.5 52.5 8 46.5 8C42.5 8 39.8 10.2 37.5 12H26.5C24.2 10.2 21.5 8 17.5 8Z"
                stroke="currentColor"
                stroke-width="2.6"
                stroke-linejoin="round"
              />
              <path d="M16.5 15.5V22.5M13 19H20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
              <circle cx="45.5" cy="16.5" r="1.8" fill="currentColor" />
              <circle cx="49.5" cy="19.5" r="1.8" fill="currentColor" />
              <circle cx="45.5" cy="22.5" r="1.8" fill="currentColor" />
              <circle cx="41.5" cy="19.5" r="1.8" fill="currentColor" />
            </svg>
          </div>
        </div>
        <button class="icon-btn" onclick="window.closeLoginModal()">✕</button>
      </div>

      <h3 style="margin-bottom:4px;">تسجيل الدخول إلى النظام</h3>
      <p class="setting-desc" style="margin-bottom:12px;">اختر الفرع والمستخدم وأدخل الرقم السري</p>

      <label style="display:block;font-weight:700;margin-bottom:6px;">الفرع</label>
      <select id="loginBranchSelect" class="select" style="margin-bottom:10px;">
        ${allowedBranches
          .map((b) => `<option value="${b.id}" ${b.id === state.activeBranchId ? "selected" : ""}>${b.name}</option>`)
          .join("")}
      </select>

      <label style="display:block;font-weight:700;margin-bottom:6px;">المستخدم</label>
      <select id="loginUserSelect" class="select" style="margin-bottom:10px;">
        <option value="owner" ${isOwner() ? "selected" : ""}>المالك</option>
        <option value="cashier" ${!isOwner() ? "selected" : ""}>الكاشير</option>
      </select>

      <label style="display:block;font-weight:700;margin-bottom:6px;">الرقم السري (PIN)</label>
      <input id="loginPinInput" type="password" class="input" placeholder="••••••" style="margin-bottom:12px;" />

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <label style="display:flex;align-items:center;gap:6px;font-size:0.86rem;cursor:pointer;">
          <input type="checkbox" id="loginRememberCheck" checked />
          <span>حفظ الباسورد</span>
        </label>
        <button type="button" class="mini-btn" id="clearSavedLoginBtn">مسح المحفوظ</button>
      </div>

      <button class="btn btn-primary" style="width:100%;" id="submitLoginBtn">دخول</button>
    `;

    document.getElementById("clearSavedLoginBtn").onclick = () => {
      document.getElementById("loginPinInput").value = "";
      showToast("تم مسح الرقم السري المحفوظ");
    };

    document.getElementById("submitLoginBtn").onclick = () => {
      state.activeBranchId = document.getElementById("loginBranchSelect").value;
      state.currentRole = document.getElementById("loginUserSelect").value;
      if (!isOwner() && state.activeMainTab === "settings") {
        state.activeMainTab = "home";
      }
      saveState();
      closeLoginModal();
      renderAll();
      showToast("تم الدخول بنجاح");
    };

    document.getElementById("loginModal").classList.remove("hidden");
  }

  function closeLoginModal() {
    document.getElementById("loginModal").classList.add("hidden");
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

    const cardsHtml = filteredUnits
      .map((u) => {
        const isBusy = Boolean(u.session);
        const bd = computeSessionBreakdown(u);
        const rateLabel =
          Number(u.singleRate || 0) === 0 && Number(u.multiRate || 0) === 0
            ? `0 ج.م/س`
            : `${u.singleRate} ج.م/س`;

        return `
          <div class="unit-card ${isBusy ? "busy" : ""} ${bd.isExpired ? "expired-alert" : ""}">
            <div class="unit-top">
              <div>
                <div class="unit-cat">${u.category}</div>
                <div class="unit-name">${u.name}</div>
              </div>
              <span class="status-tag ${isBusy ? "active" : "free"}">${isBusy ? "نشط" : "متاح"}</span>
            </div>

            <div class="unit-meta">
              <span>السعر</span>
              <strong>${rateLabel}</strong>
            </div>

            ${
              isBusy
                ? `
                  <div class="unit-live-box">
                    <div style="display:flex;justify-content:space-between;font-weight:800;">
                      <span>${u.session.mode === "multi" ? "ملتي" : "سنجل"}</span>
                      <span class="live-card-clock" data-unit-id="${u.id}">${formatClock(bd.elapsedSec)}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:0.84rem;color:#c4b5fd;">
                      <span>الحساب الحالي</span>
                      <strong class="live-card-total" data-unit-id="${u.id}">${bd.total} ج.م</strong>
                    </div>
                    ${bd.isExpired ? `<div style="color:#fca5a5;font-size:0.78rem;font-weight:800;margin-top:4px;">انتهى الوقت المحدد</div>` : ""}
                  </div>
                `
                : ""
            }

            <div class="unit-actions">
              ${
                isBusy
                  ? `<button class="btn btn-primary" style="flex:1;" onclick="window.openSessionModal('${u.id}')">فتح الفاتورة</button>`
                  : `<button class="btn btn-success ${hasPerm("can_start_session") ? "" : "btn-disabled"}"
                      style="flex:1;" onclick="window.startSession('${u.id}')">بدء جلسة</button>`
              }
              ${
                state.settings.qr.enabled
                  ? `<button class="btn" onclick="window.openQrModal('${u.id}')">QR</button>`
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
      <div class="units-grid">${cardsHtml}</div>
    `;
  }

  function renderBuffetView(container) {
    if (!hasPerm("page_buffet")) {
      container.innerHTML = `<div class="panel"><h3>البوفيه مقفول</h3><p class="setting-desc">ليس لديك صلاحية الوصول للبوفيه.</p></div>`;
      return;
    }

    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">
          <span>إدارة البوفيه والمخزون</span>
          ${isOwner() ? `<button class="btn btn-primary" id="btnAddNewCatalogItem">+ صنف جديد</button>` : ""}
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الصنف</th>
                <th>القسم</th>
                <th>السعر</th>
                <th>المخزون</th>
                <th>الحالة</th>
                ${isOwner() ? "<th>تعديل المخزون</th>" : ""}
              </tr>
            </thead>
            <tbody>
              ${state.buffetCatalog
                .map((p) => {
                  const isOut = Number(p.stock) <= 0;
                  return `
                    <tr>
                      <td><strong>${p.name}</strong></td>
                      <td>${p.category}</td>
                      <td>${p.price} ج.م</td>
                      <td>${p.stock}</td>
                      <td>${isOut ? `<span class="sold-out-badge">نفذ</span>` : `<span class="status-tag active">متاح</span>`}</td>
                      ${
                        isOwner()
                          ? `<td>
                              <button class="mini-btn" onclick="window.adjustCatalogStock('${p.id}', 5)">+5</button>
                              <button class="mini-btn" onclick="window.adjustCatalogStock('${p.id}', 1)">+1</button>
                              <button class="mini-btn" onclick="window.adjustCatalogStock('${p.id}', -1)">-1</button>
                            </td>`
                          : ""
                      }
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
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

          state.buffetCatalog.push({
            id: "b-" + Date.now(),
            name,
            category,
            price,
            stock
          });
          addAuditLog("إضافة صنف بوفيه", `${name} — ${price} ج.م (مخزون ${stock})`);
          saveState();
          closeSubModal();
          renderAll();
        };
      };
    }
  }

  function adjustCatalogStock(prodId, delta) {
    if (!isOwner()) return;
    const prod = state.buffetCatalog.find((p) => p.id === prodId);
    if (!prod) return;
    prod.stock = Math.max(0, Number(prod.stock || 0) + delta);
    addAuditLog("تعديل مخزون بوفيه", `${prod.name} -> ${prod.stock}`);
    saveState();
    renderAll();
  }

  function renderShiftsView(container) {
    if (!hasPerm("page_shifts")) {
      container.innerHTML = `<div class="panel"><h3>الشيفتات مقفولة</h3><p class="setting-desc">ليس لديك صلاحية الوصول للشيفتات والتقارير.</p></div>`;
      return;
    }

    const invoices = state.currentShift.closedInvoices || [];
    const cashSum = invoices
      .filter((i) => i.paymentMethod === "cash")
      .reduce((s, i) => s + Number(i.total || 0), 0);
    const instapaySum = invoices
      .filter((i) => i.paymentMethod === "instapay")
      .reduce((s, i) => s + Number(i.total || 0), 0);
    const totalSum = cashSum + instapaySum;

    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">
          <span>ملخص الشيفت الحالي</span>
          <button class="btn btn-danger ${hasPerm("can_close_shift") ? "" : "btn-disabled"}"
            onclick="window.closeCurrentShift()">إغلاق الشيفت</button>
        </div>
        <div class="grid-3">
          <div class="unit-card">
            <div class="unit-cat">إجمالي الكاش</div>
            <div style="font-size:1.25rem;font-weight:800;color:#86efac;">${cashSum} ج.م</div>
          </div>
          <div class="unit-card">
            <div class="unit-cat">إجمالي إنستاباي</div>
            <div style="font-size:1.25rem;font-weight:800;color:#c4b5fd;">${instapaySum} ج.م</div>
          </div>
          <div class="unit-card">
            <div class="unit-cat">الإجمالي الكلي (${invoices.length} فاتورة)</div>
            <div style="font-size:1.25rem;font-weight:800;">${totalSum} ج.م</div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title"><span>فواتير الشيفت المغلقة</span></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>رقم الفاتورة</th>
                <th>الجهاز / المكان</th>
                <th>اللعب</th>
                <th>البوفيه</th>
                <th>طريقة الدفع</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              ${
                invoices.length === 0
                  ? `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);">لا توجد فواتير مغلقة بعد في هذا الشيفت</td></tr>`
                  : invoices
                      .map(
                        (inv) => `
                        <tr>
                          <td>${inv.id}</td>
                          <td>${inv.unitName}</td>
                          <td>${inv.timeCost + inv.gameCost} ج.م</td>
                          <td>${inv.buffetCost} ج.م</td>
                          <td>${inv.paymentMethod === "instapay" ? "إنستاباي" : "كاش"}</td>
                          <td><strong>${inv.total} ج.م</strong></td>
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

  function closeCurrentShift() {
    if (!hasPerm("can_close_shift")) {
      showToast("إغلاق الشيفت مقفول على الكاشير من قِبل المالك");
      return;
    }

    const invoices = state.currentShift.closedInvoices || [];
    const total = invoices.reduce((s, i) => s + Number(i.total || 0), 0);

    state.closedShiftsHistory.unshift({
      id: "SHF-" + Date.now().toString().slice(-5),
      openedAt: state.currentShift.openedAt,
      closedAt: Date.now(),
      invoicesCount: invoices.length,
      total
    });

    addAuditLog("إغلاق شيفت", `عدد الفواتير: ${invoices.length} — الإجمالي: ${total} ج.م`);
    state.currentShift = {
      openedAt: Date.now(),
      openedBy: state.currentRole,
      closedInvoices: [],
      cancelledSessions: []
    };
    saveState();
    renderAll();
    showToast("تم إغلاق الشيفت وبدء شيفت جديد");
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
    if (!isOwner()) {
      container.innerHTML = `<div class="panel"><h3>الإعدادات مخصصة للمالك</h3><p class="setting-desc">لا يستطيع الكاشير تعديل الصلاحيات أو الإعدادات.</p></div>`;
      return;
    }

    const tabs = [
      { id: "permissions", label: "صلاحيات الكاشير" },
      { id: "branches_sub", label: "الفروع والاشتراك" },
      { id: "appearance", label: "الألوان والخلفية" },
      { id: "billing", label: "التحكم وحساب الإجمالي" },
      { id: "qr", label: "الطلب بالكود (QR)" },
      { id: "invoice", label: "تخصيص الفاتورة" },
      { id: "venue", label: "المكان والظهور" }
    ];

    const permItems = [
      ["page_home", "صفحة الرئيسية", "السماح للكاشير بعرض صفحة الأجهزة والترابيزات"],
      ["page_buffet", "صفحة البوفيه والمخزون", "السماح للكاشير بعرض شاشة البوفيه"],
      ["page_shifts", "صفحة الشيفتات والتقارير", "السماح للكاشير بعرض تقارير الشيفت"],
      ["page_audit", "سجل المراقبة", "السماح للكاشير بعرض سجل العمليات الحساسة"],
      ["can_start_session", "بدء جلسة جديدة", "السماح بفتح حجز جديد على جهاز أو ترابيزة"],
      ["can_transfer_session", "نقل الحجز", "السماح بنقل جلسة مفتوحة إلى جهاز أو مكان آخر"],
      ["can_change_time", "تغيير الوقت", "التحويل بين الوقت المفتوح والوقت المحدد"],
      ["can_pause_session", "إيقاف مؤقت / استئناف", "إيقاف عد الجلسة مؤقتاً واستئنافها"],
      ["can_switch_mode", "التبديل بين سنجل وملتي", "تغيير نمط اللعب أثناء الجلسة"],
      ["can_add_game", "إضافة / تعديل الجيم", "زيادة أو إنقاص عدد الألعاب داخل الفاتورة"],
      ["can_add_buffet", "إضافة بوفيه", "إضافة أصناف البوفيه إلى الجلسة"],
      ["can_modify_buffet", "زيادة / إنقاص / حذف بوفيه (+ و - و ✕)", "التحكم في تعديل أو تقليل أو حذف أصناف البوفيه بعد إضافتها"],
      ["can_cancel_session", "إلغاء الحجز", "السماح بإلغاء جلسة مفتوحة"],
      ["can_close_shift", "إغلاق الشيفت", "السماح بقفل الشيفت الحالي"]
    ];

    let bodyHtml = "";

    if (state.activeSettingsTab === "permissions") {
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>صلاحيات الكاشير (يتحكم فيها المالك فقط)</span></div>
          ${permItems
            .map(([key, title, desc]) => {
              const checked = state.settings.permissions[key] ? "checked" : "";
              return `
                <div class="setting-row">
                  <div>
                    <div class="setting-title">${title}</div>
                    <div class="setting-desc">${desc}</div>
                  </div>
                  <label class="switch">
                    <input type="checkbox" class="perm-toggle" data-perm-key="${key}" ${checked} />
                    <span class="slider"></span>
                  </label>
                </div>
              `;
            })
            .join("")}
          <button class="btn btn-primary" style="width:100%;margin-top:8px;" id="savePermissionsBtn">حفظ الصلاحيات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "branches_sub") {
      const sub = state.subscription;
      const expDateText = new Date(sub.expiresAt || Date.now()).toLocaleDateString("ar-EG");

      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>إدارة الفروع (حتى 4 فروع)</span></div>
          <p class="setting-desc" style="margin-bottom:10px;">
            اختر وضع النسخة: <strong>نسختي الخاصة (مدى الحياة بدون قفل)</strong> أو <strong>نسخة مباعة لعميل</strong> بحيث يظهر للعميل فقط الفروع المفتوحة له.
          </p>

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
                <div>
                  <div class="setting-title">${br.name}</div>
                  <div class="setting-desc">تفعيل هذا الفرع ضمن الفروع المتاحة للعميل</div>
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

          <div class="panel-title" style="margin-top:16px;"><span>اشتراك العميل (30 يوماً أو أيام الشهر)</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل القفل التلقائي عند انتهاء مدة اشتراك العميل</div>
              <div class="setting-desc">تاريخ الانتهاء الحالي: <strong>${expDateText}</strong> (نسختك الخاصة لا تُقفل أبداً).</div>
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
              <button type="button" class="btn btn-success" style="width:100%;" id="btnRenewSubNow">تجديد الاشتراك الآن</button>
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%;margin-top:14px;" id="saveBranchesSubBtn">حفظ الفروع والاشتراك</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "appearance") {
      const appCfg = state.appearance;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>تغيير لون التطبيق بالكامل</span></div>
          <p class="setting-desc">اختر اللون المناسب للتطبيق أو حدد لوناً مخصصاً ليُطبّق فوراً على الواجهة.</p>

          <div class="theme-swatches-grid">
            ${THEME_PRESETS.map(
              (t) => `
              <div class="theme-swatch-card ${appCfg.primaryColor === t.primary ? "active" : ""}"
                data-primary="${t.primary}" data-hover="${t.hover}" onclick="window.selectThemePreset('${t.primary}', '${t.hover}')">
                <span class="swatch-dot" style="background:${t.primary};"></span>
                <span>${t.name}</span>
              </div>
            `
            ).join("")}
          </div>

          <div class="grid-2" style="margin-top:12px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:6px;">لون مخصص</label>
              <input id="cfgCustomPrimaryColor" type="color" class="input" style="height:44px;padding:4px;" value="${appCfg.primaryColor || "#7c3aed"}" />
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn" style="width:100%;" id="btnResetThemeColor">استعادة اللون الافتراضي</button>
            </div>
          </div>

          <div class="panel-title" style="margin-top:18px;"><span>صورة خلفية نسختك والكاشير الخاص بك</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل صورة الخلفية على نسختك والكاشير الخاص بك فقط</div>
              <div class="setting-desc">تظهر عندك وعند الكاشير التابع لنظامك، ولا تنتقل إلى نسخ العملاء الآخرين.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgWallpaperEnabled" ${appCfg.ownerOnlyWallpaperEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div style="margin-top:8px;">
            <label style="display:block;font-weight:700;margin-bottom:6px;">اختيار صورة خلفية</label>
            <input id="cfgWallpaperFile" type="file" accept="image/*" class="input" />
          </div>

          <button class="btn btn-primary" style="width:100%;margin-top:14px;" id="saveAppearanceBtn">حفظ الألوان والخلفية</button>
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
              <div class="setting-desc">يُطبق على حساب الوقت فقط دون التأثير على البوفيه.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgRoundFive" ${b.roundToFive ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">حساب الوقت الإضافي في الوقت المحدد</div>
              <div class="setting-desc">لو مقفول — لو الحجز بوقت محدد خلص وقته، الحساب يقف عند الوقت المحدد ومش بيتحسب أي وقت بعده. التمديد بيتحسب في الحالتين. التغييرات تُطبق فور الحفظ.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgOvertimeFixed" ${b.allowOvertimeOnFixed ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">التسعير بسعر الجيم</div>
              <div class="setting-desc">تفعيل إضافة وحساب سعر الجيم واللعب بسعر ساعة 0 عند الحاجة.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgGamePricing" ${b.gamePricingEnabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <button class="btn btn-primary" style="width:100%;margin-top:8px;" id="saveBillingBtn">حفظ الإعدادات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "qr") {
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>الطلب بالكود (QR)</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل الطلب بالكود</div>
              <div class="setting-desc">عند التفعيل، يظهر زر "QR" في صفحات الأجهزة والترابيزات والغرف والكافيه — يمسحه العميل ويطلب من مكانه، وبعدين الموظف يوافق على الطلب.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="cfgQrEnabled" ${state.settings.qr.enabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:8px;" id="saveQrBtn">حفظ الإعدادات</button>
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
              <div class="setting-desc">عند التفعيل، يمكنك تغيير اسم المحل ونص الفاتورة اللي بيظهر في الطباعة والتقارير والشيفتات. عند الإيقاف، تُستخدم الفاتورة الافتراضية.</div>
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
          <button class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveInvoiceBtn">حفظ الإعدادات</button>
        </div>
      `;
    } else if (state.activeSettingsTab === "venue") {
      const v = state.settings.venue;
      bodyHtml = `
        <div class="panel">
          <div class="panel-title"><span>ربط بيانات وموقع المكان</span></div>
          <div class="setting-row">
            <div>
              <div class="setting-title">تفعيل بيانات المكان والظهور</div>
              <div class="setting-desc">حفظ بيانات المكان ورابط الموقع/المنصة لتكون جاهزة ومفعّلة داخل النظام.</div>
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
            <label style="display:block;font-weight:700;margin-bottom:6px;">رابط الموقع / صفحة المنصة</label>
            <input id="cfgVenueUrl" class="input" placeholder="https://..." value="${v.storeOrMapUrl || ""}" />
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:12px;" id="saveVenueBtn">حفظ الإعدادات</button>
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

    const savePermsBtn = document.getElementById("savePermissionsBtn");
    if (savePermsBtn) {
      savePermsBtn.onclick = () => {
        document.querySelectorAll(".perm-toggle").forEach((el) => {
          state.settings.permissions[el.dataset.permKey] = el.checked;
        });
        addAuditLog("تحديث صلاحيات الكاشير", "تم حفظ الصلاحيات بواسطة المالك");
        saveState();
        renderAll();
        showToast("تم حفظ صلاحيات الكاشير وتطبيقها");
      };
    }

    const saveBranchesSubBtn = document.getElementById("saveBranchesSubBtn");
    if (saveBranchesSubBtn) {
      saveBranchesSubBtn.onclick = () => {
        const mode = document.getElementById("cfgEditionMode").value;
        state.editionMode = mode;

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
        showToast("تم حفظ إعدادات الفروع والاشتراك");
      };
    }

    const renewSubBtn = document.getElementById("btnRenewSubNow");
    if (renewSubBtn) {
      renewSubBtn.onclick = () => {
        const cycle = document.getElementById("cfgSubCycle").value;
        state.subscription.billingCycle = cycle;
        renewClientSubscription();
      };
    }

    const resetThemeBtn = document.getElementById("btnResetThemeColor");
    if (resetThemeBtn) {
      resetThemeBtn.onclick = () => {
        state.appearance.primaryColor = "#7c3aed";
        state.appearance.primaryHoverColor = "#6d28d9";
        saveState();
        renderAll();
        showToast("تمت استعادة اللون الافتراضي");
      };
    }

    const saveAppBtn = document.getElementById("saveAppearanceBtn");
    if (saveAppBtn) {
      saveAppBtn.onclick = () => {
        const pickedColor = document.getElementById("cfgCustomPrimaryColor").value;
        if (pickedColor) {
          state.appearance.primaryColor = pickedColor;
          state.appearance.primaryHoverColor = pickedColor;
        }
        state.appearance.ownerOnlyWallpaperEnabled = document.getElementById("cfgWallpaperEnabled").checked;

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
            state.appearance.ownerOnlyWallpaperDataUrl = String(reader.result || "");
            state.appearance.ownerOnlyWallpaperEnabled = true;
            finalizeSave();
          };
          reader.readAsDataURL(file);
        } else {
          finalizeSave();
        }
      };
    }

    const saveBillingBtn = document.getElementById("saveBillingBtn");
    if (saveBillingBtn) {
      saveBillingBtn.onclick = () => {
        state.settings.billing.roundToFive = document.getElementById("cfgRoundFive").checked;
        state.settings.billing.allowOvertimeOnFixed = document.getElementById("cfgOvertimeFixed").checked;
        state.settings.billing.gamePricingEnabled = document.getElementById("cfgGamePricing").checked;
        addAuditLog("تحديث إعدادات الحساب", "تم حفظ إعدادات الوقت والإجمالي والجيم");
        saveState();
        renderAll();
        showToast("تم حفظ إعدادات الحساب وتطبيقها فوراً");
      };
    }

    const saveQrBtn = document.getElementById("saveQrBtn");
    if (saveQrBtn) {
      saveQrBtn.onclick = () => {
        state.settings.qr.enabled = document.getElementById("cfgQrEnabled").checked;
        addAuditLog("تحديث إعداد QR", state.settings.qr.enabled ? "تم التفعيل" : "تم الإيقاف");
        saveState();
        renderAll();
        showToast("تم حفظ إعداد الطلب بالكود (QR)");
      };
    }

    const saveInvoiceBtn = document.getElementById("saveInvoiceBtn");
    if (saveInvoiceBtn) {
      saveInvoiceBtn.onclick = () => {
        state.settings.invoice.customEnabled = document.getElementById("cfgInvCustom").checked;
        state.settings.invoice.shopName = document.getElementById("cfgShopName").value.trim() || "C.Nopel";
        state.settings.invoice.invoiceFooterNote = document.getElementById("cfgInvNote").value.trim();
        addAuditLog("تحديث تخصيص الفاتورة", state.settings.invoice.shopName);
        saveState();
        renderAll();
        showToast("تم حفظ بيانات الفاتورة");
      };
    }

    const saveVenueBtn = document.getElementById("saveVenueBtn");
    if (saveVenueBtn) {
      saveVenueBtn.onclick = () => {
        state.settings.venue.visibilityEnabled = document.getElementById("cfgVenueVis").checked;
        state.settings.venue.venueName = document.getElementById("cfgVenueName").value.trim();
        state.settings.venue.address = document.getElementById("cfgVenueAddr").value.trim();
        state.settings.venue.storeOrMapUrl = document.getElementById("cfgVenueUrl").value.trim();
        addAuditLog("تحديث بيانات المكان", state.settings.venue.venueName || "تم الحفظ");
        saveState();
        renderAll();
        showToast("تم حفظ بيانات المكان");
      };
    }
  }

  function selectThemePreset(primary, hover) {
    state.appearance.primaryColor = primary;
    state.appearance.primaryHoverColor = hover;
    saveState();
    renderAll();
    showToast("تم تغيير لون التطبيق");
  }

  function renderAlertsAndHeader() {
    applyThemeAndWallpaper();

    const busyUnits = state.units.filter((u) => Boolean(u.session));
    document.getElementById("activeUnitsCount").textContent = String(busyUnits.length);

    const activeBr = state.branches.find((b) => b.id === state.activeBranchId) || state.branches[0];
    document.getElementById("activeBranchNameLabel").textContent = activeBr ? activeBr.name : "الفرع الأول";

    const roleBadge = document.getElementById("activeRoleBadge");
    const nextRoleLabel = document.getElementById("nextRoleLabel");
    if (isOwner()) {
      roleBadge.textContent = "المالك";
      roleBadge.classList.remove("cashier");
      nextRoleLabel.textContent = "كاشير";
    } else {
      roleBadge.textContent = "كاشير";
      roleBadge.classList.add("cashier");
      nextRoleLabel.textContent = "مالك";
    }

    const qrBtn = document.getElementById("btnQrInbox");
    const pendingQr = state.qrOrders.filter((o) => o.status === "pending").length;
    if (state.settings.qr.enabled) {
      qrBtn.classList.remove("hidden");
      document.getElementById("pendingQrCount").textContent = String(pendingQr);
    } else {
      qrBtn.classList.add("hidden");
    }

    const expiredUnits = busyUnits.filter((u) => computeSessionBreakdown(u).isExpired);
    const alertArea = document.getElementById("alertBannerArea");
    if (expiredUnits.length > 0) {
      alertArea.innerHTML = expiredUnits
        .map(
          (u) => `
          <div class="alert-banner">
            <span>تنبيه: انتهى الوقت المحدد على <strong>${u.name}</strong></span>
            <button class="btn btn-primary" onclick="window.openSessionModal('${u.id}')">فتح الفاتورة</button>
          </div>
        `
        )
        .join("");
    } else {
      alertArea.innerHTML = "";
    }

    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.view === state.activeMainTab);
    });
  }

  function renderAll() {
    renderAlertsAndHeader();
    const main = document.getElementById("mainContent");
    if (state.activeMainTab === "home") renderHomeView(main);
    else if (state.activeMainTab === "buffet") renderBuffetView(main);
    else if (state.activeMainTab === "shifts") renderShiftsView(main);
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
      if (totalEl) totalEl.textContent = `${bd.total} ج.م`;

      if (state.activeSessionUnitId === u.id) {
        const modalClock = document.getElementById("liveModalClock");
        const modalTotal = document.getElementById("liveModalTotalBadge");
        if (modalClock) modalClock.textContent = formatClock(bd.elapsedSec);
        if (modalTotal) modalTotal.textContent = `${bd.total} ج.م`;
      }
    });
  }, 1000);

  document.getElementById("btnSwitchRole").onclick = () => {
    state.currentRole = isOwner() ? "cashier" : "owner";
    if (!isOwner() && state.activeMainTab === "settings") {
      state.activeMainTab = "home";
    }
    saveState();
    renderAll();
    showToast(`تم التبديل إلى وضع: ${isOwner() ? "المالك" : "الكاشير"}`);
  };

  document.getElementById("btnOpenLoginModal").onclick = () => openLoginModal();

  document.getElementById("btnRefreshApp").onclick = () => {
    renderAll();
    showToast("تم التحديث");
  };

  document.getElementById("btnQrInbox").onclick = () => openQrModal(null);

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.onclick = () => {
      state.activeMainTab = tab.dataset.view;
      saveState();
      renderAll();
    };
  });

  window.openSubModal = (html) => {
    document.getElementById("subModalBox").innerHTML = html;
    document.getElementById("subModal").classList.remove("hidden");
  };

  window.closeSubModal = () => {
    document.getElementById("subModal").classList.add("hidden");
  };

  window.closeLoginModal = closeLoginModal;
  window.setUnitFilter = (cat) => {
    state.activeUnitFilter = cat;
    renderAll();
  };
  window.setSettingsTab = (tabId) => {
    state.activeSettingsTab = tabId;
    renderAll();
  };
  window.selectThemePreset = selectThemePreset;
  window.renewClientSubscription = renewClientSubscription;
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
  window.adjustCatalogStock = adjustCatalogStock;
  window.closeCurrentShift = closeCurrentShift;

  renderAll();
})();