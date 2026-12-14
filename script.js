const DB_ROOT = 'https://cnopel-default-rtdb.firebaseio.com';
const PASS_STORAGE_KEY = 'cnopel_saved_pass_v1';
const BG_STORAGE_KEY = 'cnopel_custom_bg_v1';
const SESSION_STORAGE_KEY = 'cnopel_active_session_v1';
const CACHE_DB_PREFIX = 'cnopel_offline_db_';
const PENDING_SYNC_PREFIX = 'cnopel_pending_sync_';

const DEF_DB = {
  owner: 'Ozil PS — Owner',
  biz: 'Ozil PS 2',
  email: 'nopel4444@gmail.com',
  plan: 'PRO',
  limit: 12,
  pin: '1234',
  emps: [
    { id: 1, name: 'Ozil PS — Owner (أنت)', email: 'nopel4444@gmail.com', role: 'مالك', perms: 3, pin: '1234' },
    { id: 2, name: 'الكاشير', email: 'Omer@gmail.com', role: 'كاشير', perms: 3, pin: '0000' }
  ],
  stations: [
    { id: 1, name: 'جهاز 1', type: 'device', model: 'PS4', pSingle: 30, pMulti: 40, pGame: 15, status: 'free' },
    { id: 2, name: 'جهاز 2', type: 'device', model: 'PS4', pSingle: 30, pMulti: 40, pGame: 15, status: 'free' },
    { id: 3, name: 'جهاز 3', type: 'device', model: 'PS4', pSingle: 30, pMulti: 40, pGame: 15, status: 'free' },
    { id: 4, name: 'جهاز 4', type: 'device', model: 'PS4', pSingle: 30, pMulti: 40, pGame: 15, status: 'free' },
    { id: 5, name: 'جهاز 5', type: 'device', model: 'PS4', pSingle: 30, pMulti: 40, pGame: 15, status: 'free' },
    { id: 6, name: 'جهاز 6', type: 'device', model: 'PS4', pSingle: 30, pMulti: 40, pGame: 15, status: 'free' },
    { id: 7, name: 'جهاز 7', type: 'device', model: 'PS4', pSingle: 30, pMulti: 40, pGame: 15, status: 'free' }
  ],
  cafeTables: [
    { id: 101, name: 'طاولة كافيه 1', status: 'free', orders: [] }
  ],
  products: [
    { id: 1, name: 'بيبسي', cat: 'مشروبات', price: 15, stock: 12, min: 5, sold: 0 },
    { id: 2, name: 'شيبسي', cat: 'سناكس', price: 10, stock: 3, min: 5, sold: 0 },
    { id: 3, name: 'قهوة تركي', cat: 'ساخن', price: 20, stock: 15, min: 4, sold: 0 }
  ],
  expenses: [],
  invoices: [],
  bookings: [],
  shifts: [],
  activeShift: null,
  settings: {
    round5: false,
    overtime: true,
    discount: true,
    prepay: false,
    gamePrice: false,
    forceShift: false,
    hideShiftTotal: false,
    hideInvoices: false,
    qrOrder: false,
    customReceipt: false,
    recTitle: 'Ozil PS 2',
    recNote: 'شكراً لزيارتكم'
  }
};

let branch = 'b1';
let db = clone(DEF_DB);
let currentUser = null;
let dashFilter = 'all';
let expFilter = 'all';
let bokFilter = 'all';
let bufFilter = 'الكل';
let mngType = 'device';
let startTarget = null;
let selPlayMode = 'single';
let selTimeMode = 'open';
let invTarget = null;
let invPayMethod = 'cash';
let repMode = 'day';
let repSelectedDay = new Date().toISOString().slice(0, 10);
let repCustomRange = null;
let isSyncingNow = false;

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getCacheKey(b = branch) {
  return `${CACHE_DB_PREFIX}${b}`;
}

function getPendingKey(b = branch) {
  return `${PENDING_SYNC_PREFIX}${b}`;
}

function cacheLocalDB(b = branch) {
  try {
    localStorage.setItem(getCacheKey(b), JSON.stringify(db));
  } catch (e) {}
}

function setPendingSync(flag, b = branch) {
  try {
    if (flag) localStorage.setItem(getPendingKey(b), '1');
    else localStorage.removeItem(getPendingKey(b));
  } catch (e) {}
  updateNetStatusUI();
}

function hasPendingSync(b = branch) {
  try {
    return localStorage.getItem(getPendingKey(b)) === '1';
  } catch (e) {
    return false;
  }
}

function updateNetStatusUI() {
  const dot = document.querySelector('.online-dot');
  if (!dot) return;
  if (!navigator.onLine) {
    dot.textContent = '○ أوفلاين';
    dot.style.color = '#f59e0b';
  } else if (hasPendingSync()) {
    dot.textContent = '↻ مزامنة';
    dot.style.color = '#38bdf8';
  } else {
    dot.textContent = '● متصل';
    dot.style.color = '#22c55e';
  }
}

function showToast(msg, isErr = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast' + (isErr ? ' err' : '');
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

function closeM(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

function openM(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

function toggleTheme() {
  document.body.classList.toggle('light-theme');
}

function switchBranch(val) {
  branch = val || 'b1';
  const lb = document.getElementById('loginBranch');
  const sb = document.getElementById('sideBranch');
  if (lb) lb.value = branch;
  if (sb) sb.value = branch;
  if (currentUser) {
    saveSessionState(currentUser);
  }
  loadBranch(branch);
}

function go(sec, btn) {
  document.querySelectorAll('main > section').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.side-nav .nav-item').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const menu = document.getElementById('menu');
  const overlay = document.getElementById('overlay');
  if (menu) menu.classList.remove('open');
  if (overlay) overlay.classList.add('hidden');

  const titleEl = document.getElementById('pageTitle');
  const bizName = db.biz || 'Ozil PS 2';
  if (sec === 'dash') {
    document.getElementById('sec-dash').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `الرئيسية — ${bizName}`;
    renderDash();
  } else if (sec === 'dev' || sec === 'tbl' || sec === 'rom') {
    mngType = sec === 'dev' ? 'device' : (sec === 'tbl' ? 'table' : 'room');
    document.getElementById('sec-manage').classList.remove('hidden');
    const lbl = mngType === 'device' ? 'الأجهزة' : (mngType === 'table' ? 'الترابيزات' : 'الغرف');
    if (titleEl) titleEl.textContent = `${lbl} — ${bizName}`;
    renderManage();
  } else if (sec === 'caf') {
    document.getElementById('sec-caf').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `كافيه — ${bizName}`;
    renderCafe();
  } else if (sec === 'buf') {
    document.getElementById('sec-buf').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `البوفيه — ${bizName}`;
    renderBuf();
  } else if (sec === 'exp') {
    document.getElementById('sec-exp').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `المصروفات — ${bizName}`;
    renderExp();
  } else if (sec === 'rep') {
    document.getElementById('sec-rep').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `التقارير — ${bizName}`;
    renderReports();
  } else if (sec === 'bok') {
    document.getElementById('sec-bok').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `الحجوزات — ${bizName}`;
    renderBookings();
  } else if (sec === 'shf') {
    document.getElementById('sec-shf').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `الشيفت — ${bizName}`;
    renderShifts();
  } else if (sec === 'set') {
    document.getElementById('sec-set').classList.remove('hidden');
    if (titleEl) titleEl.textContent = `الإعدادات — ${bizName}`;
    renderSettings();
  }
}

function toggleMenu() {
  const menu = document.getElementById('menu');
  const overlay = document.getElementById('overlay');
  if (!menu) return;
  const open = menu.classList.toggle('open');
  if (overlay) overlay.classList.toggle('hidden', !open);
}

function applyCustomBg(dataUrl) {
  if (dataUrl) {
    document.body.style.backgroundImage = 'url("' + dataUrl + '")';
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
  } else {
    document.body.style.backgroundImage = '';
  }
}

function openBgManager() {
  const cur = localStorage.getItem(BG_STORAGE_KEY) || '';
  document.getElementById('fTitle').textContent = '🖼️ خلفية البرنامج';
  document.getElementById('fBody').innerHTML = `
    <label class="muted">اختر صورة من جهازك</label>
    <input type="file" id="bgFileInput" accept="image/*">
    <label class="muted mt">أو ضع رابط صورة مباشر</label>
    <input type="text" id="bgUrlInput" value="${cur.startsWith('data:') ? '' : cur}" placeholder="https://example.com/bg.jpg">
    <button type="button" onclick="clearCustomBg()" class="btn-outline full mt">🗑️ إزالة الخلفية المخصصة</button>
  `;
  document.getElementById('fSubmit').onclick = () => {
    const file = document.getElementById('bgFileInput').files[0];
    const url = (document.getElementById('bgUrlInput').value || '').trim();
    if (file) {
      const reader = new FileReader();
      reader.onload = ev => {
        localStorage.setItem(BG_STORAGE_KEY, ev.target.result);
        applyCustomBg(ev.target.result);
        closeM('mForm');
        showToast('تم حفظ خلفية البرنامج ✓');
      };
      reader.readAsDataURL(file);
    } else if (url) {
      localStorage.setItem(BG_STORAGE_KEY, url);
      applyCustomBg(url);
      closeM('mForm');
      showToast('تم تطبيق رابط الخلفية ✓');
    } else {
      showToast('اختر صورة أو أدخل رابطاً', true);
    }
  };
  openM('mForm');
}

function clearCustomBg() {
  localStorage.removeItem(BG_STORAGE_KEY);
  applyCustomBg('');
  closeM('mForm');
  showToast('تمت إزالة الخلفية');
}

function saveSessionState(userObj) {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      loggedIn: true,
      branch,
      user: userObj
    }));
  } catch (e) {}
}

