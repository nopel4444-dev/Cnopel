let db = JSON.parse(localStorage.getItem('cnopel_pro_v2')) || {
  prof: { name: 'C.Nopel — Owner', email: 'cnopel@pos.com', role: 'مالك', biz: 'C.Nopel' },
  set: { round: false, over: true, disc: false, pre: false, game: false, shift: false, hideShf: false, hideInv: false, qr: false, rec: false, recTitle: 'C.Nopel', recNote: 'شكراً لزيارتكم' },
  activeShift: null,
  shifts: [],
  emps: [{ id: 1, name: 'C.Nopel — Owner', email: 'cnopel@pos.com', role: 'مالك', perms: 3 }],
  stations: [
    { id: 1, name: 'جهاز 1', type: 'device', tag: 'PS4', s: 30, m: 40, g: 15, maint: false, act: null },
    { id: 2, name: 'جهاز 2', type: 'device', tag: 'PS4', s: 30, m: 40, g: 15, maint: false, act: null },
    { id: 3, name: 'جهاز 3', type: 'device', tag: 'PS4', s: 30, m: 40, g: 15, maint: false, act: null },
    { id: 4, name: 'جهاز 4', type: 'device', tag: 'PS4', s: 30, m: 40, g: 15, maint: false, act: null },
    { id: 5, name: 'بينج بونج 1', type: 'table', tag: 'ترابيزة', s: 30, m: 30, g: 20, maint: false, act: null },
    { id: 6, name: 'غرفة VIP 1', type: 'room', tag: 'غرفة', s: 40, m: 50, g: 25, maint: false, act: null },
    { id: 7, name: 'طاولة 1', type: 'cafe', tag: 'كافيه', s: 0, m: 0, g: 0, maint: false, act: null }
  ],
  prods: [
    { id: 1, name: 'اندومي صغير', p: 15, st: 30 },
    { id: 2, name: 'نسكافيه', p: 15, st: 15 },
    { id: 3, name: 'بطاطس بانيه', p: 30, st: 50 },
    { id: 4, name: 'شاي', p: 10, st: 40 }
  ],
  invs: [],
  exps: [],
  books: []
};

let flt = 'all', expFlt = 'all', bokFlt = 'all', mngType = 'device', selId = null, tmpMode = 'single', tmpTime = 'open', payMethod = 'cash', toastTimer = null;
let curBranch = localStorage.getItem('cnopel_branch') || 'b1';
const getDbUrl = () => 'https://' + 'cnopel-default-rtdb.' + 'firebaseio.com' + '/cnopel_' + curBranch + '.json';
const save = () => {
  t('cnopel_pro_' + curBranch, JSON.stringify(db));
  fetch(getDbUrl(), { method: 'PUT', body: JSON.stringify(db) }).catch(() => {});
};
async function syncCloud() {
  try {
    const res = await fetch(getDbUrl());
    const data = await res.json();
    if (data && data.stations) {
      db = data;
      db.shifts = db.shifts || []; db.invs = db.invs || []; db.exps = db.exps || []; db.books = db.books || []; db.emps = db.emps || []; db.stations.forEach(s => { if (s.act) s.act.ord = s.act.ord || []; });
      localStorage.setItem('cnopel_pro_' + curBranch, JSON.stringify(db));
      if (!document.getElementById('sec-dash').classList.contains('hidden')) renderDash();
      if (!document.getElementById('sec-rep').classList.contains('hidden')) renderRep();
      if (!document.getElementById('sec-shf').classList.contains('hidden')) renderShf();
      if (!document.getElementById('sec-exp').classList.contains('hidden')) renderExp();
    }
  } catch (e) {}
}

syncCloud();
setInterval(syncCloud, 4000);


function notify(msg) {
  const t = document.getElementById('toast');
  t.innerText = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
}

function openForm(title, html, onSave) {
  document.getElementById('fTitle').innerText = title;
  document.getElementById('fBody').innerHTML = html;
  document.getElementById('fSubmit').onclick = () => { if (onSave() !== false) closeM('mForm'); };
  document.getElementById('mForm').classList.remove('hidden');
}

const toggleMenu = () => { document.getElementById('menu').classList.toggle('open'); document.getElementById('overlay').classList.toggle('hidden'); };
const toggleTheme = () => document.body.classList.toggle('light');
const fmt = ms => { let s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(v => String(v).padStart(2, '0')).join(':'); };
const getElapsed = act => !act ? 0 : (act.paused ? act.acc : act.acc + (Date.now() - act.t));

function calcCost(st) {
  if (!st.act || st.type === 'cafe') return 0;
  if (st.act.m === 'game') return st.g || st.s;
  let el = getElapsed(st.act);
  if (st.act.limit && !db.set.over) el = Math.min(el, st.act.limit * 60000);
  let c = (el / 3600000) * (st.act.m === 'multi' ? st.m : st.s);
  return db.set.round && c > 0 ? Math.ceil(c / 5) * 5 : Math.round(c);
}

