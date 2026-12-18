(() => {
  const ICONS = {
    home: `<svg viewBox="0 0 24 24"><path class="home-roof" d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path class="home-door" d="M9.5 21v-6.5h5V21"/></svg>`,
    gamepad: `<svg viewBox="0 0 24 24"><g class="gp-body"><rect x="2" y="6" width="20" height="12" rx="5"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle class="gp-btn-1" cx="15.5" cy="10.5" r="1"/><circle class="gp-btn-2" cx="17.5" cy="13" r="1"/></g></svg>`,
    pingpong: `<svg viewBox="0 0 24 24"><g class="pp-paddle"><circle cx="10" cy="10" r="6"/><path d="M14.3 14.3L19 19"/></g><circle class="pp-ball" cx="19" cy="6" r="2.1"/></svg>`,
    billiard: `<svg viewBox="0 0 24 24"><circle class="bl-outer" cx="12" cy="12" r="9"/><circle class="bl-inner" cx="12" cy="12" r="3.6"/><circle class="bl-dot" cx="12" cy="10.8" r="1.1"/></svg>`,
    room: `<svg viewBox="0 0 24 24"><path class="rm-sofa" d="M4 11V8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5V11"/><path class="rm-sofa" d="M3 11a2 2 0 0 1 2 2v2h14v-2a2 2 0 1 1 4 0v4a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-4a2 2 0 0 1 2-2z"/><path class="rm-star" d="M12 1.8l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z"/></svg>`,
    cafe: `<svg viewBox="0 0 24 24"><path class="cf-cup" d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5z"/><path class="cf-cup" d="M16 11h2a2.5 2.5 0 0 1 0 5h-2"/><path class="cf-steam steam-1" d="M8 7c0-1.5 1.5-1.5 1.5-3"/><path class="cf-steam steam-2" d="M12 7c0-1.5 1.5-1.5 1.5-3"/></svg>`,
    cart: `<svg viewBox="0 0 24 24"><g class="cart-body"><circle class="cart-wheel" cx="9" cy="20" r="1.5"/><circle class="cart-wheel" cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.2 11h11.3l2-8H6.2"/></g></svg>`,
    clock: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line class="clk-hour" x1="12" y1="12" x2="12" y2="7.5"/><line class="clk-min" x1="12" y1="12" x2="15.5" y2="14"/></svg>`,
    alarm: `<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><line class="clk-hour" x1="12" y1="13" x2="12" y2="9"/><line class="clk-min" x1="12" y1="13" x2="15" y2="13"/><path d="M5 3L2 6"/><path d="M19 3l3 3"/></svg>`,
    chart: `<svg viewBox="0 0 24 24"><line x1="3" y1="20" x2="21" y2="20"/><rect class="bar-1" x="5" y="12" width="3.5" height="8" rx="1"/><rect class="bar-2" x="10.25" y="7" width="3.5" height="13" rx="1"/><rect class="bar-3" x="15.5" y="4" width="3.5" height="16" rx="1"/></svg>`,
    audit: `<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1H9V4z"/><line class="audit-scan" x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="14" y2="14"/></svg>`,
    settings: `<svg viewBox="0 0 24 24"><g class="gear-wheel"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></g></svg>`,
    crown: `<svg viewBox="0 0 24 24"><path class="crown-body" d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z"/><circle class="crown-gem" cx="12" cy="4.5" r="1.1"/></svg>`,
    globe: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse class="globe-ring" cx="12" cy="12" rx="4" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/></svg>`,
    branch: `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="17" rx="2"/><line x1="9" y1="21" x2="9" y2="16.5"/><line x1="15" y1="21" x2="15" y2="16.5"/><line class="win-1" x1="8" y1="9" x2="10" y2="9"/><line class="win-2" x1="14" y1="9" x2="16" y2="9"/><line class="win-3" x1="8" y1="13" x2="10" y2="13"/><line class="win-4" x1="14" y1="13" x2="16" y2="13"/></svg>`,
    logout: `<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><g class="exit-arrow"><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></g></svg>`,
    close: `<svg viewBox="0 0 24 24"><g class="x-cross"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></g></svg>`,
    refresh: `<svg viewBox="0 0 24 24"><g class="ref-arc"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></g></svg>`,
    invoice: `<svg viewBox="0 0 24 24"><g class="inv-paper"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><line class="inv-l1" x1="9" y1="8" x2="15" y2="8"/><line class="inv-l2" x1="9" y1="12" x2="15" y2="12"/><line class="inv-l3" x1="9" y1="16" x2="12" y2="16"/></g></svg>`,
    qr: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M18 18h3v3h-3z"/><line class="qr-beam" x1="2" y1="12" x2="22" y2="12"/></svg>`,
    play: `<svg viewBox="0 0 24 24"><polygon class="play-tri" points="7 5 19 12 7 19 7 5"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24"><polyline class="arr-l" points="15 18 9 12 15 6"/></svg>`,
    hourglass: `<svg viewBox="0 0 24 24"><g class="hg-glass"><path d="M6 3h12"/><path d="M6 21h12"/><path d="M7 3v4a5 5 0 0 0 5 5 5 5 0 0 0 5-5V3"/><path d="M7 21v-4a5 5 0 0 1 5-5 5 5 0 0 1 5 5v4"/></g></svg>`,
    stopwatch: `<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><line class="sw-hand" x1="12" y1="13" x2="15.5" y2="9.5"/><line class="sw-btn" x1="10" y1="2" x2="14" y2="2"/><line x1="12" y1="2" x2="12" y2="5"/></svg>`,
    single: `<svg viewBox="0 0 24 24"><g class="usr-one"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></g></svg>`,
    multi: `<svg viewBox="0 0 24 24"><g class="usr-left"><circle cx="8.5" cy="8" r="3"/><path d="M2.5 20a6 6 0 0 1 12 0"/></g><g class="usr-right"><circle cx="16.5" cy="9" r="2.5"/><path d="M15 20h6.5a5 5 0 0 0-4.8-4.9"/></g></svg>`,
    target: `<svg viewBox="0 0 24 24"><circle class="tgt-outer" cx="12" cy="12" r="9"/><circle class="tgt-mid" cx="12" cy="12" r="5"/><circle class="tgt-core" cx="12" cy="12" r="1.5"/></svg>`,
    cash: `<svg viewBox="0 0 24 24"><g class="cash-bill"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></g></svg>`,
    instapay: `<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="10.5" y1="18.5" x2="13.5" y2="18.5"/><path class="insta-wave" d="M9.5 11l2.5-2.5 2.5 2.5"/></svg>`,
    check: `<svg viewBox="0 0 24 24"><circle class="chk-ring" cx="12" cy="12" r="9"/><polyline class="chk-mark" points="8.5 12.5 11 15 16 9.5"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24"><path class="wr-tool" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24"><path class="tr-lid" d="M3 6h18M9 6V4h6v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`,
    edit: `<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path class="ed-pen" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>`,
    box: `<svg viewBox="0 0 24 24"><g class="bx-body"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></g></svg>`,
    transfer: `<svg viewBox="0 0 24 24"><g class="tr-top"><polyline points="17 2 21 6 17 10"/><line x1="3" y1="6" x2="21" y2="6"/></g><g class="tr-bot"><polyline points="7 22 3 18 7 14"/><line x1="21" y1="18" x2="3" y2="18"/></g></svg>`,
    spark: `<svg viewBox="0 0 24 24"><path class="sp-star" d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>`,
    eyeOpen: `<svg viewBox="0 0 24 24"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z"/><circle class="eye-pupil" cx="12" cy="12" r="3"/></svg>`,
    eyeClosed: `<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 10.6a3 3 0 0 0 4.2 4.2"/><path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c6.2 0 10 7 10 7a17 17 0 0 1-3.2 4.2"/><path d="M6.6 6.6A16.5 16.5 0 0 0 2 12s3.8 7 10 7a9.9 9.9 0 0 0 4.6-1.1"/></svg>`,
    lock: `<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path class="lk-shackle" d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    user: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
    key: `<svg viewBox="0 0 24 24"><g class="key-body"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.8 12.2L20 3l2 2-2 2 2 2-2.5 2.5"/></g></svg>`,
    shield: `<svg viewBox="0 0 24 24"><path class="sh-body" d="M12 2l8 3.5v6.5c0 5.2-3.4 8.9-8 10-4.6-1.1-8-4.8-8-10V5.5L12 2z"/><polyline points="9 12 11 14 15.5 9.5"/></svg>`,
    money: `<svg viewBox="0 0 24 24"><circle class="mn-coin" cx="12" cy="12" r="9"/><path d="M12 7v10M14.5 9.5c0-1-1.1-1.8-2.5-1.8s-2.5.8-2.5 1.8 1 1.6 2.5 2 2.5 1 2.5 2-1.1 1.8-2.5 1.8-2.5-.8-2.5-1.8"/></svg>`,
    juice: `<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="14" rx="2"/><path class="jc-straw" d="M12 7V3l3-1"/><circle cx="12" cy="14" r="2"/></svg>`,
    tag: `<svg viewBox="0 0 24 24"><path class="tg-body" d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/></svg>`,
    palette: `<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-1.6-1-2.2c-.4-.5-.2-1.3.5-1.3H16a5 5 0 0 0 5-5 7.5 7.5 0 0 0-9-7.5z"/><circle class="pal-d1" cx="7.5" cy="10.5" r="1"/><circle class="pal-d2" cx="10.5" cy="7" r="1"/><circle class="pal-d3" cx="15" cy="8" r="1"/></svg>`,
    pin: `<svg viewBox="0 0 24 24"><g class="pin-drop"><path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></g></svg>`,
    camera: `<svg viewBox="0 0 24 24"><path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle class="cam-lens" cx="12" cy="13" r="3.5"/></svg>`,
    print: `<svg viewBox="0 0 24 24"><polyline points="6 9 6 3 18 3 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect class="pr-paper" x="6" y="14" width="12" height="7" rx="1"/></svg>`,
    pdf: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/></svg>`,
    warn: `<svg viewBox="0 0 24 24"><path class="wrn-tri" d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13.5"/><circle cx="12" cy="17" r=".8"/></svg>`,
    stop: `<svg viewBox="0 0 24 24"><circle class="stp-ring" cx="12" cy="12" r="9"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
    save: `<svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
    dotGreen: `<span class="cn-dot cn-dot-green"></span>`,
    dotMuted: `<span class="cn-dot cn-dot-muted"></span>`,
    dotRed: `<span class="cn-dot cn-dot-red"></span>`
  };

  const EMOJI_MAP = {
    "👥👥": "multi",
    "👥": "single",
    "🏠": "home",
    "🎮": "gamepad",
    "🏓": "pingpong",
    "🎱": "billiard",
    "🛋️": "room",
    "🛋": "room",
    "☕": "cafe",
    "🛒": "cart",
    "🕒": "clock",
    "⏰": "alarm",
    "📊": "chart",
    "📋": "audit",
    "⚙️": "settings",
    "⚙": "settings",
    "🏢": "branch",
    "🚪": "logout",
    "🧾": "invoice",
    "🎯": "target",
    "⏱️": "stopwatch",
    "⏱": "stopwatch",
    "⏳": "hourglass",
    "💵": "cash",
    "📱": "instapay",
    "✅": "check",
    "🔧": "wrench",
    "🗑️": "trash",
    "🗑": "trash",
    "✏️": "edit",
    "✏": "edit",
    "📦": "box",
    "🔀": "transfer",
    "🔄": "transfer",
    "👑": "crown",
    "🌐": "globe",
    "👁️": "eyeOpen",
    "👁": "eyeOpen",
    "🔒": "lock",
    "👤": "user",
    "🔑": "key",
    "🛡️": "shield",
    "🛡": "shield",
    "💰": "money",
    "🧃": "juice",
    "🏷️": "tag",
    "🏷": "tag",
    "🎨": "palette",
    "📍": "pin",
    "📸": "camera",
    "🖨️": "print",
    "🖨": "print",
    "📄": "pdf",
    "📅": "calendar",
    "⚠️": "warn",
    "⚠": "warn",
    "⛔": "stop",
    "💾": "save",
    "▶": "play",
    "▶️": "play",
    "◀": "arrowLeft",
    "◀️": "arrowLeft",
    "✦": "spark",
    "🟢": "dotGreen",
    "●": "dotGreen",
    "⚫": "dotMuted",
    "🔴": "dotRed"
  };

  const EMOJI_KEYS = Object.keys(EMOJI_MAP).sort((a, b) => b.length - a.length);
  const ESCAPED = EMOJI_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const EMOJI_REGEX = new RegExp("(" + ESCAPED.join("|") + ")", "g");

  function createIconSpan(name, extraClass = "") {
    if (name === "dotGreen" || name === "dotMuted" || name === "dotRed") {
      const wrap = document.createElement("span");
      wrap.className = `cn-ico cn-ico-dot ${extraClass}`.trim();
      wrap.setAttribute("aria-hidden", "true");
      wrap.innerHTML = ICONS[name];
      return wrap;
    }
    const span = document.createElement("span");
    span.className = `cn-ico cn-ico-${name} ${extraClass}`.trim();
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = ICONS[name] || "";
    return span;
  }

  function getCategoryIconName(text) {
    const t = String(text || "");
    if (/غرف/i.test(t)) return "room";
    if (/بينج|بنج/i.test(t)) return "pingpong";
    if (/بلياردو/i.test(t)) return "billiard";
    if (/كافيه|طاول/i.test(t)) return "cafe";
    return "gamepad";
  }

  let isUpgrading = false;

  function upgradeHourglassBadges(root) {
    const badges = root.querySelectorAll
      ? root.querySelectorAll(".live-card-hourglass, #modalHourglassBadge")
      : [];
    badges.forEach((el) => {
      const isUrgent = Boolean(el.closest(".expired-alert"));
      if (!el.parentElement || !el.parentElement.classList.contains("hourglass-badge-wrap")) {
        const wrap = document.createElement("span");
        wrap.className = "hourglass-badge hourglass-badge-wrap";
        const ico = createIconSpan("hourglass", "cn-ico-sm is-ticking" + (isUrgent ? " is-urgent" : ""));
        el.parentNode.insertBefore(wrap, el);
        wrap.appendChild(ico);
        wrap.appendChild(el);
        el.classList.remove("hourglass-badge");
        el.classList.add("hourglass-text-only");
      } else {
        const ico = el.parentElement.querySelector(".cn-ico-hourglass");
        if (ico) ico.classList.toggle("is-urgent", isUrgent);
      }
      if (el.textContent && el.textContent.includes("⏳")) {
        el.textContent = el.textContent.replace(/⏳\s*/g, "").trim();
      }
    });
  }

  function upgradeUnitCards(root) {
    const cards = root.querySelectorAll ? root.querySelectorAll(".unit-card, .manage-unit-card") : [];
    cards.forEach((card) => {
      const top = card.querySelector(".unit-top");
      const pill = card.querySelector(".unit-cat-pill");
      if (!top || !pill || top.querySelector(".unit-cat-anim-ico")) return;

      const iconName = getCategoryIconName(pill.textContent);
      const isBusy = card.classList.contains("busy");
      const isMaint = card.classList.contains("maintenance-card");
      const ico = createIconSpan(
        isMaint ? "wrench" : iconName,
        `unit-cat-anim-ico ${isBusy ? "is-live" : ""} ${isMaint ? "is-maint" : ""}`.trim()
      );

      const group = document.createElement("div");
      group.className = "unit-top-badge-group";
      group.style.cssText = "display:inline-flex;align-items:center;gap:6px;";
      top.insertBefore(group, pill);
      group.appendChild(ico);
      group.appendChild(pill);
    });
  }

  function upgradeCloseButtons(root) {
    const btns = root.querySelectorAll ? root.querySelectorAll(".icon-btn") : [];
    btns.forEach((btn) => {
      if (btn.querySelector(".cn-ico")) return;
      if (btn.textContent.trim() === "✕") {
        btn.textContent = "";
        btn.appendChild(createIconSpan("close"));
      }
    });
  }

  function upgradeTextEmojis(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "OPTION" || tag === "TEXTAREA" || tag === "INPUT") {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest(".cn-ico, .live-card-hourglass, #modalHourglassBadge, .hourglass-text-only, #superAdminModal")) {
          return NodeFilter.FILTER_REJECT;
        }
        if (!node.nodeValue || !EMOJI_REGEX.test(node.nodeValue)) {
          EMOJI_REGEX.lastIndex = 0;
          return NodeFilter.FILTER_REJECT;
        }
        EMOJI_REGEX.lastIndex = 0;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach((textNode) => {
      const val = textNode.nodeValue;
      EMOJI_REGEX.lastIndex = 0;
      const parts = val.split(EMOJI_REGEX);
      if (parts.length <= 1) return;

      const parent = textNode.parentElement;
      const isBigCheck = Boolean(parent && parent.closest("#lastClosedInvoiceBox") && val.trim() === "✅");
      const isLoginHero = Boolean(parent && parent.closest("#loginModalBox") && val.trim() === "🎮");
      const isCheckDraw = isBigCheck || val.trim() === "✅";

      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        const iconName = EMOJI_MAP[part];
        if (iconName) {
          let cls = "";
          if (isLoginHero) cls = "cn-ico-hero is-live";
          else if (isBigCheck) cls = "cn-ico-xl cn-draw";
          else if (isCheckDraw) cls = "cn-draw";
          else if (iconName === "wrench") cls = "is-maint";
          else if (iconName === "hourglass") cls = "is-ticking";
          frag.appendChild(createIconSpan(iconName, cls));
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      });

      textNode.parentNode.replaceChild(frag, textNode);
    });
  }

  function runUpgrade(target = document.body) {
    if (!target || isUpgrading) return;
    isUpgrading = true;
    try {
      upgradeHourglassBadges(target);
      upgradeUnitCards(target);
      upgradeCloseButtons(target);
      upgradeTextEmojis(target);
    } finally {
      isUpgrading = false;
    }
  }

  function initObservers() {
    runUpgrade(document.body);

    const observer = new MutationObserver((mutations) => {
      if (isUpgrading) return;
      let shouldRunFull = false;
      const hgTargets = [];

      for (const m of mutations) {
        if (m.target && m.target.classList && (m.target.classList.contains("live-card-hourglass") || m.target.id === "modalHourglassBadge")) {
          hgTargets.push(m.target);
          continue;
        }
        if (m.addedNodes && m.addedNodes.length > 0) {
          shouldRunFull = true;
        }
      }

      if (hgTargets.length > 0 && !shouldRunFull) {
        isUpgrading = true;
        try {
          hgTargets.forEach((el) => {
            if (el.textContent && el.textContent.includes("⏳")) {
              el.textContent = el.textContent.replace(/⏳\s*/g, "").trim();
            }
          });
        } finally {
          isUpgrading = false;
        }
        return;
      }

      if (shouldRunFull) {
        runUpgrade(document.body);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    const drawer = document.getElementById("sideDrawer");
    const menuBtn = document.getElementById("btnMenuDrawer");
    if (drawer && menuBtn) {
      const syncMenuState = () => {
        menuBtn.classList.toggle("is-open", drawer.classList.contains("open"));
      };
      syncMenuState();
      new MutationObserver(syncMenuState).observe(drawer, {
        attributes: true,
        attributeFilter: ["class"]
      });
    }
  }

  document.addEventListener("pointerdown", (e) => {
    const host = e.target.closest("button, .drawer-item, .unit-card, .manage-unit-card, .buffet-prod-card, .catalog-card, .start-choice-card, .filter-chip, .transfer-unit-row");
    if (!host) return;
    const icons = host.querySelectorAll(".cn-ico");
    icons.forEach((ico) => {
      ico.classList.remove("cn-tap-pop");
      void ico.offsetWidth;
      ico.classList.add("cn-tap-pop");
      setTimeout(() => ico.classList.remove("cn-tap-pop"), 380);
    });
  }, { passive: true });

  document.addEventListener("click", (e) => {
    const refBtn = e.target.closest("#btnRefreshApp");
    if (refBtn) {
      const ico = refBtn.querySelector(".cn-ico-refresh");
      if (ico) {
        ico.classList.remove("cn-spinning");
        void ico.offsetWidth;
        ico.classList.add("cn-spinning");
        setTimeout(() => ico.classList.remove("cn-spinning"), 750);
      }
    }

    const eyeBtn = e.target.closest("#toggleLoginPassBtn");
    if (eyeBtn) {
      setTimeout(() => {
        const inp = document.getElementById("loginPinInput");
        if (!inp) return;
        const isVisible = inp.type === "text";
        eyeBtn.innerHTML = "";
        eyeBtn.appendChild(createIconSpan(isVisible ? "eyeClosed" : "eyeOpen"));
      }, 0);
    }
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initObservers);
  } else {
    initObservers();
  }
})();