function clearSessionState() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (e) {}
}

function restoreSessionState() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!saved || !saved.loggedIn || !saved.user) return false;
    if (saved.branch) {
      branch = saved.branch;
      const lb = document.getElementById('loginBranch');
      const sb = document.getElementById('sideBranch');
      if (lb) lb.value = branch;
      if (sb) sb.value = branch;
    }
    currentUser = saved.user;
    applyUserSidebarInfo();
    const loginEl = document.getElementById('loginScreen');
    if (loginEl) loginEl.classList.add('hidden');
    return true;
  } catch (e) {
    return false;
  }
}

function applyUserSidebarInfo() {
  if (!currentUser) return;
  const ownerEl = document.getElementById('sideOwner');
  const roleEl = document.getElementById('sideRole');
  const isOwner = currentUser.role === 'مالك';
  if (ownerEl) ownerEl.textContent = currentUser.name || (isOwner ? 'Ozil PS — Owner (أنت)' : 'الكاشير');
  if (roleEl) roleEl.textContent = isOwner ? 'مالك • كل الصلاحيات' : `كاشير • ${currentUser.perms || 3} صلاحية`;
}

function populateLoginUsers() {
  const sel = document.getElementById('loginUser');
  if (!sel) return;
  if (!Array.isArray(db.emps) || db.emps.length === 0) {
    db.emps = clone(DEF_DB.emps);
  }
  const owner = db.emps.find(e => e.role === 'مالك') || DEF_DB.emps[0];
  const cashier = db.emps.find(e => e.role !== 'مالك') || DEF_DB.emps[1];
  const list = [
    { id: owner.id || 1, label: 'المالك', role: 'مالك', pin: owner.pin || db.pin || '1234', perms: 3 },
    { id: cashier.id || 2, label: 'الكاشير', role: 'كاشير', pin: cashier.pin || '0000', perms: cashier.perms || 3 }
  ];
  sel.innerHTML = list.map(u => `<option value="${u.id}">${u.label}</option>`).join('');
  applySavedPassForSelected();
}

function applySavedPassForSelected() {
  const sel = document.getElementById('loginUser');
  const pinInput = document.getElementById('loginPin');
  const chk = document.getElementById('chkRememberPass');
  if (!sel || !pinInput) return;
  try {
    const saved = JSON.parse(localStorage.getItem(PASS_STORAGE_KEY) || '{}');
    const key = `${branch}_${sel.value}`;
    if (saved[key]) {
      pinInput.value = saved[key];
      if (chk) chk.checked = true;
    }
  } catch (e) {}
}

function forgetSavedPass() {
  const sel = document.getElementById('loginUser');
  const pinInput = document.getElementById('loginPin');
  try {
    const saved = JSON.parse(localStorage.getItem(PASS_STORAGE_KEY) || '{}');
    if (sel) delete saved[`${branch}_${sel.value}`];
    localStorage.setItem(PASS_STORAGE_KEY, JSON.stringify(saved));
  } catch (e) {}
  if (pinInput) pinInput.value = '';
  showToast('تم مسح الباسورد المحفوظ');
}

function doLogin() {
  const sel = document.getElementById('loginUser');
  const pinInput = document.getElementById('loginPin');
  const chk = document.getElementById('chkRememberPass');
  const val = sel ? sel.value : '1';
  const pin = (pinInput ? pinInput.value : '').trim();

  const ownerEmp = db.emps.find(e => e.role === 'مالك') || DEF_DB.emps[0];
  const cashierEmp = db.emps.find(e => e.role !== 'مالك') || DEF_DB.emps[1];
  const isOwner = val === '1' || val === String(ownerEmp.id);
  const expectedPin = isOwner ? String(ownerEmp.pin || db.pin || '1234') : String(cashierEmp.pin || '0000');

  if (pin !== expectedPin) {
    showToast('الرقم السري غير صحيح', true);
    return;
  }

  currentUser = {
    id: isOwner ? (ownerEmp.id || 1) : (cashierEmp.id || 2),
    name: isOwner ? (ownerEmp.name || 'Ozil PS — Owner (أنت)') : (cashierEmp.name || 'الكاشير'),
    role: isOwner ? 'مالك' : 'كاشير',
    perms: isOwner ? 3 : (cashierEmp.perms || 3)
  };

  try {
    const saved = JSON.parse(localStorage.getItem(PASS_STORAGE_KEY) || '{}');
    const key = `${branch}_${val}`;
    if (chk && chk.checked) {
      saved[key] = pin;
    } else {
      delete saved[key];
    }
    localStorage.setItem(PASS_STORAGE_KEY, JSON.stringify(saved));
  } catch (e) {}

  saveSessionState(currentUser);
  applyUserSidebarInfo();
  document.getElementById('loginScreen').classList.add('hidden');
  renderAll();
  showToast(`مرحباً بك (${currentUser.role})`);
}

function doLogout() {
  currentUser = null;
  clearSessionState();
  document.getElementById('loginScreen').classList.remove('hidden');
  const menu = document.getElementById('menu');
  const overlay = document.getElementById('overlay');
  if (menu) menu.classList.remove('open');
  if (overlay) overlay.classList.add('hidden');
}

function normalizeStation(st, idx = 0) {
  const single = Number(st.pSingle ?? st.singlePrice ?? st.sPrice ?? st.single ?? 30);
  const multi = Number(st.pMulti ?? st.multiPrice ?? st.mPrice ?? st.multi ?? 40);
  const game = Number(st.pGame ?? st.gamePrice ?? st.game ?? 15);
  const type = st.type || 'device';
  const model = st.model || st.consoleType || st.subType || (type === 'device' ? 'PS4' : '');
  return Object.assign({}, st, {
    id: st.id || (idx + 1),
    name: st.name || `جهاز ${idx + 1}`,
    type,
    model,
    pSingle: Number.isFinite(single) && single > 0 ? single : 30,
    pMulti: Number.isFinite(multi) && multi > 0 ? multi : 40,
    pGame: Number.isFinite(game) && game > 0 ? game : 15,
    status: st.status === 'busy' ? 'busy' : 'free'
  });
}