function go(p, btn) {
  toggleMenu();
  if (btn) { document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
  document.querySelectorAll('main > section').forEach(e => e.classList.add('hidden'));
  if (['dev', 'tbl', 'rom'].includes(p)) {
    mngType = p === 'dev' ? 'device' : p === 'tbl' ? 'table' : 'room';
    document.getElementById('sec-manage').classList.remove('hidden');
    renderMng();
  } else {
    document.getElementById('sec-' + p).classList.remove('hidden');
    if (p === 'dash') renderDash();
    if (p === 'caf') renderCaf();
    if (p === 'buf') renderBuf();
    if (p === 'exp') renderExp();
    if (p === 'rep') renderRep();
    if (p === 'bok') renderBok();
    if (p === 'shf') renderShf();
    if (p === 'set') loadSet();
  }
}

function setFlt(t, btn) {
  flt = t;
  document.querySelectorAll('#sec-dash .flt').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderDash();
}

function renderDash() {
  document.getElementById('pageTitle').innerText = 'الرئيسية — ' + db.prof.biz;
  document.getElementById('sideOwner').innerText = db.prof.name;
  const list = db.stations.filter(s => s.type !== 'cafe' && (flt === 'all' || s.type === flt));
  document.getElementById('actCount').innerText = db.stations.filter(s => s.act).length;
  document.getElementById('grid').innerHTML = list.map(st => {
    if (st.maint) return '<div class="card center"><div class="row"><span class="amber">🔧</span><span class="tag">' + st.tag + '</span></div><h3 class="mt">' + st.name + '</h3><p class="amber mt">في الصيانة</p></div>';
    if (st.act) {
      let el = getElapsed(st.act), show = st.act.limit ? Math.max(0, st.act.limit * 60000 - el) : el;
      return '<div class="card active ' + (st.act.paused ? 'paused' : '') + ' center"><div class="row"><span class="' + (st.act.paused ? 'amber' : 'green') + '">●</span><span class="tag">' + st.tag + '</span></div><h3 class="mt">' + st.name + '</h3><p class="big ' + (st.act.paused ? 'amber' : 'green') + ' mt">' + fmt(show) + '</p><small class="muted">' + (st.act.paused ? 'متوقف مؤقتاً' : (st.act.m === 'multi' ? 'ملتي' : st.act.m === 'game' ? 'سعر الجيم' : 'سنجل')) + '</small><button onclick="openInv(' + st.id + ')" class="btn-green full mt">الفاتورة ←</button></div>';
    }
    return '<div class="card center"><div class="row"><span class="muted">●</span><span class="tag">' + st.tag + '</span></div><h3 class="mt">' + st.name + '</h3><p class="muted mt">👤 ' + st.s + ' | 👥 ' + st.m + '</p><button onclick="openStart(' + st.id + ')" class="btn-purple full mt">ابدأ الحجز ▶</button></div>';
  }).join('');
}

function openStart(id) {
  if (db.set.shift && !db.activeShift) return notify('⚠️ يجب فتح شيفت أولاً من القائمة!');
  selId = id;
  const st = db.stations.find(s => s.id === id);
  document.getElementById('mTitle').innerText = st.name;
  document.getElementById('pS').innerText = st.s + ' ج.م';
  document.getElementById('pM').innerText = st.m + ' ج.م';
  document.getElementById('pG').innerText = (st.g || st.s) + ' ج.م';
  document.getElementById('btnG').classList.toggle('hidden', !db.set.game);
  selMode('single');
  selTime('open');
  document.getElementById('mStart').classList.remove('hidden');
}

function selMode(m) {
  tmpMode = m;
  ['btnS', 'btnM', 'btnG'].forEach(id => document.getElementById(id).classList.remove('active'));
  document.getElementById(m === 'single' ? 'btnS' : m === 'multi' ? 'btnM' : 'btnG').classList.add('active');
}

function selTime(t) {
  tmpTime = t;
  document.getElementById('btnOpen').classList.toggle('active', t === 'open');
  document.getElementById('btnFixed').classList.toggle('active', t === 'fixed');
  document.getElementById('limBox').classList.toggle('hidden', t !== 'fixed');
}

function confirmStart() {
  const st = db.stations.find(s => s.id === selId);
  let limit = tmpTime === 'fixed' ? Number(document.getElementById('sMins').value) : null;
  let startStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  st.act = { t: Date.now(), acc: 0, paused: false, m: tmpMode, limit, startStr, ord: [] };
  save(); closeM('mStart'); renderDash();
  notify(db.set.pre ? '✅ تم بدء الحجز (مدفوع مقدماً)' : '▶️ تم بدء الحجز على ' + st.name);
}

function closeM(id) { document.getElementById(id).classList.add('hidden'); }
function quickInvoice() { const act = db.stations.find(s => s.act); if (!act) return notify('لا يوجد أجهزة شغالة حالياً'); openInv(act.id); }

function openInv(id) {
  selId = id;
  document.getElementById('iDisc').value = 0;
  document.getElementById('dBox').classList.toggle('hidden', !db.set.disc);
  document.getElementById('mInv').classList.remove('hidden');
  renderInv();
}
function setInvMode(m) { db.stations.find(s => s.id === selId).act.m = m; save(); renderInv(); renderDash(); }
function togglePause() {
  const act = db.stations.find(s => s.id === selId).act;
  if (act.paused) { act.t = Date.now(); act.paused = false; } else { act.acc += Date.now() - act.t; act.paused = true; }
  save(); renderInv(); renderDash();
}
function changeLimit() {
  const st = db.stations.find(s => s.id === selId);
  openForm('تعديل مدة الحجز', '<label class="muted">الوقت بالدقيقة (0 لوقت مفتوح):</label><input type="number" id="fLim" value="' + (st.act.limit || 0) + '">', () => {
    const m = Number(document.getElementById('fLim').value);
    st.act.limit = m > 0 ? m : null; save(); renderInv(); notify('⏱️ تم تحديث الوقت');
  });
}
function transferStation() {
  const free = db.stations.filter(s => !s.act && !s.maint && s.type !== 'cafe');
  if (!free.length) return notify('لا يوجد أجهزة متاحة للنقل');
  openForm('نقل إلى جهاز آخر', '<label class="muted">اختر الجهاز المتاح:</label><select id="fTr">' + free.map(s => '<option value="' + s.id + '">' + s.name + '</option>').join('') + '</select>', () => {
    const toId = Number(document.getElementById('fTr').value), old = db.stations.find(s => s.id === selId), nxt = db.stations.find(s => s.id === toId);
    nxt.act = old.act; old.act = null; selId = nxt.id; save(); renderInv(); renderDash(); notify('🔄 تم النقل إلى ' + nxt.name);
  });
}
function toggleBufPicker() { document.getElementById('iBtns').classList.toggle('hidden'); }
function selPay(p) {
  payMethod = p;
  document.getElementById('payCash').classList.toggle('active', p === 'cash');
  document.getElementById('payInsta').classList.toggle('active', p === 'insta');
}
function renderInv() {
  const st = db.stations.find(s => s.id === selId);
  if (!st || !st.act) return;
  document.getElementById('iName').innerText = st.name;
  document.getElementById('iStartAt').innerText = st.type === 'cafe' ? '☕ طاولة كافيه' : '🕒 بدأ الساعة ' + st.act.startStr;
  document.getElementById('iTime').innerText = st.type === 'cafe' ? 'طلبات كافيه' : fmt(getElapsed(st.act));
  document.getElementById('btnPause').innerText = st.act.paused ? '▶ استئناف' : '⏸ إيقاف مؤقت';
  document.getElementById('invS').classList.toggle('active', st.act.m === 'single');
  document.getElementById('invM').classList.toggle('active', st.act.m === 'multi');
  const tc = calcCost(st), bc = st.act.ord.reduce((a, b) => a + b.p, 0), d = Number(document.getElementById('iDisc').value) || 0;
  document.getElementById('iTimeCost').innerText = tc + ' ج.م';
  document.getElementById('iBufCost').innerText = bc + ' ج.م';
  document.getElementById('iTotal').innerText = Math.max(0, tc + bc - d) + ' ج.م';
  document.getElementById('iOrders').innerHTML = st.act.ord.map((o, idx) => '<div class="row"><span>' + o.name + '</span><span>' + o.p + ' ج.م <button onclick="remOrd(' + idx + ')" class="btn-red" style="padding:2px 6px;font-size:11px">✕</button></span></div>').join('');
  document.getElementById('iBtns').innerHTML = db.prods.map(p => '<button onclick="addOrd(' + p.id + ')" class="btn-outline">' + p.name + ' (' + p.p + ')</button>').join('');
}
function addOrd(pid) {
  const p = db.prods.find(x => x.id === pid);
  if (p.st <= 0) return notify('⚠️ نفد المخزون من ' + p.name);
  p.st--;
  db.stations.find(s => s.id === selId).act.ord.push({ id: p.id, name: p.name, p: p.p });
  save(); renderInv();
}
function remOrd(idx) {
  const st = db.stations.find(s => s.id === selId), item = st.act.ord.splice(idx, 1)[0], p = db.prods.find(x => x.id === item.id);
  if (p) p.st++;
  save(); renderInv();
}
function payInv() {
  const st = db.stations.find(s => s.id === selId), tc = calcCost(st), bc = st.act.ord.reduce((a, b) => a + b.p, 0), d = Number(document.getElementById('iDisc').value) || 0;
  const tot = Math.max(0, tc + bc - d);
  db.invs.unshift({ st: st.name, type: st.type, tc, bc, tot, pay: payMethod === 'cash' ? 'كاش' : 'انستاباي', t: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) });
  st.act = null; save(); closeM('mInv'); renderDash(); renderCaf(); notify('✅ تم تحصيل ' + tot + ' ج.م بنجاح');
}

