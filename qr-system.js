(() => {
  const seenNotifiedIds = new Set();
  let isPolling = false;
  let qrLibLoadingPromise = null;

  function getInboxBaseUrl(ctx) {
    if (!ctx) return "";
    if (ctx.shopId) {
      return `${ctx.baseDb}/saas_tenants/${ctx.shopId}/cnopel_sync_qr_${ctx.shopId}_${ctx.branchId}`;
    }
    return `${ctx.baseDb}/cnopel_sync_qr_${ctx.branchId}`;
  }

  function buildCustomerQrUrl(ctx, unitId) {
    const baseDir = window.location.origin + window.location.pathname.replace(/[^/]*$/, "");
    const p = new URLSearchParams();
    if (ctx.shopId) p.set("shop", ctx.shopId);
    p.set("br", ctx.branchId || "br-1");
    p.set("unit", unitId);
    return `${baseDir}qr.html?${p.toString()}`;
  }

  function ensureQrLibrary() {
    if (window.QRCode) return Promise.resolve(true);
    if (qrLibLoadingPromise) return qrLibLoadingPromise;

    const urls = [
      "https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js",
      "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"
    ];

    qrLibLoadingPromise = new Promise((resolve) => {
      let idx = 0;
      const tryNext = () => {
        if (window.QRCode) return resolve(true);
        if (idx >= urls.length) {
          qrLibLoadingPromise = null;
          return resolve(false);
        }
        const s = document.createElement("script");
        s.src = urls[idx++];
        s.crossOrigin = "anonymous";
        s.onload = () => resolve(Boolean(window.QRCode));
        s.onerror = tryNext;
        document.head.appendChild(s);
      };
      tryNext();
    });

    return qrLibLoadingPromise;
  }

  function renderQrIntoWrap(qrWrap, qrUrl) {
    if (!qrWrap) return;

    const drawWithLib = () => {
      qrWrap.innerHTML = "";
      new window.QRCode(qrWrap, {
        text: qrUrl,
        width: 210,
        height: 210,
        colorDark: "#090710",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.M
      });
      const canvas = qrWrap.querySelector("canvas");
      const img = qrWrap.querySelector("img");
      if (canvas && img) {
        img.onerror = () => {
          img.style.display = "none";
          canvas.style.display = "block";
        };
        setTimeout(() => {
          if (!img.getAttribute("src") || img.naturalWidth === 0) {
            try {
              const dataUrl = canvas.toDataURL("image/png");
              if (dataUrl && dataUrl.length > 50) {
                img.src = dataUrl;
                img.style.display = "block";
                canvas.style.display = "none";
              } else {
                canvas.style.display = "block";
              }
            } catch {
              canvas.style.display = "block";
            }
          }
        }, 60);
      }
    };

    const drawWithRemoteImg = () => {
      qrWrap.innerHTML = "";
      const img = document.createElement("img");
      img.alt = "QR Code";
      img.style.cssText = "width:210px;height:210px;display:block;color:#090710;";
      img.src = `https://api.qrserver.com/v1/create-qr-code/?size=210x210&margin=4&data=${encodeURIComponent(qrUrl)}`;
      img.onerror = () => {
        if (!img.dataset.fallbackTried) {
          img.dataset.fallbackTried = "1";
          img.src = `https://quickchart.io/qr?size=210&margin=1&text=${encodeURIComponent(qrUrl)}`;
        }
      };
      qrWrap.appendChild(img);
    };

    if (window.QRCode) {
      try {
        drawWithLib();
        return;
      } catch {}
    }

    drawWithRemoteImg();
    ensureQrLibrary().then((loaded) => {
      if (loaded && document.body.contains(qrWrap)) {
        try {
          drawWithLib();
        } catch {}
      }
    });
  }

  function playQrChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const now = ac.currentTime;
      [660, 880].forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.35, now + i * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.25);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.26);
      });
    } catch {}
  }

  function openUnitQrCodeModal(unitId) {
    const bridge = window.__cnQrBridge;
    if (!bridge) return;
    const ctx = bridge.getContext();
    if (!ctx.qrEnabled) {
      alert("الطلب بالكود (QR) متوقف من الإعدادات.");
      return;
    }

    const unit = (ctx.units || []).find((u) => u.id === unitId);
    if (!unit) return;

    const qrUrl = buildCustomerQrUrl(ctx, unit.id);
    const box = document.getElementById("qrModalBox");
    const modal = document.getElementById("qrModal");
    if (!box || !modal) return;

    box.innerHTML = `
      <div class="modal-header">
        <div>
          <h3>كود QR — ${unit.name}</h3>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px;">
            ${ctx.branchName} • يمسحه العميل بكاميرا الموبايل للطلب من مكانه
          </div>
        </div>
        <button type="button" class="icon-btn" onclick="window.closeQrModal()">✕</button>
      </div>

      <div style="text-align:center;padding:8px 0 14px;">
        <div id="qrCodeRenderWrap" style="background:#ffffff;color:#090710;padding:14px;border-radius:16px;display:inline-flex;align-items:center;justify-content:center;min-width:228px;min-height:228px;box-shadow:0 10px 30px rgba(0,0,0,0.45);"></div>
        <div style="font-size:0.76rem;color:var(--text-muted);margin-top:10px;direction:ltr;word-break:break-all;background:var(--bg-input);padding:7px 10px;border-radius:10px;border:1px solid var(--border-subtle);">
          ${qrUrl}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <button type="button" class="btn btn-primary" id="btnPrintUnitQr">🖨️ طباعة الكود</button>
        <button type="button" class="btn" id="btnCopyUnitQr">🔗 نسخ الرابط</button>
      </div>
      <a href="${qrUrl}" target="_blank" rel="noopener" class="btn btn-success" style="width:100%;text-decoration:none;">
        📱 فتح منيو العميل للتجربة
      </a>
    `;

    const qrWrap = document.getElementById("qrCodeRenderWrap");
    renderQrIntoWrap(qrWrap, qrUrl);

    document.getElementById("btnCopyUnitQr").onclick = () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(qrUrl);
        if (typeof window.__cnShowToast === "function") window.__cnShowToast("تم نسخ رابط الجهاز بنجاح");
      }
    };

    document.getElementById("btnPrintUnitQr").onclick = () => {
      const canvasEl = qrWrap.querySelector("canvas");
      const imgEl = qrWrap.querySelector("img");
      let imgSrc = "";
      if (canvasEl && typeof canvasEl.toDataURL === "function") {
        try {
          imgSrc = canvasEl.toDataURL("image/png");
        } catch {}
      }
      if (!imgSrc && imgEl && imgEl.src) {
        imgSrc = imgEl.src;
      }
      if (!imgSrc) {
        imgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=4&data=${encodeURIComponent(qrUrl)}`;
      }
      const w = window.open("", "_blank", "width=420,height=560");
      if (!w) { window.print(); return; }
      w.document.write(`
        <!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>QR - ${unit.name}</title>
        <style>body{font-family:Tahoma,Arial,sans-serif;text-align:center;padding:30px;color:#111;}
        .card{border:2px dashed #333;border-radius:18px;padding:24px;max-width:320px;margin:0 auto;}
        h2{margin:0 0 6px;} .u{font-size:1.3rem;font-weight:800;color:#6d28d9;margin-bottom:14px;}
        img{width:220px;height:220px;margin:8px auto;display:block;}
        p{font-size:0.9rem;color:#444;margin-top:12px;font-weight:700;}</style></head>
        <body><div class="card"><h2>${ctx.branchName}</h2><div class="u">${unit.name}</div>
        <img src="${imgSrc}" /><p>📱 امسح الكود بكاميرا موبايلك<br/>واطلب المشروبات من مكانك</p></div>
        <script>setTimeout(()=>window.print(),300);<\/script></body></html>
      `);
      w.document.close();
    };

    modal.classList.remove("hidden");
  }

  function injectQrButtonsIntoHomeCards() {
    const bridge = window.__cnQrBridge;
    if (!bridge) return;
    const ctx = bridge.getContext();
    const cards = document.querySelectorAll("#mainContent .unit-card");

    cards.forEach((card) => {
      const actions = card.querySelector(".unit-actions");
      if (!actions) return;
      const existingBtn = actions.querySelector(".cn-qr-card-btn");

      if (!ctx.qrEnabled || card.classList.contains("maintenance-card")) {
        if (existingBtn) existingBtn.remove();
        return;
      }

      if (existingBtn) return;

      const mainBtn = actions.querySelector("button[onclick]");
      const onclickStr = mainBtn ? mainBtn.getAttribute("onclick") || "" : "";
      const match = onclickStr.match(/open(?:Start)?SessionModal\('([^']+)'\)/);
      if (!match) return;

      const unitId = match[1];
      const qrBtn = document.createElement("button");
      qrBtn.type = "button";
      qrBtn.className = "qr-mini-btn cn-qr-card-btn";
      qrBtn.title = "عرض وطباعة كود QR للعميل";
      qrBtn.textContent = "QR";
      qrBtn.onclick = (e) => {
        e.stopPropagation();
        openUnitQrCodeModal(unitId);
      };
      actions.appendChild(qrBtn);
    });
  }

  function updateQrFloatingBanner(pendingCount) {
    const area = document.getElementById("alertBannerArea");
    if (!area) return;
    let banner = document.getElementById("cnQrPendingBanner");
    if (pendingCount <= 0) {
      if (banner) banner.remove();
      return;
    }
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "cnQrPendingBanner";
      banner.className = "alert-banner";
      banner.style.cssText = "background:rgba(124,58,237,0.2);border:1px solid rgba(167,139,250,0.55);border-radius:14px;padding:10px 14px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;";
      area.prepend(banner);
    }
    banner.innerHTML = `
      <span>📱 يوجد <strong>(${pendingCount})</strong> طلب QR جديد من العملاء</span>
      <button type="button" class="btn btn-primary" onclick="window.openQrModal(null)">عرض وموافقة</button>
    `;
  }

  async function pollQrInbox() {
    if (isPolling || !navigator.onLine) return;
    const bridge = window.__cnQrBridge;
    if (!bridge) return;
    const ctx = bridge.getContext();
    if (!ctx.qrEnabled) {
      updateQrFloatingBanner(0);
      return;
    }

    isPolling = true;
    const inboxBase = getInboxBaseUrl(ctx);
    try {
      const res = await fetch(`${inboxBase}.json?t=${Date.now()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== "object") {
        updateQrFloatingBanner(ctx.pendingCount);
        return;
      }

      const pendingList = [];
      const now = Date.now();

      Object.keys(data).forEach((k) => {
        const ord = data[k];
        if (!ord || !ord.id) return;
        if (ord.status === "pending") {
          pendingList.push(ord);
        } else if (ord.createdAt && now - Number(ord.createdAt) > 60 * 60 * 1000) {
          fetch(`${inboxBase}/${ord.id}.json`, { method: "DELETE" }).catch(() => {});
        }
      });

      bridge.ingestInboxOrders(pendingList);
      const afterCtx = bridge.getContext();
      updateQrFloatingBanner(afterCtx.pendingCount);
    } catch {
    } finally {
      isPolling = false;
    }
  }

  window.__onNewQrOrderArrived = (count) => {
    playQrChime();
    if (typeof window.__cnShowToast === "function") {
      window.__cnShowToast(`🛎️ وصل ${count} طلب QR جديد من العملاء!`);
    }
    const qrModal = document.getElementById("qrModal");
    if (qrModal && !qrModal.classList.contains("hidden") && !document.getElementById("qrCodeRenderWrap")) {
      if (typeof window.openQrModal === "function") window.openQrModal(null);
    }
  };

  async function syncOrderDecisionToCloud(orderId, targetStatus) {
    const bridge = window.__cnQrBridge;
    if (!bridge) return;
    const ctx = bridge.getContext();
    const inboxBase = getInboxBaseUrl(ctx);
    try {
      await fetch(`${inboxBase}/${orderId}.json`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus })
      });
    } catch {}
    updateQrFloatingBanner(bridge.getContext().pendingCount);
  }

  function hookApproveReject() {
    if (typeof window.approveQrOrder === "function" && !window.approveQrOrder.__cnWrapped) {
      const origApprove = window.approveQrOrder;
      const wrappedApprove = function (orderId) {
        origApprove(orderId);
        const ctx = window.__cnQrBridge ? window.__cnQrBridge.getContext() : null;
        const ord = ctx && ctx.orders.find((o) => o.id === orderId);
        if (ord && ord.status === "approved") {
          syncOrderDecisionToCloud(orderId, "approved");
        }
      };
      wrappedApprove.__cnWrapped = true;
      window.approveQrOrder = wrappedApprove;
    }

    if (typeof window.rejectQrOrder === "function" && !window.rejectQrOrder.__cnWrapped) {
      const origReject = window.rejectQrOrder;
      const wrappedReject = function (orderId) {
        origReject(orderId);
        const ctx = window.__cnQrBridge ? window.__cnQrBridge.getContext() : null;
        const ord = ctx && ctx.orders.find((o) => o.id === orderId);
        if (ord && ord.status === "rejected") {
          syncOrderDecisionToCloud(orderId, "rejected");
        }
      };
      wrappedReject.__cnWrapped = true;
      window.rejectQrOrder = wrappedReject;
    }
  }

  function enhanceQrModalNotes() {
    const bridge = window.__cnQrBridge;
    const box = document.getElementById("qrModalBox");
    if (!bridge || !box || document.getElementById("qrCodeRenderWrap")) return;
    const ctx = bridge.getContext();
    box.querySelectorAll(".buffet-item-row").forEach((row) => {
      if (row.dataset.noteChecked) return;
      row.dataset.noteChecked = "1";
      const appBtn = row.querySelector("button[onclick*='approveQrOrder']");
      const m = appBtn ? (appBtn.getAttribute("onclick") || "").match(/'([^']+)'/) : null;
      if (!m) return;
      const ord = ctx.orders.find((o) => o.id === m[1]);
      if (ord && ord.note) {
        const infoDiv = row.querySelector("div");
        if (infoDiv) {
          const noteEl = document.createElement("div");
          noteEl.style.cssText = "font-size:0.76rem;color:#fcd34d;margin-top:3px;";
          noteEl.textContent = `ملاحظة: ${ord.note}`;
          infoDiv.appendChild(noteEl);
        }
      }
    });
  }

  function initQrSystem() {
    hookApproveReject();
    injectQrButtonsIntoHomeCards();
    pollQrInbox();

    const mainEl = document.getElementById("mainContent");
    if (mainEl) {
      new MutationObserver(() => injectQrButtonsIntoHomeCards()).observe(mainEl, {
        childList: true,
        subtree: true
      });
    }

    const qrBox = document.getElementById("qrModalBox");
    if (qrBox) {
      new MutationObserver(() => enhanceQrModalNotes()).observe(qrBox, {
        childList: true,
        subtree: true
      });
    }

    setInterval(pollQrInbox, 3500);
  }

  window.openUnitQrCodeModal = openUnitQrCodeModal;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initQrSystem);
  } else {
    initQrSystem();
  }
})();