function hydrateDB(rawData) {
  db = Object.assign(clone(DEF_DB), rawData || {});
  db.settings = Object.assign(clone(DEF_DB.settings), (rawData && rawData.settings) || {});
  if (Array.isArray(db.stations) && db.stations.length > 0) {
    db.stations = db.stations.map((s, i) => normalizeStation(s, i));
  } else {
    db.stations = clone(DEF_DB.stations);
  }
  if (!Array.isArray(db.cafeTables)) db.cafeTables = clone(DEF_DB.cafeTables);
  if (!Array.isArray(db.products)) db.products = clone(DEF_DB.products);
  if (!Array.isArray(db.expenses)) db.expenses = [];
  if (!Array.isArray(db.invoices)) db.invoices = [];
  if (!Array.isArray(db.bookings)) db.bookings = [];
  if (!Array.isArray(db.shifts)) db.shifts = [];
  if (!Array.isArray(db.emps) || db.emps.length === 0) db.emps = clone(DEF_DB.emps);
}

async function loadBranch(b) {
  branch = b || 'b1';
  updateNetStatusUI();
  let localFallback = null;
  try {
    const rawLocal = localStorage.getItem(getCacheKey(branch));
    if (rawLocal) localFallback = JSON.parse(rawLocal);
  } catch (e) {}

  try {
    const res = await fetch(`${DB_ROOT}/${branch}.json`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (hasPendingSync(branch) && localFallback) {
      hydrateDB(localFallback);
      await saveDB(branch);
    } else {
      hydrateDB(data);
      cacheLocalDB(branch);
      setPendingSync(false, branch);
    }
  } catch (e) {
    hydrateDB(localFallback);
    updateNetStatusUI();
  }

  populateLoginUsers();
  if (currentUser) applyUserSidebarInfo();
  renderAll();
}

async function saveDB(targetBranch = branch) {
  cacheLocalDB(targetBranch);
  if (!navigator.onLine) {
    setPendingSync(true, targetBranch);
    return false;
  }
  if (isSyncingNow) {
    setPendingSync(true, targetBranch);
    return false;
  }
  isSyncingNow = true;
  try {
    const res = await fetch(`${DB_ROOT}/${targetBranch}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(db)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    setPendingSync(false, targetBranch);
    return true;
  } catch (e) {
    setPendingSync(true, targetBranch);
    return false;
  } finally {
    isSyncingNow = false;
  }
}

async function flushPendingSync() {
  if (!navigator.onLine) {
    updateNetStatusUI();
    return;
  }
  if (hasPendingSync()) {
    const ok = await saveDB(branch);
    if (ok) {
      showToast('تمت مزامنة البيانات مع السحابة تلقائياً ✓');
    }
  } else {
    updateNetStatusUI();
  }
}

function fmtDur(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function getElapsedMs(st) {
  if (!st.session || !st.session.startAt) return 0;
  const now = st.session.pausedAt ? st.session.pausedAt : Date.now();
  if (st.session.timeMode === 'fixed' && st.session.limitMins && !db.settings.overtime) {
    const maxMs = Number(st.session.limitMins) * 60000;
    const raw = now - st.session.startAt - (st.session.pausedMs || 0);
    return Math.max(0, Math.min(raw, maxMs));
  }
  return Math.max(0, now - st.session.startAt - (st.session.pausedMs || 0));
}

function calcTimePrice(st) {
  if (!st.session) return 0;
  if (st.session.mode === 'game' && db.settings.gamePrice) return Number(st.pGame || 15);
  const mins = getElapsedMs(st) / 60000;
  const ratePerMin = (st.session.mode === 'multi' ? Number(st.pMulti || 40) : Number(st.pSingle || 30)) / 60;
  let cost = mins * ratePerMin;
  if (db.settings.round5) cost = Math.ceil(cost / 5) * 5;
  return Math.round(cost);
}

function calcBufPrice(orders) {
  if (!Array.isArray(orders)) return 0;
  return orders.reduce((sum, o) => sum + (Number(o.price || 0) * Number(o.qty || 1)), 0);
}

function setFlt(f) {
  dashFilter = f;
  renderDash();
}

function renderDashFilters() {
  const wrap = document.getElementById('dashFilters');
  if (!wrap) return;
  const allCnt = db.stations.length;
  const devCnt = db.stations.filter(s => s.type === 'device').length;
  const tblCnt = db.stations.filter(s => s.type === 'table').length;
  const romCnt = db.stations.filter(s => s.type === 'room').length;

  const items = [
    { key: 'all', label: `الكل (${allCnt})` },
    { key: 'device', label: `🎮 أجهزة (${devCnt})` },
    { key: 'table', label: `🏓 ترابيزات (${tblCnt})` },
    { key: 'room', label: `🛋️ غرف (${romCnt})` }
  ];

  wrap.innerHTML = items.map(it => `
    <button type="button" class="flt ${dashFilter === it.key ? 'active' : ''}" onclick="setFlt('${it.key}')">${it.label}</button>
  `).join('');

  const subEl = document.getElementById('dashSubTitle');
  if (subEl) {
    if (dashFilter === 'device') subEl.textContent = `أجهزة (${devCnt})`;
    else if (dashFilter === 'table') subEl.textContent = `ترابيزات (${tblCnt})`;
    else if (dashFilter === 'room') subEl.textContent = `غرف (${romCnt})`;
    else subEl.textContent = `الكل (${allCnt})`;
  }
}

function renderDash() {
  renderDashFilters();
  const grid = document.getElementById('grid');
  if (!grid) return;
  const list = db.stations.filter(s => dashFilter === 'all' || s.type === dashFilter);
  const activeCount = db.stations.filter(s => s.status === 'busy').length;
  const actEl = document.getElementById('actCount');
  if (actEl) actEl.textContent = activeCount;

  grid.innerHTML = list.map(st => {
    const busy = st.status === 'busy';
    const single = st.pSingle || 30;
    const multi = st.pMulti || 40;
    const model = st.model || (st.type === 'device' ? 'PS4' : '');
    const modeTxt = busy && st.session ? (st.session.mode === 'multi' ? '👥' : '👤') : '';
    const timeTxt = busy && st.session ? fmtDur(getElapsedMs(st)) : '';
    return `
      <div class="card station-card ${busy ? 'busy' : 'free'}" onclick="${busy ? `openInv(${st.id})` : `openStart(${st.id})`}">
        <div class="row">
          <strong>${st.name}</strong>
          <span class="tag">${model || (busy ? 'شغال' : 'متاح')}</span>
        </div>
        <div>
          ${busy
            ? `<div class="green big">${timeTxt}</div><small class="muted">${modeTxt}</small>`
            : `<div class="rate-cols">
                 <div class="rate-box"><span class="rate-lbl">👤</span><span class="rate-val">${single} ج.م</span></div>
                 <div class="rate-box"><span class="rate-lbl">👥</span><span class="rate-val">${multi} ج.م</span></div>
               </div>
               <button type="button" class="btn-purple full mt" onclick="event.stopPropagation(); openStart(${st.id})">ابدأ الحجز ▶</button>`}
        </div>
      </div>
    `;
  }).join('');
}

function openStart(id) {
  const st = db.stations.find(s => s.id === id);
  if (!st) return;
  startTarget = st;
  selPlayMode = 'single';
  selTimeMode = 'open';
  document.getElementById('mTitle').textContent = st.name;
  document.getElementById('pS').textContent = st.pSingle || 30;
  document.getElementById('pM').textContent = st.pMulti || 40;
  document.getElementById('pG').textContent = st.pGame || 15;
  document.getElementById('btnG').classList.toggle('hidden', !db.settings.gamePrice);
  selMode('single');
  selTime('open');
  openM('mStart');
}

function selMode(m) {
  selPlayMode = m;
  ['btnS', 'btnM', 'btnG'].forEach(id => document.getElementById(id).classList.remove('active'));
  if (m === 'single') document.getElementById('btnS').classList.add('active');
  if (m === 'multi') document.getElementById('btnM').classList.add('active');
  if (m === 'game') document.getElementById('btnG').classList.add('active');
}

function selTime(t) {
  selTimeMode = t;
  document.getElementById('btnOpen').classList.toggle('active', t === 'open');
  document.getElementById('btnFixed').classList.toggle('active', t === 'fixed');
  document.getElementById('limBox').classList.toggle('hidden', t !== 'fixed');
}

function confirmStart() {
  if (!startTarget) return;

  if (db.settings && db.settings.forceShift && !db.activeShift) {
    closeM('mStart');
    showToast('يجب فتح شيفت أولاً قبل بدء أي حجز', true);
    const shfNav = Array.from(document.querySelectorAll('.side-nav .nav-item')).find(b => b.textContent.includes('الشيفت'));
    go('shf', shfNav || null);
    return;
  }

  const mins = Number(document.getElementById('sMins').value || 60);
  startTarget.status = 'busy';
  startTarget.session = {
    startAt: Date.now(),
    mode: selPlayMode,
    timeMode: selTimeMode,
    limitMins: selTimeMode === 'fixed' ? mins : null,
    pausedAt: null,
    pausedMs: 0,
    orders: [],
    shiftId: db.activeShift ? db.activeShift.id : null
  };
  closeM('mStart');
  renderDash();
  saveDB();
  showToast(`تم تشغيل ${startTarget.name}`);
}

function openInv(id) {
  const st = db.stations.find(s => s.id === id);
  if (!st || !st.session) return;
  invTarget = st;
  invPayMethod = 'cash';
  document.getElementById('iName').textContent = st.name;
  document.getElementById('iStartAt').textContent = new Date(st.session.startAt).toLocaleTimeString('ar-EG');
  document.getElementById('dBox').classList.toggle('hidden', !db.settings.discount);
  document.getElementById('iDisc').value = 0;
  document.getElementById('iBtns').classList.add('hidden');
  renderInv();
  openM('mInv');
}

function setInvMode(m) {
  if (!invTarget || !invTarget.session) return;
  invTarget.session.mode = m;
  renderInv();
  saveDB();
}

function togglePause() {
  if (!invTarget || !invTarget.session) return;
  const s = invTarget.session;
  if (s.pausedAt) {
    s.pausedMs = (s.pausedMs || 0) + (Date.now() - s.pausedAt);
    s.pausedAt = null;
  } else {
    s.pausedAt = Date.now();
  }
  renderInv();
  saveDB();
}

function changeLimit() {
  if (!invTarget || !invTarget.session) return;
  const s = invTarget.session;
  document.getElementById('fTitle').textContent = '⏱ تعديل الوقت';
  document.getElementById('fBody').innerHTML = `
    <label class="muted">المدة بالدقائق (0 للوقت المفتوح)</label>
    <input type="number" id="editLimMins" value="${s.timeMode === 'fixed' ? (s.limitMins || 60) : 0}" min="0" step="10">
  `;
  document.getElementById('fSubmit').onclick = () => {
    const mins = parseInt(document.getElementById('editLimMins').value || '0', 10);
    if (mins > 0) {
      s.timeMode = 'fixed';
      s.limitMins = mins;
    } else {
      s.timeMode = 'open';
      s.limitMins = null;
    }
    closeM('mForm');
    renderInv();
    saveDB();
    showToast('تم تحديث الوقت ✓');
  };
  openM('mForm');
}

function transferStation() {
  if (!invTarget || !invTarget.session) return;
  const freeList = db.stations.filter(s => s.status === 'free' && s.id !== invTarget.id);
  if (!freeList.length) {
    showToast('لا توجد أجهزة متاحة للنقل', true);
    return;
  }
  document.getElementById('fTitle').textContent = '🔄 نقل الجلسة إلى جهاز آخر';
  document.getElementById('fBody').innerHTML = `
    <select id="trTargetId">
      ${freeList.map(f => `<option value="${f.id}">${f.name} (${f.model || f.type})</option>`).join('')}
    </select>
  `;
  document.getElementById('fSubmit').onclick = () => {
    const targetId = Number(document.getElementById('trTargetId').value);
    const next = freeList.find(f => f.id === targetId) || freeList[0];
    next.status = 'busy';
    next.session = invTarget.session;
    invTarget.status = 'free';
    invTarget.session = null;
    closeM('mForm');
    closeM('mInv');
    renderDash();
    saveDB();
    showToast(`تم النقل إلى ${next.name}`);
  };
  openM('mForm');
}

function toggleBufPicker() {
  const box = document.getElementById('iBtns');
  box.classList.toggle('hidden');
  box.innerHTML = db.products.map(p => `
    <button type="button" class="btn-outline" onclick="addOrderToInv(${p.id})">${p.name} (${p.price} ج.م)</button>
  `).join('');
}

function addOrderToInv(prodId) {
  if (!invTarget || !invTarget.session) return;
  const prod = db.products.find(p => p.id === prodId);
  if (!prod) return;
  const orders = invTarget.session.orders || [];
  const ex = orders.find(o => o.id === prod.id);
  if (ex) ex.qty += 1;
  else orders.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
  invTarget.session.orders = orders;
  prod.stock = Number(prod.stock || 0) - 1;
  renderInv();
  saveDB();
}

function selPay(m) {
  invPayMethod = m;
  document.getElementById('payCash').classList.toggle('active', m === 'cash');
  document.getElementById('payInsta').classList.toggle('active', m === 'insta');
}

function renderInv() {
  if (!invTarget || !invTarget.session) return;
  const s = invTarget.session;
  document.getElementById('iTime').textContent = fmtDur(getElapsedMs(invTarget));
  document.getElementById('invS').classList.toggle('active', s.mode === 'single');
  document.getElementById('invM').classList.toggle('active', s.mode === 'multi');
  document.getElementById('btnPause').textContent = s.pausedAt ? '▶ استئناف' : '⏸ إيقاف مؤقت';

  const orders = s.orders || [];
  document.getElementById('iOrders').innerHTML = orders.map((o, idx) => `
    <div class="row card">
      <span>${o.name} × ${o.qty}</span>
      <div class="row gap">
        <b>${o.price * o.qty} ج.م</b>
        <button type="button" onclick="removeOrder(${idx})" class="icon-btn">🗑️</button>
      </div>
    </div>
  `).join('');

  const timeCost = calcTimePrice(invTarget);
  const bufCost = calcBufPrice(orders);
  const disc = Number(document.getElementById('iDisc').value || 0);
  const total = Math.max(0, timeCost + bufCost - disc);

  document.getElementById('iTimeCost').textContent = `${timeCost} ج.م`;
  document.getElementById('iBufCost').textContent = `${bufCost} ج.م`;
  document.getElementById('iTotal').textContent = `${total} ج.م`;
}

function removeOrder(idx) {
  if (!invTarget || !invTarget.session) return;
  const removed = invTarget.session.orders.splice(idx, 1)[0];
  if (removed) {
    const prod = db.products.find(p => p.id === removed.id);
    if (prod) prod.stock = Number(prod.stock || 0) + Number(removed.qty || 1);
  }
  renderInv();
  saveDB();
}

function payInv() {
  if (!invTarget || !invTarget.session) return;
  const orders = invTarget.session.orders || [];
  orders.forEach(o => {
    const prod = db.products.find(p => p.id === o.id);
    if (prod) prod.sold = Number(prod.sold || 0) + Number(o.qty || 1);
  });

  const timeCost = calcTimePrice(invTarget);
  const bufCost = calcBufPrice(orders);
  const disc = Number(document.getElementById('iDisc').value || 0);
  const total = Math.max(0, timeCost + bufCost - disc);

  db.invoices.unshift({
    id: Date.now(),
    shiftId: db.activeShift ? db.activeShift.id : (invTarget.session.shiftId || null),
    station: invTarget.name,
    type: invTarget.type,
    playCost: timeCost,
    bufCost,
    discount: disc,
    total,
    payMethod: invPayMethod,
    orders,
    createdAt: new Date().toISOString()
  });

  invTarget.status = 'free';
  invTarget.session = null;
  closeM('mInv');
  renderDash();
  renderReports();
  renderShifts();
  saveDB();
  showToast(`تم تحصيل ${total} ج.م وإنهاء الجلسة ✓`);
}

function quickInvoice() {
  const busy = db.stations.find(s => s.status === 'busy');
  if (busy) {
    openInv(busy.id);
  } else {
    showToast('لا توجد جلسة نشطة حالياً');
  }
}

function renderManage() {
  const list = db.stations.filter(s => s.type === mngType);
  document.getElementById('mngTitle').textContent = mngType === 'device' ? 'الأجهزة' : (mngType === 'table' ? 'الترابيزات' : 'الغرف');
  document.getElementById('mngCount').textContent = `${list.length} مسجل`;
  document.getElementById('mngList').innerHTML = list.map(s => `
    <div class="card row">
      <div>
        <div class="row gap" style="justify-content:flex-start;">
          <strong>${s.name}</strong>
          ${s.model ? `<span class="tag">${s.model}</span>` : ''}
        </div>
        <div class="manage-rate-cols">
          <div class="manage-rate-item">
            <span class="rate-lbl">سنجل</span>
            <span class="rate-val">${s.pSingle || 30} ج.م/س</span>
          </div>
          <div class="manage-rate-item">
            <span class="rate-lbl">ملتي</span>
            <span class="rate-val">${s.pMulti || 40} ج.م/س</span>
          </div>
        </div>
      </div>
      <div class="row gap">
        <button type="button" onclick="editStation(${s.id})" class="icon-btn">✏️</button>
        <button type="button" onclick="delStation(${s.id})" class="icon-btn">🗑️</button>
      </div>
    </div>
  `).join('');
}

function addStation() {
  document.getElementById('fTitle').textContent = 'إضافة جديد';
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="stName" placeholder="الاسم (مثال: جهاز 8)">
    <input type="text" id="stModel" value="${mngType === 'device' ? 'PS4' : ''}" placeholder="النوع / الموديل (مثال: PS4 أو PS5)">
    <input type="number" id="stSingle" value="30" placeholder="سعر السنجل">
    <input type="number" id="stMulti" value="40" placeholder="سعر الملتي">
  `;
  document.getElementById('fSubmit').onclick = () => {
    const name = (document.getElementById('stName').value || '').trim();
    if (!name) return showToast('أدخل الاسم', true);
    db.stations.push({
      id: Date.now(),
      name,
      type: mngType,
      model: (document.getElementById('stModel').value || '').trim(),
      pSingle: Number(document.getElementById('stSingle').value || 30),
      pMulti: Number(document.getElementById('stMulti').value || 40),
      pGame: 15,
      status: 'free'
    });
    closeM('mForm');
    renderManage();
    renderDash();
    saveDB();
    showToast('تمت الإضافة بنجاح ✓');
  };
  openM('mForm');
}

function editStation(id) {
  const s = db.stations.find(x => x.id === id);
  if (!s) return;
  document.getElementById('fTitle').textContent = `تعديل ${s.name}`;
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="stName" value="${s.name}">
    <input type="text" id="stModel" value="${s.model || ''}" placeholder="النوع / الموديل">
    <input type="number" id="stSingle" value="${s.pSingle || 30}">
    <input type="number" id="stMulti" value="${s.pMulti || 40}">
  `;
  document.getElementById('fSubmit').onclick = () => {
    s.name = (document.getElementById('stName').value || s.name).trim();
    s.model = (document.getElementById('stModel').value || '').trim();
    s.pSingle = Number(document.getElementById('stSingle').value || s.pSingle || 30);
    s.pMulti = Number(document.getElementById('stMulti').value || s.pMulti || 40);
    closeM('mForm');
    renderManage();
    renderDash();
    saveDB();
    showToast('تم حفظ التعديلات ✓');
  };
  openM('mForm');
}

function delStation(id) {
  db.stations = db.stations.filter(x => x.id !== id);
  renderManage();
  renderDash();
  saveDB();
}

function renderCafe() {
  document.getElementById('cafCount').textContent = `${db.cafeTables.length} طاولة مسجلة`;
  document.getElementById('cafList').innerHTML = db.cafeTables.map(t => `
    <div class="card row">
      <strong>${t.name}</strong>
      <button type="button" onclick="delCafe(${t.id})" class="icon-btn">🗑️</button>
    </div>
  `).join('');
}

function addCafeTable() {
  document.getElementById('fTitle').textContent = '☕ إضافة طاولة كافيه';
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="cafNameInput" placeholder="اسم الطاولة (مثال: طاولة 2)">
  `;
  document.getElementById('fSubmit').onclick = () => {
    const name = (document.getElementById('cafNameInput').value || '').trim();
    if (!name) return showToast('أدخل اسم الطاولة', true);
    db.cafeTables.push({ id: Date.now(), name, status: 'free', orders: [] });
    closeM('mForm');
    renderCafe();
    saveDB();
    showToast('تمت إضافة الطاولة ✓');
  };
  openM('mForm');
}

function delCafe(id) {
  db.cafeTables = db.cafeTables.filter(t => t.id !== id);
  renderCafe();
  saveDB();
}

function renderBuf(activeCat = bufFilter) {
  bufFilter = activeCat || 'الكل';
  const alertEl = document.getElementById('lowAlert');
  const lowItems = db.products.filter(p => Number(p.stock || 0) <= Number(p.min || 3));
  if (lowItems.length) {
    alertEl.className = 'card';
    alertEl.style.borderColor = '#f59e0b';
    alertEl.innerHTML = `<strong style="color:#f59e0b">⚠️ تنبيه مخزون منخفض:</strong> ${lowItems.map(i => `${i.name} (${i.stock})`).join('، ')}`;
  } else {
    alertEl.className = 'hidden';
  }

  const cats = ['الكل', ...new Set(db.products.map(p => p.cat || 'عام'))];
  const filtered = bufFilter === 'الكل' ? db.products : db.products.filter(p => (p.cat || 'عام') === bufFilter);

  document.getElementById('bufList').innerHTML = `
    <div class="filters">
      ${cats.map(c => `<button type="button" class="flt ${c === bufFilter ? 'active' : ''}" onclick="renderBuf('${c}')">${c}</button>`).join('')}
    </div>
    <div class="grid-2 mt">
      ${filtered.map(p => `
        <div class="card">
          <div class="row">
            <strong>${p.name}</strong>
            <div class="row gap">
              <button type="button" onclick="editProd(${p.id})" class="icon-btn" title="تعديل">✏️</button>
              <button type="button" onclick="delProd(${p.id})" class="icon-btn" title="حذف">🗑️</button>
            </div>
          </div>
          <div class="mt muted">${p.price} ج.م</div>
          <div class="mt">المخزون: <b>${p.stock}</b></div>
        </div>
      `).join('')}
    </div>
  `;
}

function addProd() {
  document.getElementById('fTitle').textContent = 'إضافة منتج';
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="prName" placeholder="اسم المنتج">
    <input type="text" id="prCat" value="مشروبات" placeholder="الفئة">
    <input type="number" id="prPrice" placeholder="السعر">
    <input type="number" id="prStock" value="10" placeholder="الكمية في المخزون">
  `;
  document.getElementById('fSubmit').onclick = () => {
    const name = (document.getElementById('prName').value || '').trim();
    if (!name) return showToast('أدخل اسم المنتج', true);
    db.products.push({
      id: Date.now(),
      name,
      cat: (document.getElementById('prCat').value || 'عام').trim(),
      price: Number(document.getElementById('prPrice').value || 0),
      stock: Number(document.getElementById('prStock').value || 0),
      min: 3,
      sold: 0
    });
    closeM('mForm');
    renderBuf();
    saveDB();
  };
  openM('mForm');
}

function editProd(id) {
  const p = db.products.find(x => x.id === id);
  if (!p) return;
  document.getElementById('fTitle').textContent = `تعديل ${p.name}`;
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="prName" value="${p.name}">
    <input type="number" id="prPrice" value="${p.price}" placeholder="السعر">
    <label class="muted">تحديث المخزون (يمكن إدخال رقم سالب للخصم مثل -2)</label>
    <input type="number" id="prDelta" value="0" placeholder="تعديل المخزون (+/-)">
    <div class="muted">المخزون الحالي: <b>${p.stock}</b></div>
  `;
  document.getElementById('fSubmit').onclick = () => {
    p.name = (document.getElementById('prName').value || p.name).trim();
    p.price = Number(document.getElementById('prPrice').value || p.price);
    const delta = Number(document.getElementById('prDelta').value || 0);
    p.stock = Number(p.stock || 0) + delta;
    closeM('mForm');
    renderBuf();
    saveDB();
    showToast('تم تحديث المنتج والمخزون ✓');
  };
  openM('mForm');
}

function delProd(id) {
  db.products = db.products.filter(x => x.id !== id);
  renderBuf();
  saveDB();
}

function setExpFlt(f, btn) {
  expFilter = f;
  document.querySelectorAll('#sec-exp .flt').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderExp();
}

function addExp() {
  document.getElementById('fTitle').textContent = 'إضافة مصروف';
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="exTitle" placeholder="بيان المصروف">
    <input type="number" id="exAmt" placeholder="المبلغ">
    <select id="exCat">
      <option value="فواتير ومرافق">فواتير ومرافق</option>
      <option value="مستلزمات">مستلزمات</option>
      <option value="صيانة">صيانة</option>
      <option value="إيجار">إيجار</option>
      <option value="رواتب">رواتب</option>
      <option value="تسويق">تسويق</option>
      <option value="أخرى">أخرى</option>
    </select>
    <select id="exSec">
      <option value="ps">بلايستيشن</option>
      <option value="cafe">كافيه</option>
    </select>
  `;
  document.getElementById('fSubmit').onclick = () => {
    const title = (document.getElementById('exTitle').value || '').trim();
    const amount = Number(document.getElementById('exAmt').value || 0);
    if (!title || !amount) return showToast('أدخل البيان والمبلغ', true);
    db.expenses.unshift({
      id: Date.now(),
      title,
      amount,
      cat: document.getElementById('exCat').value,
      sec: document.getElementById('exSec').value,
      createdAt: new Date().toISOString()
    });
    closeM('mForm');
    renderExp();
    saveDB();
  };
  openM('mForm');
}

function renderExp() {
  const list = db.expenses.filter(e => expFilter === 'all' || e.cat === expFilter);
  const tot = list.reduce((s, e) => s + Number(e.amount || 0), 0);
  const caf = list.filter(e => e.sec === 'cafe').reduce((s, e) => s + Number(e.amount || 0), 0);
  const ps = list.filter(e => e.sec !== 'cafe').reduce((s, e) => s + Number(e.amount || 0), 0);
  document.getElementById('expTot').textContent = `${tot} ج.م`;
  document.getElementById('expCaf').textContent = `${caf} ج.م`;
  document.getElementById('expPs').textContent = `${ps} ج.م`;
  document.getElementById('expList').innerHTML = list.map(e => `
    <div class="card row">
      <div><strong>${e.title}</strong><div class="muted">${e.cat}</div></div>
      <b>${e.amount} ج.م</b>
    </div>
  `).join('');
}

function setRepToday() {
  repMode = 'day';
  repCustomRange = null;
  document.getElementById('btnRepDay').classList.add('active');
  document.getElementById('btnRepCustom').classList.remove('active');
  document.getElementById('repDayBar').classList.remove('hidden');
  document.getElementById('repFilterBox').classList.add('hidden');
  const dayInp = document.getElementById('rSingleDay');
  if (dayInp) dayInp.value = repSelectedDay;
  renderReports();
}

function setRepSingleDay(val) {
  if (!val) return;
  repSelectedDay = val;
  repMode = 'day';
  repCustomRange = null;
  renderReports();
}

function toggleRepBox() {
  repMode = 'custom';
  document.getElementById('btnRepCustom').classList.add('active');
  document.getElementById('btnRepDay').classList.remove('active');
  document.getElementById('repDayBar').classList.add('hidden');
  document.getElementById('repFilterBox').classList.remove('hidden');
  const df = document.getElementById('rDateFrom');
  const dt = document.getElementById('rDateTo');
  if (df && !df.value) df.value = repSelectedDay;
  if (dt && !dt.value) dt.value = repSelectedDay;
}

function applyRepFilter() {
  const df = document.getElementById('rDateFrom').value;
  const tf = document.getElementById('rTimeFrom').value || '00:00';
  const dt = document.getElementById('rDateTo').value;
  const tt = document.getElementById('rTimeTo').value || '23:59';
  if (!df || !dt) return showToast('اختر التاريخ والوقت', true);
  repMode = 'custom';
  repCustomRange = {
    from: new Date(`${df}T${tf}:00`).getTime(),
    to: new Date(`${dt}T${tt}:59`).getTime()
  };
  renderReports();
  showToast('تم تحديث التقرير للنطاق المحدد ✓');
}

function renderReports() {
  const dayInp = document.getElementById('rSingleDay');
  if (dayInp && !dayInp.value) dayInp.value = repSelectedDay;

  const items = db.invoices.filter(inv => {
    const t = new Date(inv.createdAt || Date.now()).getTime();
    if (repMode === 'custom' && repCustomRange) {
      return t >= repCustomRange.from && t <= repCustomRange.to;
    }
    const start = new Date(`${repSelectedDay}T00:00:00`).getTime();
    const end = new Date(`${repSelectedDay}T23:59:59`).getTime();
    return t >= start && t <= end;
  });

  const play = items.reduce((s, i) => s + Number(i.playCost || 0), 0);
  const buf = items.reduce((s, i) => s + Number(i.bufCost || 0), 0);
  const tot = items.reduce((s, i) => s + Number(i.total || 0), 0);

  document.getElementById('repCount').textContent = items.length;
  document.getElementById('repPlay').textContent = `${play} ج.م`;
  document.getElementById('repBuf').textContent = `${buf} ج.م`;
  document.getElementById('repTot').textContent = `${tot} ج.م`;

  const srcEl = document.getElementById('repBySource');
  const payEl = document.getElementById('repByPay');
  const topBufEl = document.getElementById('repTopBuf');

  if (!items.length) {
    srcEl.className = 'muted mt';
    srcEl.textContent = 'لا توجد بيانات لهذا اليوم';
    payEl.className = 'muted mt';
    payEl.textContent = 'لا توجد بيانات لهذا اليوم';
    topBufEl.className = 'muted mt';
    topBufEl.textContent = 'لا توجد بيانات لهذا اليوم';
    return;
  }

  const byType = { device: 0, table: 0, room: 0 };
  const byPay = { cash: 0, insta: 0 };
  const prodCount = {};

  items.forEach(i => {
    const tp = i.type || 'device';
    byType[tp] = (byType[tp] || 0) + Number(i.total || 0);
    const pm = i.payMethod === 'insta' ? 'insta' : 'cash';
    byPay[pm] = (byPay[pm] || 0) + Number(i.total || 0);
    if (Array.isArray(i.orders)) {
      i.orders.forEach(o => {
        prodCount[o.name] = (prodCount[o.name] || 0) + Number(o.qty || 1);
      });
    }
  });

  srcEl.className = 'stack mt';
  srcEl.innerHTML = `
    <div class="row"><span>أجهزة</span><b>${byType.device} ج.م</b></div>
    <div class="row"><span>ترابيزات</span><b>${byType.table} ج.م</b></div>
    <div class="row"><span>غرف</span><b>${byType.room} ج.م</b></div>
  `;

  payEl.className = 'stack mt';
  payEl.innerHTML = `
    <div class="row"><span>💵 كاش</span><b>${byPay.cash} ج.م</b></div>
    <div class="row"><span>📱 إنستا باي</span><b>${byPay.insta} ج.م</b></div>
  `;

  const sortedProds = Object.entries(prodCount).sort((a, b) => b[1] - a[1]);
  topBufEl.className = 'stack mt';
  topBufEl.innerHTML = sortedProds.length
    ? sortedProds.map(([name, qty]) => `<div class="row"><span>${name}</span><b>${qty} قطعة</b></div>`).join('')
    : '<div class="muted">لا توجد مبيعات بوفيه مسجلة</div>';
}

function setBokFlt(f, btn) {
  bokFilter = f;
  document.querySelectorAll('#sec-bok .flt').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderBookings();
}

function copyBookLink() {
  const inp = document.getElementById('bookUrl');
  if (inp && navigator.clipboard) navigator.clipboard.writeText(inp.value).catch(() => {});
  showToast('تم نسخ الرابط');
}

function addBooking() {
  document.getElementById('fTitle').textContent = '📅 إضافة حجز مسبق';
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="bokCustInput" placeholder="اسم العميل">
    <select id="bokStatusInput">
      <option value="upcoming">قادم</option>
      <option value="pending">انتظار</option>
      <option value="confirmed">مؤكد</option>
    </select>
  `;
  document.getElementById('fSubmit').onclick = () => {
    const customer = (document.getElementById('bokCustInput').value || '').trim();
    if (!customer) return showToast('أدخل اسم العميل', true);
    db.bookings.unshift({
      id: Date.now(),
      customer,
      status: document.getElementById('bokStatusInput').value || 'pending'
    });
    closeM('mForm');
    renderBookings();
    saveDB();
    showToast('تمت إضافة الحجز ✓');
  };
  openM('mForm');
}

function renderBookings() {
  const list = db.bookings.filter(b => bokFilter === 'all' || b.status === bokFilter);
  document.getElementById('bokList').innerHTML = list.length ? list.map(b => `
    <div class="card row"><strong>${b.customer}</strong><span class="tag">${b.status}</span></div>
  `).join('') : '<div class="muted">لا توجد حجوزات</div>';
}

function renderShifts() {
  const box = document.getElementById('shfBox');
  const isCashier = currentUser && currentUser.role !== 'مالك';
  const hideTot = isCashier && db.settings && db.settings.hideShiftTotal;
  const hideInv = isCashier && db.settings && db.settings.hideInvoices;

  if (db.activeShift) {
    const shfInvs = db.invoices.filter(inv => inv.shiftId === db.activeShift.id);
    const shfSum = shfInvs.reduce((acc, i) => acc + Number(i.total || 0), 0);
    const openedTime = db.activeShift.startAt ? new Date(db.activeShift.startAt).toLocaleTimeString('ar-EG') : '';
    const invRows = hideInv
      ? '<div class="muted mt">قائمة الفواتير التفصيلية مخفية عن الكاشير</div>'
      : (shfInvs.length ? shfInvs.map(inv => `
          <div class="row card mt">
            <span>${inv.station}</span>
            <b>${inv.total} ج.م</b>
          </div>
        `).join('') : '<div class="muted mt">لا توجد فواتير مسجلة في هذا الشيفت بعد</div>');

    box.innerHTML = `
      <span class="tag green">الشيفت مفتوح</span>
      <h3 class="mt">${db.activeShift.openedBy || 'المالك'}</h3>
      <small class="muted">بدأ الساعة: ${openedTime}</small>
      <div class="grid-2 mt">
        <div class="card center">
          <small class="muted">عدد فواتير الشيفت</small>
          <div class="big purple mt">${hideInv ? '•••' : shfInvs.length}</div>
        </div>
        <div class="card center">
          <small class="muted">إجمالي الشيفت الحالي</small>
          <div class="big green mt">${hideTot ? 'مخفي' : `${shfSum} ج.م`}</div>
        </div>
      </div>
      <div class="mt">${invRows}</div>
      <button type="button" onclick="closeShift()" class="btn-outline full mt">إغلاق الشيفت</button>
    `;
  } else {
    const reqTxt = db.settings && db.settings.forceShift
      ? '<small class="amber mt" style="display:block;">نظام الشيفتات مفعّل: يجب فتح شيفت قبل بدء أي حجز</small>'
      : '<small class="muted mt" style="display:block;">يمكنك فتح شيفت لتتبع جلسات وفواتير الوردية</small>';
    box.innerHTML = `
      <span class="tag">لا يوجد شيفت مفتوح</span>
      <h3 class="mt">ابدأ شيفت جديد</h3>
      ${reqTxt}
      <button type="button" onclick="openShift()" class="btn-purple full mt">فتح شيفت جديد</button>
    `;
  }

  document.getElementById('shfDate').textContent = new Date().toLocaleDateString('ar-EG');
  document.getElementById('shfList').innerHTML = db.shifts.length ? db.shifts.map(s => {
    const listInv = db.invoices.filter(inv => inv.shiftId === s.id);
    const sum = s.total !== undefined ? s.total : listInv.reduce((a, b) => a + Number(b.total || 0), 0);
    return `
      <div class="card row">
        <div>
          <strong>${s.openedBy || 'المالك'}</strong>
          <div class="muted">${s.startAt ? new Date(s.startAt).toLocaleTimeString('ar-EG') : ''}</div>
        </div>
        <div style="text-align:left;">
          <span class="tag">${s.status || 'مغلق'}</span>
          <div class="mt"><b>${hideTot ? 'مخفي' : `${sum} ج.م`}</b></div>
        </div>
      </div>
    `;
  }).join('') : '<div class="muted">لا توجد شيفتات سابقة</div>';
}

function openShift() {
  db.activeShift = {
    id: Date.now(),
    openedBy: (currentUser && currentUser.name) || 'المالك',
    startAt: Date.now()
  };
  renderShifts();
  saveDB();
  showToast('تم فتح الشيفت ✓');
}

function closeShift() {
  if (!db.activeShift) return;
  const shfInvs = db.invoices.filter(inv => inv.shiftId === db.activeShift.id);
  const total = shfInvs.reduce((s, i) => s + Number(i.total || 0), 0);
  db.shifts.unshift(Object.assign({}, db.activeShift, {
    endAt: Date.now(),
    status: 'مغلق',
    total
  }));
  db.activeShift = null;
  renderShifts();
  saveDB();
  showToast('تم إغلاق الشيفت وحفظ الحساب ✓');
}

function setTab(tab, btn) {
  document.querySelectorAll('#sec-set .flt').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['prof', 'emps', 'calc', 'shft', 'qr', 'inv'].forEach(t => {
    const el = document.getElementById(`tab-${t}`);
    if (el) el.classList.toggle('hidden', t !== tab);
  });
  if (tab === 'emps') renderEmps();
}

function renderEmps() {
  const box = document.getElementById('empList');
  if (!box) return;
  const list = Array.isArray(db.emps) && db.emps.length ? db.emps : DEF_DB.emps;
  box.innerHTML = list.map(e => {
    const isOwner = e.role === 'مالك';
    return `
      <div class="card row gap">
        <div>
          <strong>${e.name}</strong>
          <div class="muted">${e.email || ''}</div>
          <div class="row gap mt" style="justify-content:flex-start;">
            <span class="tag ${isOwner ? 'amber' : 'green'}">${e.role || 'كاشير'}</span>
            <span class="muted">${isOwner ? 'كل الصلاحيات' : `${e.perms || 3} صلاحية`}</span>
          </div>
        </div>
        ${isOwner ? '' : `
          <div class="row gap">
            <button type="button" onclick="editEmp(${e.id})" class="btn-outline">✏️ صلاحيات</button>
            <button type="button" onclick="delEmp(${e.id})" class="icon-btn">🗑️</button>
          </div>
        `}
      </div>
    `;
  }).join('');
}

function editEmp(id) {
  const emp = db.emps.find(e => e.id === id);
  if (!emp) return;
  document.getElementById('fTitle').textContent = `تعديل صلاحيات ${emp.name}`;
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="empEditName" value="${emp.name}" placeholder="اسم الموظف">
    <input type="email" id="empEditEmail" value="${emp.email || ''}" placeholder="البريد الإلكتروني">
    <input type="number" id="empEditPerms" value="${emp.perms || 3}" min="1" max="10" placeholder="عدد الصلاحيات">
    <input type="text" id="empEditPin" value="${emp.pin || '0000'}" placeholder="الرقم السري (PIN)">
  `;
  document.getElementById('fSubmit').onclick = () => {
    emp.name = (document.getElementById('empEditName').value || emp.name).trim();
    emp.email = (document.getElementById('empEditEmail').value || '').trim();
    emp.perms = Number(document.getElementById('empEditPerms').value || 3);
    emp.pin = (document.getElementById('empEditPin').value || '0000').trim();
    closeM('mForm');
    renderEmps();
    populateLoginUsers();
    saveDB();
    showToast('تم حفظ بيانات الموظف ✓');
  };
  openM('mForm');
}

function delEmp(id) {
  db.emps = db.emps.filter(e => e.id !== id || e.role === 'مالك');
  renderEmps();
  populateLoginUsers();
  saveDB();
}

function addEmp() {
  document.getElementById('fTitle').textContent = '+ موظف جديد';
  document.getElementById('fBody').innerHTML = `
    <input type="text" id="empNewName" placeholder="اسم الموظف">
    <input type="email" id="empNewEmail" placeholder="البريد الإلكتروني">
    <input type="number" id="empNewPerms" value="3" min="1" max="10" placeholder="عدد الصلاحيات">
    <input type="text" id="empNewPin" value="1111" placeholder="الرقم السري (4 أرقام)">
  `;
  document.getElementById('fSubmit').onclick = () => {
    const name = (document.getElementById('empNewName').value || '').trim();
    if (!name) return showToast('أدخل اسم الموظف', true);
    db.emps.push({
      id: Date.now(),
      name,
      email: (document.getElementById('empNewEmail').value || '').trim(),
      role: 'كاشير',
      perms: Number(document.getElementById('empNewPerms').value || 3),
      pin: (document.getElementById('empNewPin').value || '1111').trim()
    });
    closeM('mForm');
    renderEmps();
    populateLoginUsers();
    saveDB();
    showToast('تم إضافة الموظف ✓');
  };
  openM('mForm');
}

function renderSettings() {
  document.getElementById('pName').value = db.owner || 'Ozil PS — Owner';
  document.getElementById('pEmail').value = db.email || '';
  document.getElementById('pRole').value = (currentUser && currentUser.role) || 'مالك';
  document.getElementById('pBiz').value = db.biz || 'Ozil PS 2';
  document.getElementById('pPin').value = db.pin || '1234';

  const s = db.settings || {};
  document.getElementById('sRound').checked = !!s.round5;
  document.getElementById('sOver').checked = !!s.overtime;
  document.getElementById('sDisc').checked = !!s.discount;
  document.getElementById('sPre').checked = !!s.prepay;
  document.getElementById('sGame').checked = !!s.gamePrice;
  document.getElementById('sShift').checked = !!s.forceShift;
  document.getElementById('sHideShf').checked = !!s.hideShiftTotal;
  document.getElementById('sHideInv').checked = !!s.hideInvoices;
  document.getElementById('sQr').checked = !!s.qrOrder;
  document.getElementById('sRec').checked = !!s.customReceipt;
  document.getElementById('recTitle').value = s.recTitle || '';
  document.getElementById('recNote').value = s.recNote || '';
  document.getElementById('recCustom').classList.toggle('hidden', !s.customReceipt);
  renderEmps();
}

function saveProf() {
  db.owner = document.getElementById('pName').value || 'Ozil PS — Owner';
  db.email = document.getElementById('pEmail').value || '';
  db.biz = document.getElementById('pBiz').value || 'Ozil PS 2';
  const newPin = (document.getElementById('pPin').value || '').trim();
  if (newPin) db.pin = newPin;
  const ownerEmp = db.emps.find(e => e.role === 'مالك');
  if (ownerEmp) {
    ownerEmp.email = db.email;
    if (newPin) ownerEmp.pin = db.pin;
  }
  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.textContent = `الرئيسية — ${db.biz}`;
  saveDB();
  showToast('تم حفظ الملف الشخصي ✓');
}

function saveAllSet() {
  const recChecked = document.getElementById('sRec').checked;
  document.getElementById('recCustom').classList.toggle('hidden', !recChecked);
  db.settings = {
    round5: document.getElementById('sRound').checked,
    overtime: document.getElementById('sOver').checked,
    discount: document.getElementById('sDisc').checked,
    prepay: document.getElementById('sPre').checked,
    gamePrice: document.getElementById('sGame').checked,
    forceShift: document.getElementById('sShift').checked,
    hideShiftTotal: document.getElementById('sHideShf').checked,
    hideInvoices: document.getElementById('sHideInv').checked,
    qrOrder: document.getElementById('sQr').checked,
    customReceipt: recChecked,
    recTitle: document.getElementById('recTitle').value,
    recNote: document.getElementById('recNote').value
  };
  saveDB();
  renderShifts();
  showToast('تم حفظ الإعدادات وتفعيلها ✓');
}

function renderAll() {
  renderDash();
  renderManage();
  renderCafe();
  renderBuf();
  renderExp();
  renderReports();
  renderBookings();
  renderShifts();
  renderSettings();
  updateNetStatusUI();
}

setInterval(() => {
  if (document.getElementById('sec-dash') && !document.getElementById('sec-dash').classList.contains('hidden')) {
    renderDash();
  }
  if (document.getElementById('mInv') && !document.getElementById('mInv').classList.contains('hidden')) {
    renderInv();
  }
}, 1000);

setInterval(() => {
  if (navigator.onLine && hasPendingSync()) {
    flushPendingSync();
  }
}, 10000);

window.addEventListener('online', () => {
  flushPendingSync();
});

window.addEventListener('offline', () => {
  updateNetStatusUI();
  showToast('انقطع الإنترنت — سيتم حفظ العمليات ومزامنتها تلقائياً', true);
});

window.addEventListener('DOMContentLoaded', () => {
  const savedBg = localStorage.getItem(BG_STORAGE_KEY);
  if (savedBg) applyCustomBg(savedBg);
  const sel = document.getElementById('loginUser');
  if (sel) sel.addEventListener('change', applySavedPassForSelected);
  const recChk = document.getElementById('sRec');
  if (recChk) recChk.addEventListener('change', () => {
    document.getElementById('recCustom').classList.toggle('hidden', !recChk.checked);
  });
  updateNetStatusUI();
  restoreSessionState();
  loadBranch(branch);
});