function renderMng() {
  document.getElementById('mngTitle').innerText = { device: 'الأجهزة', table: 'الترابيزات', room: 'الغرف' }[mngType];
  document.getElementById('mngAddBtn').innerText = { device: '+ جهاز جديد', table: '+ ترابيزة جديدة', room: '+ غرفة جديدة' }[mngType];
  const list = db.stations.filter(s => s.type === mngType);
  document.getElementById('mngCount').innerText = list.length + ' مسجل';
  document.getElementById('mngList').innerHTML = list.map(s => '<div class="card"><div class="row"><div><div class="row gap"><h3>' + s.name + '</h3><span class="tag">' + s.tag + '</span></div><p class="muted mt">👤 سنجل: ' + s.s + ' ج.م/س &nbsp; 👥 ملتي: ' + s.m + ' ج.م/س</p><span class="' + (s.act ? 'badge-busy' : 'badge-free') + ' mt">' + (s.act ? 'مشغول' : 'متاح') + '</span></div><div class="row gap"><button onclick="editSt(' + s.id + ')" class="icon-btn">✏️</button><button onclick="toggleMaint(' + s.id + ')" class="icon-btn">🔧</button><button onclick="delSt(' + s.id + ')" class="btn-red">🗑️</button></div></div></div>').join('');
}
function addStation() {
  openForm('إضافة جديد', '<input type="text" id="fN" placeholder="الاسم (مثلاً: جهاز 5)"><input type="number" id="fS" placeholder="سعر الساعة سنجل"><input type="number" id="fM" placeholder="سعر الساعة ملتي">', () => {
    const name = document.getElementById('fN').value.trim(), s = Number(document.getElementById('fS').value), m = Number(document.getElementById('fM').value);
    if (!name || !s) { notify('⚠️ أدخل الاسم والسعر'); return false; }
    db.stations.push({ id: Date.now(), name, type: mngType, tag: mngType === 'table' ? 'ترابيزة' : mngType === 'room' ? 'غرفة' : 'PS4', s, m: m || s, g: s, maint: false, act: null });
    save(); renderMng(); notify('✅ تمت الإضافة بنجاح');
  });
}
function editSt(id) {
  const st = db.stations.find(s => s.id === id);
  openForm('تعديل ' + st.name, '<input type="text" id="fN" value="' + st.name + '"><input type="number" id="fS" value="' + st.s + '"><input type="number" id="fM" value="' + st.m + '">', () => {
    const n = document.getElementById('fN').value.trim(), s = Number(document.getElementById('fS').value), m = Number(document.getElementById('fM').value);
    if (!n || !s) return false;
    st.name = n; st.s = s; st.m = m || s; save(); renderMng(); notify('✅ تم التعديل');
  });
}
function toggleMaint(id) { const st = db.stations.find(s => s.id === id); st.maint = !st.maint; save(); renderMng(); notify(st.maint ? '🔧 تم التحويل للصيانة' : '✅ عاد للعمل'); }
function delSt(id) { db.stations = db.stations.filter(s => s.id !== id); save(); renderMng(); notify('🗑️ تم الحذف'); }
function renderCaf() {
  const list = db.stations.filter(s => s.type === 'cafe');
  document.getElementById('cafCount').innerText = list.length + ' طاولة مسجلة';
  document.getElementById('cafList').innerHTML = list.map(s => '<div class="card"><div class="row"><div><h3>' + s.name + '</h3><span class="' + (s.act ? 'badge-busy' : 'badge-free') + ' mt">' + (s.act ? 'مشغولة' : 'متاحة') + '</span></div><div class="row gap"><button onclick="openCafe(' + s.id + ')" class="btn-purple">' + (s.act ? 'الفاتورة' : 'فتح طاولة') + '</button><button onclick="delSt(' + s.id + ');renderCaf()" class="btn-red">🗑️</button></div></div></div>').join('');
}
function addCafeTable() {
  openForm('إضافة طاولة كافيه', '<input type="text" id="fN" placeholder="اسم الطاولة (مثلاً: طاولة 2)">', () => {
    const name = document.getElementById('fN').value.trim(); if (!name) return false;
    db.stations.push({ id: Date.now(), name, type: 'cafe', tag: 'كافيه', s: 0, m: 0, act: null }); save(); renderCaf(); notify('✅ تمت إضافة الطاولة');
  });
}
function openCafe(id) { const st = db.stations.find(s => s.id === id); if (!st.act) st.act = { t: Date.now(), acc: 0, paused: false, m: 'cafe', limit: null, startStr: '', ord: [] }; save(); openInv(id); }

