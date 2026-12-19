(() => {
  const DB_ROOT = ["https://", "cnopel-default-rtdb", ".firebaseio.com"].join("");
  const MASTER_PASS = "Nn@#44444@#";
  const URL_PARAMS = new URLSearchParams(window.location.search);
  const RAW_SHOP = (URL_PARAMS.get("shop") || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  const IS_ADMIN_ROUTE = URL_PARAMS.get("admin") === "1";
  const SLASH = String.fromCharCode(47);

  if (RAW_SHOP) {
    const shopPrefix = `CNOPEL_SHOP_${RAW_SHOP}_`;
    const origGet = Storage.prototype.getItem;
    const origSet = Storage.prototype.setItem;
    const origRem = Storage.prototype.removeItem;

    Storage.prototype.getItem = function (k) {
      if (this === window.localStorage && String(k).startsWith("CNOPEL_")) {
        return origGet.call(this, shopPrefix + k);
      }
      return origGet.call(this, k);
    };
    Storage.prototype.setItem = function (k, v) {
      if (this === window.localStorage && String(k).startsWith("CNOPEL_")) {
        return origSet.call(this, shopPrefix + k, v);
      }
      return origSet.call(this, k, v);
    };
    Storage.prototype.removeItem = function (k) {
      if (this === window.localStorage && String(k).startsWith("CNOPEL_")) {
        return origRem.call(this, shopPrefix + k);
      }
      return origRem.call(this, k);
    };

    const origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      let urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
      if (urlStr.includes("cnopel_sync_") && !urlStr.includes("saas_tenants")) {
        urlStr = urlStr.replace("cnopel_sync_", "saas_tenants" + SLASH + RAW_SHOP + SLASH + "cnopel_sync_");
        if (typeof input === "string") {
          input = urlStr;
        } else if (input instanceof Request) {
          input = new Request(urlStr, input);
        }
      }
      return origFetch(input, init);
    };
  }

  const SUB_CACHE_KEY = `SAAS_SUB_META_${RAW_SHOP || "owner"}`;
  const TIME_GUARD_KEY = `SAAS_LAST_TIME_${RAW_SHOP || "owner"}`;
  const POPUP_SEEN_KEY = `SAAS_REMIND_SEEN_${RAW_SHOP || "owner"}`;

  function getCachedTenantMeta() {
    try {
      const raw = localStorage.getItem(SUB_CACHE_KEY) || sessionStorage.getItem(SUB_CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setCachedTenantMeta(meta) {
    try {
      const str = JSON.stringify(meta);
      localStorage.setItem(SUB_CACHE_KEY, str);
      sessionStorage.setItem(SUB_CACHE_KEY, str);
    } catch {}
  }

  function checkClockTampering(supportPhone) {
    if (!RAW_SHOP) return false;
    try {
      const now = Date.now();
      const lastSeen = Math.max(
        Number(localStorage.getItem(TIME_GUARD_KEY) || 0),
        Number(sessionStorage.getItem(TIME_GUARD_KEY) || 0)
      );
      if (lastSeen > 0 && now < lastSeen - 5 * 60 * 1000) {
        showLockOverlay(
          "تم اكتشاف تغيير في تاريخ الجهاز",
          "يرجى ضبط تاريخ ووقت الجهاز بشكل صحيح والاتصال بالإنترنت لإعادة تشغيل النظام.",
          supportPhone
        );
        return true;
      }
      if (now > lastSeen) {
        localStorage.setItem(TIME_GUARD_KEY, String(now));
        sessionStorage.setItem(TIME_GUARD_KEY, String(now));
      }
    } catch {}
    return false;
  }

  function enforceTenantRules(tenant, supportPhone) {
    if (!RAW_SHOP) return;

    if (checkClockTampering(supportPhone)) return;

    if (!tenant || tenant._deleted) {
      showLockOverlay(
        "مطلوب الاتصال بالإنترنت للتفعيل",
        "يرجى الاتصال بالإنترنت مرة واحدة للتحقق من حالة الاشتراك وتفعيل النظام.",
        supportPhone
      );
      return;
    }

    if (tenant.active === false) {
      showLockOverlay(
        "تم إيقاف هذا الحساب مؤقتاً",
        "يرجى التواصل مع إدارة النظام لتفعيل أو تجديد الاشتراك.",
        supportPhone
      );
      return;
    }

    const now = Date.now();
    const exp = Number(tenant.expiresAt || 0);
    if (exp > 0 && now > exp) {
      const expDate = new Date(exp).toLocaleDateString("ar-EG");
      showLockOverlay(
        "انتهت فترة الاشتراك الشهري",
        `انتهى اشتراك محل (${tenant.arabicName || RAW_SHOP}) بتاريخ ${expDate}. يرجى تجديد الاشتراك للمتابعة.`,
        supportPhone
      );
      return;
    }

    const lockEl = document.getElementById("saasLockScreen");
    if (lockEl) lockEl.remove();

    try {
      const authRaw = localStorage.getItem("CNOPEL_LOCAL_AUTH_V8");
      const activeBr = (authRaw && JSON.parse(authRaw).activeBranchId) || "br-1";
      const stateKey = `CNOPEL_SYSTEM_STATE_V8_${activeBr}`;
      const rawState = localStorage.getItem(stateKey) || localStorage.getItem("CNOPEL_SYSTEM_STATE_V8");
      if (rawState) {
        const st = JSON.parse(rawState);
        let changed = false;
        if (st.editionMode !== "client_license") {
          st.editionMode = "client_license";
          changed = true;
        }
        if (tenant.arabicName && st.profile && st.profile.businessName === "Ozil PS 2") {
          st.profile.businessName = tenant.arabicName;
          if (st.branches && st.branches[0]) st.branches[0].name = tenant.arabicName;
          changed = true;
        }
        const maxBr = Math.min(4, Math.max(1, Number(tenant.maxBranches || 1)));
        if (Array.isArray(st.branches)) {
          st.branches.forEach((b, i) => {
            const shouldUnlock = i < maxBr;
            if (Boolean(b.unlockedForClient) !== shouldUnlock) {
              b.unlockedForClient = shouldUnlock;
              changed = true;
            }
          });
        }
        if (changed) {
          localStorage.setItem(stateKey, JSON.stringify(st));
        }
      }
    } catch {}

    const daysLeft = Math.ceil((exp - now) / (24 * 60 * 60 * 1000));
    if (exp > 0 && daysLeft <= 3 && daysLeft >= 0) {
      const cachedMeta = getCachedTenantMeta();
      const lastChecked = Number(cachedMeta?.checkedAt || 0);
      const isOfflineTooLong = !navigator.onLine && (Date.now() - lastChecked > 12 * 60 * 60 * 1000);

      if (isOfflineTooLong) {
        showLockOverlay(
          "مطلوب الاتصال بالإنترنت",
          `أوشك اشتراكك على الانتهاء (متبقي ${daysLeft <= 1 ? "أقل من يوم" : daysLeft + " أيام"}). يرجى تشغيل الإنترنت للتحقق من حالة الاشتراك ومتابعة العمل.`,
          supportPhone
        );
        return;
      }

      const shopDisplay = tenant.arabicName || RAW_SHOP;
      showExpiryWarningBar(daysLeft, supportPhone, shopDisplay);
      showDailyExpiryPopup(daysLeft, supportPhone, shopDisplay, exp);
    } else {
      const warnBar = document.getElementById("saasWarnBar");
      if (warnBar) warnBar.remove();
      const remPopup = document.getElementById("saasReminderPopup");
      if (remPopup) remPopup.remove();
    }
  }

  function showLockOverlay(title, desc, phone) {
    let overlay = document.getElementById("saasLockScreen");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "saasLockScreen";
      overlay.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(6,8,15,0.97);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:20px;text-align:center;color:#f8fafc;font-family:inherit;";
      document.body.appendChild(overlay);
    }
    const cleanPhone = String(phone || "").replace(/[^\d]/g, "");
    const waPhone = cleanPhone.startsWith("01") && cleanPhone.length === 11 ? "2" + cleanPhone : cleanPhone;
    const waUrl = waPhone ? ("https:" + SLASH + SLASH + "wa.me" + SLASH + waPhone) : "";

    overlay.innerHTML = `
      <div style="max-width:420px;width:100%;background:#111827;border:1px solid rgba(239,68,68,0.5);border-radius:18px;padding:26px 20px;box-shadow:0 20px 50px rgba(0,0,0,0.7);">
        <div style="font-size:3rem;margin-bottom:10px;">🔒</div>
        <h2 style="color:#fca5a5;margin-bottom:8px;font-size:1.3rem;">${title}</h2>
        <p style="color:#cbd5e1;font-size:0.92rem;line-height:1.6;margin-bottom:16px;">${desc}</p>
        ${phone ? `<div style="background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.4);padding:10px;border-radius:10px;margin-bottom:14px;font-weight:800;color:#86efac;">📞 للتجديد / فودافون كاش / إنستاباي: ${phone}</div>` : ""}
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          ${waUrl ? `<a href="${waUrl}" target="_blank" style="background:#16a34a;color:#fff;text-decoration:none;padding:11px 18px;border-radius:10px;font-weight:800;font-size:0.9rem;">📲 تواصل واتساب للتجديد</a>` : ""}
          <button type="button" onclick="location.reload()" style="background:#334155;color:#fff;border:none;padding:11px 18px;border-radius:10px;font-weight:800;cursor:pointer;">🔄 تحديث الحالة</button>
        </div>
      </div>
    `;
  }

  function showExpiryWarningBar(daysLeft, phone, shopName) {
    let bar = document.getElementById("saasWarnBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "saasWarnBar";
      document.body.prepend(bar);
    }
    const isLastDay = daysLeft <= 1;
    const cleanPhone = String(phone || "").replace(/[^\d]/g, "");
    const waPhone = cleanPhone.startsWith("01") && cleanPhone.length === 11 ? "2" + cleanPhone : cleanPhone;
    const msg = encodeURIComponent(`أهلاً، أريد تجديد اشتراك البرنامج لمحل (${shopName || RAW_SHOP}).`);
    const waUrl = waPhone ? ("https:" + SLASH + SLASH + "wa.me" + SLASH + waPhone + "?text=" + msg) : "";

    bar.style.cssText = `background:${isLastDay ? "linear-gradient(90deg,#dc2626,#b91c1c)" : "linear-gradient(90deg,#b45309,#d97706)"};color:#fff;text-align:center;padding:6px 10px;font-size:0.8rem;font-weight:800;position:relative;z-index:950;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;direction:rtl;`;
    bar.innerHTML = `
      <span>⚠️ تنبيه: متبقي ${isLastDay ? "أقل من 24 ساعة (يوم واحد)" : daysLeft + " أيام"} على انتهاء الاشتراك${phone ? " • للتجديد: " + phone : ""}</span>
      ${waUrl ? `<a href="${waUrl}" target="_blank" style="background:#16a34a;color:#fff;text-decoration:none;padding:3px 10px;border-radius:6px;font-size:0.75rem;font-weight:800;">📲 تجديد واتساب</a>` : ""}
    `;
  }

  function showDailyExpiryPopup(daysLeft, phone, shopName, expTs) {
    if (document.getElementById("saasReminderPopup")) return;

    const isLastDay = daysLeft <= 1;
    const todayIso = new Date().toISOString().slice(0, 10);
    const seenToken = `${todayIso}_${isLastDay ? "last" : "warn"}`;

    try {
      if (localStorage.getItem(POPUP_SEEN_KEY) === seenToken) return;
    } catch {}

    const cleanPhone = String(phone || "").replace(/[^\d]/g, "");
    const waPhone = cleanPhone.startsWith("01") && cleanPhone.length === 11 ? "2" + cleanPhone : cleanPhone;
    const daysText = daysLeft === 0
      ? "ينتهي الاشتراك اليوم!"
      : isLastDay
      ? "آخر يوم — أقل من 24 ساعة على الإيقاف"
      : daysLeft === 2
      ? "متبقي يومان على الانتهاء"
      : `متبقي ${daysLeft} أيام على الانتهاء`;

    const msg = encodeURIComponent(
      `أهلاً، أريد تجديد اشتراك البرنامج لمحل (${shopName || RAW_SHOP}) — ${daysText}.`
    );
    const waUrl = waPhone ? ("https:" + SLASH + SLASH + "wa.me" + SLASH + waPhone + "?text=" + msg) : "";
    const expDateStr = expTs > 0 ? new Date(expTs).toLocaleDateString("ar-EG") : "";

    const modal = document.createElement("div");
    modal.id = "saasReminderPopup";
    modal.style.cssText = "position:fixed;inset:0;z-index:99990;background:rgba(6,4,14,0.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:inherit;";

    const borderClr = isLastDay ? "rgba(239,68,68,0.65)" : "rgba(245,158,11,0.55)";
    const iconBg = isLastDay ? "rgba(239,68,68,0.18)" : "rgba(245,158,11,0.16)";
    const iconBrd = isLastDay ? "rgba(239,68,68,0.5)" : "rgba(245,158,11,0.45)";
    const pillClr = isLastDay ? "#fca5a5" : "#fcd34d";

    modal.innerHTML = `
      <div style="max-width:400px;width:100%;background:var(--bg-surface,#120f1e);border:1px solid ${borderClr};border-radius:20px;padding:22px 18px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.75);color:#f5f3ff;">
        <div style="width:58px;height:58px;margin:0 auto 12px;border-radius:16px;background:${iconBg};border:1px solid ${iconBrd};display:flex;align-items:center;justify-content:center;font-size:1.75rem;color:${pillClr};">⏳</div>

        <h3 style="font-size:1.18rem;font-weight:800;margin-bottom:8px;color:#fff;">تنبيه قرب انتهاء الاشتراك</h3>

        <div style="display:inline-block;padding:5px 14px;border-radius:999px;background:${iconBg};border:1px solid ${iconBrd};color:${pillClr};font-size:0.84rem;font-weight:800;margin-bottom:10px;">
          ${daysText}
        </div>

        <p style="font-size:0.86rem;color:var(--text-muted,#a59cc4);line-height:1.65;margin-bottom:14px;">
          اشتراك محل <strong style="color:#fff;">(${shopName || RAW_SHOP})</strong>${expDateStr ? ` سينتهي بتاريخ <strong style="color:#fff;">${expDateStr}</strong>` : ""}.<br/>
          يرجى التجديد قبل الموعد لضمان استمرار النظام بدون توقف.
        </p>

        ${phone ? `
          <div style="background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.38);border-radius:12px;padding:10px 12px;margin-bottom:14px;font-size:0.85rem;font-weight:800;color:#86efac;">
            📞 فودافون كاش / إنستاباي: ${phone}
          </div>
        ` : ""}

        ${waUrl ? `
          <a id="saasRemWaBtn" href="${waUrl}" target="_blank" rel="noopener"
             style="display:block;width:100%;background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;text-decoration:none;padding:12px;border-radius:12px;font-weight:800;font-size:0.94rem;margin-bottom:9px;">
            📲 تواصل واتساب للتجديد الآن
          </a>
        ` : ""}

        <button type="button" id="saasRemLaterBtn"
           style="width:100%;background:var(--bg-card,#181428);border:1px solid rgba(167,139,250,0.22);color:var(--text-main,#f5f3ff);padding:10px;border-radius:12px;font-weight:700;font-size:0.86rem;cursor:pointer;font-family:inherit;">
          متابعة العمل لاحقاً
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    const dismiss = () => {
      try {
        localStorage.setItem(POPUP_SEEN_KEY, seenToken);
      } catch {}
      modal.remove();
    };

    document.getElementById("saasRemLaterBtn")?.addEventListener("click", dismiss);
    document.getElementById("saasRemWaBtn")?.addEventListener("click", () => {
      setTimeout(dismiss, 200);
    });
  }

  async function verifyShopSubscription() {
    if (!RAW_SHOP) return;
    const cached = getCachedTenantMeta();
    enforceTenantRules(cached ? cached.tenant : null, cached ? (cached.supportPhone || "") : "");
    if (!navigator.onLine) return;
    try {
      const [tRes, cfgRes] = await Promise.all([
        fetch(`${DB_ROOT}/saas_registry/tenants/${RAW_SHOP}.json?t=${Date.now()}`, { cache: "no-store" }),
        fetch(`${DB_ROOT}/saas_registry/config.json?t=${Date.now()}`, { cache: "no-store" })
      ]);
      const tenant = tRes.ok ? await tRes.json() : null;
      const cfg = cfgRes.ok ? await cfgRes.json() : {};
      const supportPhone = (cfg && cfg.supportPhone) || "";
      setCachedTenantMeta({ tenant, supportPhone, checkedAt: Date.now() });
      enforceTenantRules(tenant, supportPhone);
      if (tenant) {
      	        try {
          localStorage.setItem(`SAAS_TENANT_CREDS_${RAW_SHOP}`, JSON.stringify({
            defaultUser: tenant.defaultUser || tenant.arabicName || RAW_SHOP,
            defaultPass: tenant.defaultPass || "1234",
            shopName: (tenant.nameLang === "ar" && tenant.arabicName) ? tenant.arabicName : (tenant.slug || RAW_SHOP)
          }));
        } catch {}


        const displayShopName = (tenant.nameLang === "ar" && tenant.arabicName) ? tenant.arabicName : (tenant.slug || RAW_SHOP);
        const replaceOzilBrand = () => {
          if (!displayShopName) return;
          const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let n;
          while ((n = walk.nextNode())) {
            if (n.nodeValue && n.nodeValue.includes("Ozil PS")) {
              n.nodeValue = n.nodeValue.replace(/Ozil PS\s*2?/g, displayShopName);
            }
          }
        };
        replaceOzilBrand();
        setInterval(replaceOzilBrand, 1200);
        if (Number(tenant.maxBranches || 1) <= 1) {
          const hideSwitchBranch = () => {
            document.querySelectorAll("button, a").forEach((el) => {
              if (el.textContent && el.textContent.includes("تبديل الفرع")) {
                el.style.display = "none";
              }
            });
          };
          hideSwitchBranch();
          setInterval(hideSwitchBranch, 1200);
        }
      }
    } catch {}
  }

  async function openSuperAdminPanel() {
    const entered = prompt("🔐 أدخل كلمة مرور لوحة تحكم المبرمج (Super Admin):");
    if (entered !== MASTER_PASS) {
      if (entered !== null) alert("⛔ كلمة المرور غير صحيحة!");
      return;
    }

    let modal = document.getElementById("superAdminModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "superAdminModal";
      modal.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(3,7,18,0.94);backdrop-filter:blur(10px);overflow-y:auto;padding:16px;color:#f8fafc;font-family:inherit;direction:rtl;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `<div style="max-width:680px;margin:30px auto;text-align:center;">⏳ جاري تحميل قائمة العملاء والاشتراكات...</div>`;

    let tenantsObj = {};
    let supportPhone = "";
    try {
      const [tRes, cfgRes] = await Promise.all([
        fetch(DB_ROOT + "/saas_registry/tenants.json?t=" + Date.now(), { cache: "no-store" }),
        fetch(DB_ROOT + "/saas_registry/config.json?t=" + Date.now(), { cache: "no-store" })
      ]);
      tenantsObj = (tRes.ok ? await tRes.json() : {}) || {};
      const cfg = (cfgRes.ok ? await cfgRes.json() : {}) || {};
      supportPhone = cfg.supportPhone || "";
    } catch {}

    const baseUrl = window.location.origin + window.location.pathname;
    const keys = Object.keys(tenantsObj).filter((k) => tenantsObj[k] && !tenantsObj[k]._deleted);

    const rowsHtml = keys.length === 0
      ? `<div style="text-align:center;color:#94a3b8;padding:20px;">لا يوجد عملاء مسجلين بعد. أضف أول عميل من الأعلى!</div>`
      : keys.map((slug) => {
          const t = tenantsObj[slug];
          const exp = Number(t.expiresAt || 0);
          const isExpired = exp > 0 && Date.now() > exp;
          const isActive = t.active !== false && !isExpired;
          const expStr = exp > 0 ? new Date(exp).toLocaleDateString("ar-EG") : "مفتوح";
          const shopLink = baseUrl + "?shop=" + slug;
          const defUser = t.defaultUser || t.arabicName || slug;
          const defPass = t.defaultPass || "1234";

          return `
            <div style="background:#1e293b;border:1px solid ${isActive ? "rgba(34,197,94,0.45)" : "rgba(239,68,68,0.55)"};border-radius:12px;padding:12px;margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <div>
                  <strong style="font-size:1rem;color:#fff;">${t.arabicName || slug}</strong>
                  <span style="font-size:0.78rem;color:#93c5fd;margin-right:6px;">(${slug})</span>
                  <div style="font-size:0.78rem;color:#cbd5e1;margin-top:3px;">
                    الحالة: <strong style="color:${isActive ? "#4ade80" : "#fca5a5"};">${isActive ? "🟢 نشط" : "🔴 منتهي / موقوف"}</strong>
                    • ينتهي: <strong>${expStr}</strong> • الفروع: <strong>${t.maxBranches || 1}</strong>
                  </div>
                  <div style="font-size:0.76rem;color:#fde68a;margin-top:3px;">
                    👤 الدخول: <strong>${defUser}</strong> • 🔑 الباسورد: <strong>${defPass}</strong>
                  </div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" onclick="window.__saasCopyLink('${shopLink}')" style="background:#2563eb;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-weight:700;cursor:pointer;font-size:0.78rem;">📋 نسخ الرابط</button>
                  <button type="button" onclick="window.__saasCopyCreds('${defUser.replace(/'/g, "\\'")}', '${defPass.replace(/'/g, "\\'")}', '${shopLink}')" style="background:#7c3aed;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-weight:700;cursor:pointer;font-size:0.78rem;">📩 نسخ بالبيانات</button>
                  <button type="button" onclick="window.__saasEditCreds('${slug}')" style="background:#0891b2;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-weight:700;cursor:pointer;font-size:0.78rem;">🔑 تعديل الدخول</button>
                  <button type="button" onclick="window.__saasRenew('${slug}')" style="background:#16a34a;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-weight:700;cursor:pointer;font-size:0.78rem;">🔄 تمديد / تجديد</button>
                  <button type="button" onclick="window.__saasToggle('${slug}', ${t.active === false})" style="background:#d97706;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-weight:700;cursor:pointer;font-size:0.78rem;">${t.active === false ? "▶️ تشغيل" : "⏸️ إيقاف"}</button>
                  <button type="button" onclick="window.__saasDelete('${slug}')" style="background:#dc2626;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-weight:700;cursor:pointer;font-size:0.78rem;">🗑️ حذف</button>
                </div>
              </div>
              <div style="font-size:0.74rem;color:#94a3b8;margin-top:6px;direction:ltr;text-align:left;word-break:break-all;">${shopLink}</div>
            </div>
          `;
        }).join("");

    modal.innerHTML = `
      <div style="max-width:680px;margin:0 auto;background:#0f172a;border:1px solid #334155;border-radius:16px;padding:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:12px;margin-bottom:14px;">
          <div>
            <h2 style="font-size:1.2rem;color:#c4b5fd;">👑 لوحة تحكم المبرمج (إدارة الاشتراكات)</h2>
            <div style="font-size:0.78rem;color:#94a3b8;">كل عميل معزول تماماً في قاعدة البيانات والذاكرة</div>
          </div>
          <button type="button" onclick="document.getElementById('superAdminModal').remove()" style="background:#334155;color:#fff;border:none;width:34px;height:34px;border-radius:8px;font-weight:800;cursor:pointer;">✕</button>
        </div>

        <div style="background:#1e293b;border-radius:12px;padding:12px;margin-bottom:14px;">
          <div style="font-weight:800;margin-bottom:8px;color:#86efac;">📞 رقم الدعم / الدفع (يظهر للعميل عند انتهاء الاشتراك)</div>
          <div style="display:flex;gap:8px;">
            <input id="saasSupportPhoneInp" value="${supportPhone}" placeholder="مثال: 01012345678" style="flex:1;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" />
            <button type="button" onclick="window.__saasSaveSupportPhone()" style="background:#7c3aed;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-weight:800;cursor:pointer;">حفظ</button>
          </div>
        </div>

        <div style="background:#1e293b;border-radius:12px;padding:12px;margin-bottom:16px;">
          <div style="font-weight:800;margin-bottom:8px;color:#93c5fd;">➕ إضافة محل / عميل جديد</div>
          <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:8px;">
            <input id="saasNewSlug" placeholder="كود المحل (مثال: elking)" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" />
            <input id="saasNewArabic" placeholder="اسم المحل بالعربي" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" />
          </div>
          <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:8px;">
            <input id="saasNewLoginUser" placeholder="اسم الدخول الافتراضي" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" />
            <input id="saasNewLoginPass" placeholder="كلمة المرور الافتراضية" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;" />
          </div>
          <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:10px;">
            <select id="saasNewDays" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;">
              <option value="3">3 أيام (عرض تجريبي)</option>
              <option value="7">7 أيام (فترة تجريبية)</option>
              <option value="30" selected>30 يوم (اشتراك شهري)</option>
              <option value="90">90 يوم (3 شهور)</option>
              <option value="365">365 يوم (سنة كاملة)</option>
            </select>
            <select id="saasNewBranches" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff;">
              <option value="1" selected>فرع واحد (1)</option>
              <option value="2">فرعين (2)</option>
              <option value="3">3 فروع</option>
              <option value="4">4 فروع</option>
            </select>
          </div>
          <select id="saasNewNameLang" style="width:100%;margin-bottom:10px;padding:10px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-weight:700;">
            <option value="en" selected>🔠 اسم المحل في الواجهة: بالإنجليزي (كود المحل)</option>
            <option value="ar">🔤 اسم المحل في الواجهة: بالعربي (الاسم العربي)</option>
          </select>

          <button type="button" onclick="window.__saasCreateTenant()" style="width:100%;background:#16a34a;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:800;cursor:pointer;">✅ إنشاء وتفعيل رابط العميل</button>
        </div>

        <div style="font-weight:800;margin-bottom:8px;">📋 العملاء المشتركون (${keys.length})</div>
        ${rowsHtml}
      </div>
    `;
  }

  window.__saasCopyLink = (link) => {
    navigator.clipboard?.writeText(link);
    alert("✅ تم نسخ رابط العميل بنجاح:\n" + link);
  };
window.__saasCopyCreds = (user, pass, link) => {
    const msg = `رابط النظام:\n${link}\n\n👤 اسم الدخول: ${user}\n🔑 كلمة المرور: ${pass}\n\n(يمكنك تغيير الاسم وكلمة المرور من الإعدادات ← الملف الشخصي بعد الدخول)`;
    navigator.clipboard?.writeText(msg);
    alert("✅ تم نسخ الرابط مع اسم الدخول والباسورد");
  };

  window.__saasEditCreds = async (slug) => {
    const u = prompt(`اسم الدخول الافتراضي للعميل (${slug}):`, slug);
    if (u === null || !u.trim()) return;
    const p = prompt(`كلمة المرور للعميل (${slug}):`, "1234");
    if (p === null || !p.trim()) return;
    const cleanUser = u.trim();
    const cleanPass = p.trim();

    await fetch(`${DB_ROOT}/saas_registry/tenants/${slug}.json`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secretKey: MASTER_PASS, defaultUser: cleanUser, defaultPass: cleanPass })
    });

    try {
      const syncUrl = `${DB_ROOT}/saas_tenants/${slug}/cnopel_sync_${slug}_br-1.json`;
      const res = await fetch(`${syncUrl}?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.employees)) {
          const idx = data.employees.findIndex((e) => e.id === "emp-owner" || e.role === "owner");
          if (idx !== -1) {
            data.employees[idx].name = cleanUser;
            data.employees[idx].pin = cleanPass;
          } else {
            data.employees.unshift({ id: "emp-owner", name: cleanUser, role: "owner", pin: cleanPass });
          }
          await fetch(syncUrl, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ employees: data.employees })
          });
        }
      }
    } catch {}

    alert(`✅ تم تحديث دخول (${slug}):\n👤 ${cleanUser}\n🔑 ${cleanPass}`);
    openSuperAdminPanel();
  };
  window.__saasSaveSupportPhone = async () => {
    const val = document.getElementById("saasSupportPhoneInp").value.trim();
    await fetch(DB_ROOT + "/saas_registry/config.json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ supportPhone: val })
    });
    alert("✅ تم حفظ رقم الدعم والدفع");
  };

  window.__saasCreateTenant = async () => {
    const rawSlug = document.getElementById("saasNewSlug").value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const arabicName = document.getElementById("saasNewArabic").value.trim();
        const defaultUser = (document.getElementById("saasNewLoginUser")?.value || "").trim() || rawSlug;
    const defaultPass = (document.getElementById("saasNewLoginPass")?.value || "").trim() || "1234";

    const days = Number(document.getElementById("saasNewDays").value || 30);
    const maxBranches = Number(document.getElementById("saasNewBranches").value || 1);
    const nameLang = document.getElementById("saasNewNameLang")?.value || "en";

    if (!rawSlug) {
      alert("⚠️ يرجى كتابة كود المحل بالإنجليزي بدون مسافات (مثال: royal)");
      return;
    }

    const payload = {
      secretKey: MASTER_PASS,
      slug: rawSlug,
      nameLang,
      arabicName: arabicName || rawSlug,
            defaultUser,
      defaultPass,

      active: true,
      maxBranches,
      createdAt: Date.now(),
      expiresAt: Date.now() + days * 24 * 60 * 60 * 1000
    };

    await fetch(DB_ROOT + "/saas_registry/tenants/" + rawSlug + ".json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    openSuperAdminPanel();
  };

  window.__saasRenew = async (slug) => {
    const input = prompt(`أدخل عدد الأيام لتمديد اشتراك (${slug}):\n(مثال: 1 ليوم واحد، 3 لـ 3 أيام، 7 لأسبوع، 30 لشهر)`, "30");
    if (input === null) return;
    const days = Number(input.trim());
    if (!days || days <= 0) {
      alert("⚠️ يرجى كتابة رقم أيام صحيح أكبر من 0");
      return;
    }
    const newExp = Date.now() + days * 24 * 60 * 60 * 1000;
    await fetch(DB_ROOT + "/saas_registry/tenants/" + slug + ".json", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secretKey: MASTER_PASS, active: true, expiresAt: newExp })
    });
    alert(`✅ تم تمديد اشتراك (${slug}) لمدة ${days} يوم بنجاح`);
    openSuperAdminPanel();
  };

  window.__saasToggle = async (slug, nextActive) => {
    await fetch(DB_ROOT + "/saas_registry/tenants/" + slug + ".json", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secretKey: MASTER_PASS, active: Boolean(nextActive) })
    });
    openSuperAdminPanel();
  };

  window.__saasDelete = async (slug) => {
    if (!confirm(`هل أنت متأكد من حذف العميل (${slug}) نهائياً؟`)) return;
    try {
      const urlRegistry = `${DB_ROOT}/saas_registry/tenants/${slug}.json`;
      const urlTenantData = `${DB_ROOT}/saas_tenants/${slug}.json`;

      let res1 = await fetch(urlRegistry, { method: "DELETE" });
      await fetch(urlTenantData, { method: "DELETE" }).catch(() => {});

      if (!res1.ok) {
        await fetch(urlRegistry, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secretKey: MASTER_PASS, active: false, _deleted: true })
        });
        await fetch(urlRegistry, { method: "DELETE" }).catch(() => {});
      }

      const btn = document.querySelector(`button[onclick*="'${slug}'"][onclick*="__saasDelete"]`);
      const card = btn ? btn.closest("div[style*='border-radius:12px']") : null;
      if (card) card.remove();

      alert("✅ تم حذف العميل (" + slug + ") نهائياً");
    } catch (err) {
      alert("❌ حدث خطأ أثناء الحذف: " + err.message);
    }
  };

  if (IS_ADMIN_ROUTE) {
    setTimeout(openSuperAdminPanel, 300);
  } else if (RAW_SHOP) {
    verifyShopSubscription();
    setInterval(verifyShopSubscription, 30000);
  }

  let tapCount = 0;
  let tapTimer = null;
  document.addEventListener("click", (e) => {
    const brandEl = e.target.closest("#activeBranchNameLabel, #topPageBranchTitle, .brand");
    if (!brandEl) return;
    tapCount++;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => { tapCount = 0; }, 1500);
    if (tapCount >= 5) {
      tapCount = 0;
      openSuperAdminPanel();
    }
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button, a, div");
    if (btn && btn.textContent && btn.textContent.includes("إدارة العملاء") && !btn.closest("#superAdminModal")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      openSuperAdminPanel();
    }
  }, true);
})();