function renderBuf() {
  const low = db.prods.filter(p => p.st <= 5).map(p => p.name), al = document.getElementById('lowAlert');
  if (low.length) { al.innerText = '⚠️ مخزون منخفض: ' + low.join('، '); al.classList.remove('hidden'); } else al.classList.add('hidden');
  document.getElementById('bufList').innerHTML = db.prods.map(p => '<div class="card center"><h3>' + p.name + '</h3><p class="purple mt">' + p.p + ' ج.م</p><small class="' + (p.st <= 5 ? 'amber' : 'green') + '">مخزون: ' + p.st + '</small><div class="row gap mt"><button onclick="restock(' + p.id + ')" class="btn-outline full">+ مخزون</button><button onclick="delProd(' + p.id + ')" class="btn-red">✕</button></div></div>').join('');
}
function addProd() {
  openForm('إضافة صنف للبوفيه', '<input type="text" id="fN" placeholder="اسم الصنف"><input type="number" id="fP" placeholder="السعر"><input type="number" id="fS" placeholder="الكمية بالمخزون">', () => {
    const name = document.getElementById('fN').value.trim(), p = Number(document.getElementById('fP').value), st = Number(document.getElementById('fS').value);
    if (!name || !p) return false;
    db.prods.push({ id: Date.now(), name, p, st: st || 0 }); save(); renderBuf(); notify('✅ تم إضافة الصنف');
  });
}
function restock(id) {
  openForm('تزويد المخزون', '<input type="number" id="fQ" placeholder="الكمية المضافة">', () => {
    const q = Number(document.getElementById('fQ').value); if (q <= 0) return false;
    db.prods.find(p => p.id === id).st += q; save(); renderBuf(); notify('✅ تم تحديث المخزون');
  });
}
function delProd(id) { db.prods = db.prods.filter(p => p.id !== id); save(); renderBuf(); notify('🗑️ تم حذف الصنف'); }

function setExpFlt(c, btn) { expFlt = c; document.querySelectorAll('#sec-exp .flt').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); renderExp(); }
function renderExp() {
  const tot = db.exps.reduce((a, b) => a + b.val, 0), caf = db.exps.filter(e => e.sec === 'كافيه').reduce((a, b) => a + b.val, 0), ps = tot - caf;
  document.getElementById('expTot').innerText = tot + ' ج.م'; document.getElementById('expCaf').innerText = caf + ' ج.م'; document.getElementById('expPs').innerText = ps + ' ج.م';
  const list = db.exps.filter(e => expFlt === 'all' || e.cat === expFlt);
  document.getElementById('expList').innerHTML = list.length ? list.map(e => '<div class="card row"><div><h3>' + e.title + ' <span class="tag">' + e.cat + '</span></h3><p class="muted">' + e.sec + ' • ' + e.t + '</p></div><span class="amber">-' + e.val + ' ج.م</span></div>').join('') : '<div class="card center muted">لا توجد مصروفات</div>';
}
function addExp() {
  openForm('تسجيل مصروف جديد', '<input type="text" id="fT" placeholder="بيان المصروف"><input type="number" id="fV" placeholder="المبلغ"><select id="fC"><option>مستلزمات</option><option>فواتير ومرافق</option><option>صيانة</option><option>إيجار</option><option>رواتب</option><option>تسويق</option><option>أخرى</option></select><select id="fS"><option>بلايستيشن</option><option>كافيه</option></select>', () => {
    const title = document.getElementById('fT').value.trim(), val = Number(document.getElementById('fV').value), cat = document.getElementById('fC').value, sec = document.getElementById('fS').value;
    if (!title || val <= 0) return false;
    db.exps.unshift({ title, val, cat, sec, t: new Date().toLocaleDateString('ar-EG') }); save(); renderExp(); notify('💸 تم تسجيل المصروف');
  });
}

function renderRep() {
  const play = db.invs.reduce((a, b) => a + b.tc, 0), buf = db.invs.reduce((a, b) => a + b.bc, 0);
  document.getElementById('repCount').innerText = db.invs.length; document.getElementById('repPlay').innerText = play + ' ج.م'; document.getElementById('repBuf').innerText = buf + ' ج.م'; document.getElementById('repTot').innerText = (play + buf) + ' ج.م';
  document.getElementById('repSrc').innerText = db.invs.length ? '🎮 اللعب: ' + play + ' ج.م | ☕ البوفيه: ' + buf + ' ج.م' : 'لا توجد بيانات لهذا اليوم';
  const cash = db.invs.filter(i => i.pay === 'كاش').reduce((a, b) => a + b.tot, 0), insta = db.invs.filter(i => i.pay !== 'كاش').reduce((a, b) => a + b.tot, 0);
  document.getElementById('repPay').innerText = db.invs.length ? '💵 كاش: ' + cash + ' ج.م | 📱 انستاباي: ' + insta + ' ج.م' : 'لا توجد بيانات لهذا اليوم';
}

function setBokFlt(f, btn) { bokFlt = f; document.querySelectorAll('#sec-bok .flt').forEach(b => b.classList.remove('active')); if (btn) btn.classList.add('active'); renderBok(); }
function copyBookLink() { navigator.clipboard?.writeText(document.getElementById('bookUrl').value); notify('📋 تم نسخ رابط الحجز'); }
function addBooking() {
  openForm('إضافة حجز مسبق', '<input type="text" id="fN" placeholder="اسم العميل"><input type="text" id="fS" placeholder="الجهاز أو الغرفة"><input type="text" id="fT" placeholder="الموعد (مثلاً: اليوم 9 مساءً)">', () => {
    const name = document.getElementById('fN').value.trim(), st = document.getElementById('fS').value.trim(), time = document.getElementById('fT').value.trim();
    if (!name || !st) return false;
    db.books.unshift({ id: Date.now(), name, st, time: time || 'اليوم', status: 'pending' }); save(); renderBok(); notify('📅 تم إضافة الحجز');
  });
}
function renderBok() {
  const list = db.books.filter(b => bokFlt === 'all' || b.status === bokFlt || (bokFlt === 'upcoming' && b.status !== 'done'));
  document.getElementById('bokList').innerHTML = list.length ? list.map(b => '<div class="card row"><div><h3>' + b.name + ' <span class="tag">' + b.st + '</span></h3><p class="muted">' + b.time + '</p></div><button onclick="confBok(' + b.id + ')" class="btn-green">' + (b.status === 'confirmed' ? '✅ مؤكد' : 'تأكيد') + '</button></div>').join('') : '<div class="card center muted">لا توجد حجوزات</div>';
}
function confBok(id) { db.books.find(b => b.id === id).status = 'confirmed'; save(); renderBok(); notify('✅ تم تأكيد الحجز'); }

function renderShf() {
  document.getElementById('shfDate').innerText = new Date().toLocaleDateString('ar-EG');
  const box = document.getElementById('shfBox');
  if (db.activeShift) box.innerHTML = '<h3 class="green">● شيفت مفتوح حالياً</h3><p class="muted mt">بدأ الساعة: ' + db.activeShift.start + ' | عهدة: ' + db.activeShift.cash + ' ج.م</p><button onclick="toggleShift()" class="btn-red full mt">إغلاق الشيفت الحالي</button>';
  else box.innerHTML = '<p class="muted">لا يوجد شيفت مفتوح حالياً</p><button onclick="toggleShift()" class="btn-purple full mt">بدء الشيفت ←</button>';
  document.getElementById('shfList').innerHTML = db.shifts.length ? db.shifts.map(s => '<div class="card"><h3>شيفت (' + s.start + ' - ' + s.end + ')</h3><p class="muted mt">عهدة: ' + s.cash + ' ج.م</p></div>').join('') : '<div class="card center muted">لا توجد شيفتات مسجلة</div>';
}
function toggleShift() {
  if (db.activeShift) {
    db.activeShift.end = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    db.shifts.unshift(db.activeShift); db.activeShift = null; save(); renderShf(); notify('🔒 تم إغلاق الشيفت');
  } else {
    openForm('بدء شيفت جديد', '<input type="number" id="fC" placeholder="مبلغ العهدة الافتتاحية بالدرج">', () => {
      const cash = Number(document.getElementById('fC').value) || 0;
      db.activeShift = { start: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }), cash };
      save(); renderShf(); notify('⏱️ تم فتح الشيفت بنجاح');
    });
  }
}

function setTab(t, btn) {
  document.querySelectorAll('#sec-set .flt').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['prof', 'emps', 'calc', 'shft', 'qr', 'inv'].forEach(id => document.getElementById('tab-' + id).classList.add('hidden'));
  document.getElementById('tab-' + t).classList.remove('hidden');
}
function loadSet() {
  document.getElementById('pName').value = db.prof.name; document.getElementById('pEmail').value = db.prof.email; document.getElementById('pRole').value = db.prof.role; document.getElementById('pBiz').value = db.prof.biz;
  document.getElementById('empList').innerHTML = db.emps.map(e => '<div class="card row"><div class="row gap"><div class="avatar">' + e.name[0] + '</div><div><h3>' + e.name + ' <span class="badge-role">' + e.role + '</span></h3><p class="muted">' + e.email + '</p></div></div><span class="tag">' + e.perms + ' صلاحيات</span></div>').join('');
  document.getElementById('sRound').checked = db.set.round; document.getElementById('sOver').checked = db.set.over; document.getElementById('sDisc').checked = db.set.disc;
  document.getElementById('sPre').checked = db.set.pre; document.getElementById('sGame').checked = db.set.game; document.getElementById('sShift').checked = db.set.shift;
  document.getElementById('sHideShf').checked = db.set.hideShf; document.getElementById('sHideInv').checked = db.set.hideInv; document.getElementById('sQr').checked = db.set.qr;
  document.getElementById('sRec').checked = db.set.rec; document.getElementById('recCustom').classList.toggle('hidden', !db.set.rec);
}
function saveProf() { db.prof.name = document.getElementById('pName').value; db.prof.email = document.getElementById('pEmail').value; db.prof.biz = document.getElementById('pBiz').value; save(); renderDash(); notify('✅ تم حفظ الملف الشخصي'); }
function addEmp() {
  openForm('إضافة موظف جديد', '<input type="text" id="fN" placeholder="اسم الموظف"><input type="text" id="fE" placeholder="البريد الإلكتروني"><select id="fR"><option>كاشير</option><option>مدير</option></select>', () => {
    const name = document.getElementById('fN').value.trim(), email = document.getElementById('fE').value.trim(), role = document.getElementById('fR').value;
    if (!name) return false;
    db.emps.push({ id: Date.now(), name, email: email || 'staff@cnopel.com', role, perms: role === 'مدير' ? 3 : 2 }); save(); loadSet(); notify('✅ تم إضافة الموظف');
  });
}
function saveAllSet() {
  db.set.round = document.getElementById('sRound').checked; db.set.over = document.getElementById('sOver').checked; db.set.disc = document.getElementById('sDisc').checked;
  db.set.pre = document.getElementById('sPre').checked; db.set.game = document.getElementById('sGame').checked; db.set.shift = document.getElementById('sShift').checked;
  db.set.hideShf = document.getElementById('sHideShf').checked; db.set.hideInv = document.getElementById('sHideInv').checked; db.set.qr = document.getElementById('sQr').checked;
  db.set.rec = document.getElementById('sRec').checked; document.getElementById('recCustom').classList.toggle('hidden', !db.set.rec);
  save(); notify('💾 تم حفظ الإعدادات بنجاح');
}

renderDash();
setInterval(() => {
  if (!document.getElementById('sec-dash').classList.contains('hidden')) renderDash();
  if (!document.getElementById('mInv').classList.contains('hidden')) renderInv();
}, 1000);
let curUser = JSON.parse(sessionStorage.getItem('cnopel_user')) || null;

function initLogin() {
  const sel = document.getElementById('loginUser');
  if (!sel) return;
  sel.innerHTML = db.emps.map(e => '<option value="' + e.id + '">' + e.name + ' (' + e.role + ')</option>').join('');
  if (curUser) {
    document.getElementById('loginScreen').classList.add('hidden');
    applyRole();
  } else {
    document.getElementById('loginScreen').classList.remove('hidden');
  }
}

function doLogin() {
  const id = Number(document.getElementById('loginUser').value);
  const pin = document.getElementById('loginPin').value.trim();
  const emp = db.emps.find(e => e.id === id);
  const validPin = emp.pin || (emp.role === 'مالك' ? '1234' : '0000');
  if (pin !== validPin) return notify('❌ الرقم السري غير صحيح');
  curUser = emp;
  sessionStorage.setItem('cnopel_user', JSON.stringify(emp));
  document.getElementById('loginPin').value = '';
  document.getElementById('loginScreen').classList.add('hidden');
  applyRole();
  notify('👋 أهلاً بك، ' + emp.name);
}

function doLogout() {
  curUser = null;
  sessionStorage.removeItem('cnopel_user');
  if (document.getElementById('menu').classList.contains('open')) toggleMenu();
  initLogin();
  notify('🔒 تم تسجيل الخروج');
}

function applyRole() {
  if (!curUser) return;
  document.getElementById('sideOwner').innerText = curUser.name;
  document.getElementById('sideRole').innerText = curUser.role;
  const isStaff = curUser.role === 'كاشير';
  document.querySelectorAll('.nav-item').forEach(btn => {
    if (btn.innerText.includes('إعدادات') || btn.innerText.includes('تقارير')) {
      btn.classList.toggle('hidden', isStaff && db.set.hideShf);
    }
  });
}

const oldLoadSet = loadSet;
loadSet = function() {
  oldLoadSet();
  const owner = db.emps.find(e => e.role === 'مالك');
  if (owner && document.getElementById('pPin')) document.getElementById('pPin').value = owner.pin || '1234';
};

saveProf = function() {
  db.prof.name = document.getElementById('pName').value;
  db.prof.email = document.getElementById('pEmail').value;
  db.prof.biz = document.getElementById('pBiz').value;
  const newPin = document.getElementById('pPin')?.value.trim();
  const owner = db.emps.find(e => e.role === 'مالك');
  if (owner) {
    owner.name = db.prof.name;
    if (newPin) owner.pin = newPin;
  }
  save(); renderDash(); notify('✅ تم حفظ البيانات والرقم السري');
};

addEmp = function() {
  openForm('إضافة موظف جديد', '<input type="text" id="fN" placeholder="اسم الموظف"><input type="number" id="fPin" placeholder="الرقم السري (PIN) للموظف"><select id="fR"><option>كاشير</option><option>مدير</option></select>', () => {
    const name = document.getElementById('fN').value.trim();
    const pin = document.getElementById('fPin').value.trim() || '0000';
    const role = document.getElementById('fR').value;
    if (!name) return false;
    db.emps.push({ id: Date.now(), name, email: 'staff@cnopel.com', role, pin, perms: role === 'مدير' ? 3 : 2 });
    save(); loadSet(); notify('✅ تم إضافة الموظف برقم سري: ' + pin);
  });
};

initLogin();
toggleShift = function() {
  if (db.activeShift) {
    if (curUser && db.activeShift.by && db.activeShift.by !== curUser.name) {
      return notify('⛔ الشيفت مفتوح حالياً مع (' + db.activeShift.by + ') — لا يمكن إغلاقه');
    }
    db.activeShift.end = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    db.shifts.unshift(db.activeShift); db.activeShift = null; save(); renderShf(); notify('🔒 تم إغلاق الشيفت');
  } else {
    openForm('بدء شيفت جديد', '<input type="number" id="fC" placeholder="مبلغ العهدة الافتتاحية بالدرج">', () => {
      const cash = Number(document.getElementById('fC').value) || 0;
      const by = curUser ? curUser.name : 'غير محدد';
      db.activeShift = { start: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }), cash, by };
      save(); renderShf(); notify('⏱️ تم فتح الشيفت باسم: ' + by);
    });
  }
};

renderShf = function() {
  document.getElementById('shfDate').innerText = new Date().toLocaleDateString('ar-EG');
  const box = document.getElementById('shfBox');
  if (db.activeShift) {
    const isOther = curUser && db.activeShift.by && db.activeShift.by !== curUser.name;
    box.innerHTML = '<h3 class="green">● شيفت مفتوح حالياً</h3><p class="muted mt">بدأ الساعة: ' + db.activeShift.start + ' | عهدة: ' + db.activeShift.cash + ' ج.م<br><span class="amber">👤 المسؤول: ' + (db.activeShift.by || '') + '</span></p>' + (isOther ? '<p class="amber mt">👁️ وضع المتابعة فقط (لا يمكن التعديل)</p>' : '<button onclick="toggleShift()" class="btn-red full mt">إغلاق الشيفت الحالي</button>');
  } else {
    box.innerHTML = '<p class="muted">لا يوجد شيفت مفتوح حالياً</p><button onclick="toggleShift()" class="btn-purple full mt">بدء الشيفت ←</button>';
  }
  document.getElementById('shfList').innerHTML = db.shifts.length ? db.shifts.map(s => '<div class="card"><h3>شيفت ' + (s.by ? '(' + s.by + ') ' : '') + '(' + s.start + ' - ' + s.end + ')</h3><p class="muted mt">عهدة: ' + s.cash + ' ج.م</p></div>').join('') : '<div class="card center muted">لا توجد شيفتات مسجلة</div>';
};

const checkLock = () => db.activeShift && db.activeShift.by && curUser && db.activeShift.by !== curUser.name;

openStart = function(id) {
    if (checkLock()) return notify('⛔ الشيفت مفتوح مع (' + db.activeShift.by + ') — متابعة فقط');
  if (db.set.shift && !db.activeShift) return notify('⚠️ يجب فتح شيفت أولاً من القائمة!');
  selId = id;
  const st = db.stations.find(s => s.id === id);
  document.getElementById('mTitle').innerText = st.name;
  document.getElementById('pS').innerText = st.s + ' ج.م';
  document.getElementById('pM').innerText = st.m + ' ج.م';
  document.getElementById('pG').innerText = (st.g || st.s) + ' ج.م';
  document.getElementById('btnG').classList.toggle('hidden', !db.set.game);
  selMode('single'); selTime('open');
  document.getElementById('mStart').classList.remove('hidden');
};

payInv = function() {
  if (checkLock()) return notify('⛔ لا يمكن تحصيل الفاتورة والشيفت مع (' + db.activeShift.by + ')');
  const st = db.stations.find(s => s.id === selId);
  const tc = calcCost(st), bc = (st.act.ord || []).reduce((a, b) => a + b.p, 0), d = Number(document.getElementById('iDisc').value) || 0;
  const tot = Math.max(0, tc + bc - d);
  db.invs = db.invs || [];
  db.invs.unshift({ st: st.name, type: st.type, tc, bc, tot, pay: payMethod === 'cash' ? 'كاش' : 'انستاباي', t: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) });
  st.act = null; save(); closeM('mInv'); renderDash(); renderCaf(); notify('✅ تم تحصيل ' + tot + ' ج.م بنجاح');
};


addOrd = function(pid) {
  if (checkLock()) return notify('⛔ لا يمكن إضافة طلبات والشيفت مع (' + db.activeShift.by + ')');
  const p = db.prods.find(x => x.id === pid);
  if (p.st <= 0) return notify('⚠️ نفد المخزون من ' + p.name);
  p.st--; db.stations.find(s => s.id === selId).act.ord.push({ id: p.id, name: p.name, p: p.p }); save(); renderInv();
};

togglePause = function() {
  if (checkLock()) return notify('⛔ متابعة فقط — الشيفت مع (' + db.activeShift.by + ')');
  const act = db.stations.find(s => s.id === selId).act;
  if (act.paused) { act.t = Date.now(); act.paused = false; } else { act.acc += Date.now() - act.t; act.paused = true; }
  save(); renderInv(); renderDash();
};
const origPayForDate = payInv;
payInv = function() {
  origPayForDate();
  if (db.invs && db.invs[0] && !db.invs[0].ts) {
    db.invs[0].ts = Date.now();
    db.invs[0].d = new Date().toISOString().slice(0, 10);
    save();
  }
};

let repRange = null;

function openRepRange() {
  const today = new Date().toISOString().slice(0, 10);
  openForm('تحديد نطاق التقرير', `
    <label class="muted">من تاريخ وساعة:</label>
    <input type="datetime-local" id="rFrom" value="${today}T00:00">
    <label class="muted">إلى تاريخ وساعة:</label>
    <input type="datetime-local" id="rTo" value="${today}T23:59">
  `, () => {
    const f = new Date(document.getElementById('rFrom').value).getTime();
    const t = new Date(document.getElementById('rTo').value).getTime();
    if (!f || !t) return false;
    repRange = { f, t };
    renderRep();
    notify('📊 تم تحديث التقرير حسب النطاق');
  });
}

renderRep = function() {
  const today = new Date().toISOString().slice(0, 10);
  const list = (db.invs || []).filter(i => {
    if (!repRange) return !i.d || i.d === today;
    const ts = i.ts || Date.now();
    return ts >= repRange.f && ts <= repRange.t;
  });
  const play = list.reduce((a, b) => a + b.tc, 0), buf = list.reduce((a, b) => a + b.bc, 0);
  document.getElementById('repCount').innerText = list.length;
  document.getElementById('repPlay').innerText = play + ' ج.م';
  document.getElementById('repBuf').innerText = buf + ' ج.م';
  document.getElementById('repTot').innerText = (play + buf) + ' ج.م';
  document.getElementById('repSrc').innerText = list.length ? '🎮 اللعب: ' + play + ' ج.م | ☕ البوفيه: ' + buf + ' ج.م' : 'لا توجد بيانات في هذه الفترة';
  const cash = list.filter(i => i.pay === 'كاش').reduce((a, b) => a + b.tot, 0), insta = list.filter(i => i.pay !== 'كاش').reduce((a, b) => a + b.tot, 0);
  document.getElementById('repPay').innerText = list.length ? '💵 كاش: ' + cash + ' ج.م | 📱 انستاباي: ' + insta + ' ج.م' : 'لا توجد بيانات في هذه الفترة';
};
function toggleRepBox() {
  const box = document.getElementById('repFilterBox');
  box.classList.toggle('hidden');
  document.getElementById('btnRepCustom').className = box.classList.contains('hidden') ? 'btn-outline' : 'btn-purple';
  document.getElementById('btnRepToday').className = box.classList.contains('hidden') ? 'btn-purple' : 'btn-outline';
  const today = new Date().toISOString().slice(0, 10);
  if (!document.getElementById('rDateFrom').value) document.getElementById('rDateFrom').value = today;
  if (!document.getElementById('rDateTo').value) document.getElementById('rDateTo').value = today;
}

function setRepToday() {
  repRange = null;
  document.getElementById('repFilterBox').classList.add('hidden');
  document.getElementById('btnRepToday').className = 'btn-purple';
  document.getElementById('btnRepCustom').className = 'btn-outline';
  renderRep();
  notify('📊 تقرير اليوم');
}

function applyRepFilter() {
  const d1 = document.getElementById('rDateFrom').value, t1 = document.getElementById('rTimeFrom').value || '00:00';
  const d2 = document.getElementById('rDateTo').value, t2 = document.getElementById('rTimeTo').value || '23:59';
  if (!d1 || !d2) return notify('⚠️ اختر التاريخ من وإلى');
  repRange = { f: new Date(d1 + 'T' + t1).getTime(), t: new Date(d2 + 'T' + t2).getTime() };
  renderRep();
  notify('🔍 تم عرض النتائج للفترة المحددة');
}

renderRep = function() {
  const today = new Date().toISOString().slice(0, 10);
  const list = (db.invs || []).filter(i => {
    if (!repRange) return !i.d || i.d === today;
    const ts = i.ts || Date.now();
    return ts >= repRange.f && ts <= repRange.t;
  });
  const play = list.reduce((a, b) => a + b.tc, 0), buf = list.reduce((a, b) => a + b.bc, 0);
  document.getElementById('repCount').innerText = list.length;
  document.getElementById('repPlay').innerText = play + ' ج.م';
  document.getElementById('repBuf').innerText = buf + ' ج.م';
  document.getElementById('repTot').innerText = (play + buf) + ' ج.م';

  const bySt = {};
  list.forEach(i => { bySt[i.st] = bySt[i.st] || { c: 0, tot: 0 }; bySt[i.st].c++; bySt[i.st].tot += i.tot; });
  const stHtml = Object.keys(bySt).map(k => '<div class="row" style="padding:8px 0;border-bottom:1px solid #262047"><div><b>🎮 ' + k + '</b><br><small class="muted">' + bySt[k].c + ' حجز</small></div><span class="green bold">' + bySt[k].tot + ' ج.م</span></div>').join('');
  document.getElementById('repSrc').innerHTML = stHtml || 'لا توجد بيانات في هذه الفترة';

  const cash = list.filter(i => i.pay === 'كاش').reduce((a, b) => a + b.tot, 0), insta = list.filter(i => i.pay !== 'كاش').reduce((a, b) => a + b.tot, 0);
  document.getElementById('repPay').innerText = list.length ? '💵 كاش: ' + cash + ' ج.م | 📱 انستاباي: ' + insta + ' ج.م' : 'لا توجد بيانات في هذه الفترة';
};
function switchBranch(b) {
  curBranch = b;
  localStorage.setItem('cnopel_branch', b);
  const cached = localStorage.getItem('cnopel_pro_' + b);
  if (cached) {
    db = JSON.parse(cached);
  } else {
    db.stations.forEach(s => s.act = null);
    db.invs = []; db.exps = []; db.shifts = []; db.books = []; db.activeShift = null;
  }
  renderDash();
  fetch(getDbUrl()).then(r => r.json()).then(data => {
    if (data && data.stations) {
      db = data;
      db.shifts = db.shifts || []; db.invs = db.invs || []; db.exps = db.exps || []; db.books = db.books || []; db.emps = db.emps || [];
      localStorage.setItem('cnopel_pro_' + b, JSON.stringify(db));
      renderDash();
    } else {
      save();
    }
    notify('🏢 تم الانتقال إلى الفرع المختار');
  }).catch(() => {});
}


const origDoLogin = doLogin;
doLogin = function() {
  const bSel = document.getElementById('loginBranch');
  if (bSel && bSel.value !== curBranch) {
    curBranch = bSel.value;
    localStorage.setItem('cnopel_branch', curBranch);
  }
  origDoLogin();
  if (curUser) {
    const sb = document.getElementById('sideBranch');
    if (sb) { sb.value = curBranch; sb.classList.toggle('hidden', curUser.role !== 'مالك'); }
    syncCloud();
  }
};

const origApplyRole = applyRole;
applyRole = function() {
  origApplyRole();
  const sb = document.getElementById('sideBranch');
  if (sb && curUser) { sb.value = curBranch; sb.classList.toggle('hidden', curUser.role !== 'مالك'); }
};
applyRole();