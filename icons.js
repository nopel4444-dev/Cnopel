(() => {
  (function injectColorSvgStyles() {
    if (document.getElementById("cn-color-svg-fix")) return;
    const st = document.createElement("style");
    st.id = "cn-color-svg-fix";
    st.textContent = `
      .cn-ico svg {
        fill: initial;
        stroke: initial;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35));
      }
      .cn-ico-menu svg,
      .cn-ico-close svg,
      .cn-ico-refresh svg,
      .cn-ico-arrowLeft svg,
      .cn-ico-eyeOpen svg,
      .cn-ico-eyeClosed svg {
        stroke: currentColor;
        fill: none;
      }
      .cn-ico-play svg {
        fill: currentColor;
        stroke: currentColor;
      }
      .unit-cat-anim-ico {
        background: rgba(255, 255, 255, 0.06) !important;
        border-color: rgba(255, 255, 255, 0.14) !important;
      }
      .unit-cat-anim-ico svg {
        width: 17px !important;
        height: 17px !important;
      }
      .drawer-icon.cn-ico svg {
        width: 22px;
        height: 22px;
      }
    `;
    document.head.appendChild(st);
  })();

  const ICONS = {
    home: `<svg viewBox="0 0 24 24">
      <path d="M5 10.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9.5L12 4.5z" fill="#fef3c7" stroke="#d97706" stroke-width="1.3"/>
      <path class="home-roof" d="M2.5 11L12 3l9.5 8" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <rect class="home-door" x="9.5" y="13.5" width="5" height="7.5" rx="0.8" fill="#b45309"/>
      <rect x="6.8" y="11" width="2.4" height="2.4" rx="0.5" fill="#38bdf8"/>
      <rect x="14.8" y="11" width="2.4" height="2.4" rx="0.5" fill="#38bdf8"/>
      <line x1="3" y1="21" x2="21" y2="21" stroke="#22c55e" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    gamepad: `<svg viewBox="0 0 24 24">
      <g class="gp-body">
        <rect x="2" y="6" width="20" height="12" rx="5.5" fill="#475569" stroke="#cbd5e1" stroke-width="1.3"/>
        <path d="M5.5 12h4M7.5 10v4" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
        <circle class="gp-btn-1" cx="15" cy="10.2" r="1.2" fill="#22c55e"/>
        <circle class="gp-btn-2" cx="17.8" cy="12" r="1.2" fill="#f43f5e"/>
        <circle class="gp-btn-1" cx="15" cy="13.8" r="1.2" fill="#38bdf8"/>
        <circle class="gp-btn-2" cx="12.6" cy="12" r="1.1" fill="#fbbf24"/>
      </g>
    </svg>`,

    pingpong: `<svg viewBox="0 0 24 24">
      <g class="pp-paddle">
        <path d="M13.5 13.5L19.5 19.5" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>
        <circle cx="10" cy="10" r="6.2" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/>
        <path d="M6.5 13.5a6.2 6.2 0 0 0 7-7" fill="none" stroke="#991b1b" stroke-width="1.2"/>
      </g>
      <circle class="pp-ball" cx="19" cy="6" r="2.4" fill="#fb923c" stroke="#fef3c7" stroke-width="0.9"/>
    </svg>`,

    billiard: `<svg viewBox="0 0 24 24">
      <circle class="bl-outer" cx="12" cy="12" r="9.2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
      <circle class="bl-inner" cx="12" cy="12" r="4.1" fill="#f8fafc"/>
      <circle class="bl-dot" cx="12" cy="10.7" r="1.1" fill="#0f172a"/>
      <circle class="bl-dot" cx="12" cy="13.2" r="1.25" fill="#0f172a"/>
    </svg>`,

    room: `<svg viewBox="0 0 24 24">
      <path class="rm-sofa" d="M4.5 11.5V9A2.5 2.5 0 0 1 7 6.5h10A2.5 2.5 0 0 1 19.5 9v2.5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.2"/>
      <path class="rm-sofa" d="M3 11.5a2 2 0 0 1 2 2v1.5h14v-1.5a2 2 0 1 1 3.5 1.3V18a1.2 1.2 0 0 1-1.2 1.2H2.7A1.2 1.2 0 0 1 1.5 18v-3.2a2 2 0 0 1 1.5-3.3z" fill="#3b82f6" stroke="#bfdbfe" stroke-width="1.1"/>
      <line x1="5" y1="19.5" x2="5" y2="21.5" stroke="#d97706" stroke-width="2" stroke-linecap="round"/>
      <line x1="19" y1="19.5" x2="19" y2="21.5" stroke="#d97706" stroke-width="2" stroke-linecap="round"/>
      <path class="rm-star" d="M12 1.5l.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3z" fill="#fbbf24"/>
    </svg>`,

    cafe: `<svg viewBox="0 0 24 24">
      <ellipse cx="10.5" cy="20" rx="7.5" ry="1.6" fill="#94a3b8"/>
      <path class="cf-cup" d="M4.5 10h12v4.8a5.2 5.2 0 0 1-5.2 5.2H9.7a5.2 5.2 0 0 1-5.2-5.2V10z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>
      <ellipse cx="10.5" cy="10" rx="6" ry="1.8" fill="#78350f"/>
      <path class="cf-cup" d="M16.5 11.2h1.8a2.3 2.3 0 0 1 0 4.6h-1.8" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
      <path class="cf-steam steam-1" d="M8.2 7c0-1.5 1.4-1.5 1.4-3" fill="none" stroke="#fde68a" stroke-width="1.7" stroke-linecap="round"/>
      <path class="cf-steam steam-2" d="M12.2 7c0-1.5 1.4-1.5 1.4-3" fill="none" stroke="#fde68a" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`,

    cart: `<svg viewBox="0 0 24 24">
      <g class="cart-body">
        <path d="M6.5 6.5h13.5l-1.8 7.5H7.8z" fill="#38bdf8" fill-opacity="0.28" stroke="#cbd5e1" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M2 3.5h3l2.6 10.5h10.6" fill="none" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="11" cy="8.5" r="1.4" fill="#fbbf24"/>
        <circle cx="14.8" cy="8.8" r="1.4" fill="#22c55e"/>
        <circle class="cart-wheel" cx="9" cy="19.5" r="1.7" fill="#fbbf24" stroke="#f8fafc" stroke-width="0.9"/>
        <circle class="cart-wheel" cx="17.5" cy="19.5" r="1.7" fill="#fbbf24" stroke="#f8fafc" stroke-width="0.9"/>
      </g>
    </svg>`,

    clock: `<svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9.2" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>
      <line class="clk-hour" x1="12" y1="12" x2="12" y2="7.2" stroke="#1e293b" stroke-width="2.1" stroke-linecap="round"/>
      <line class="clk-min" x1="12" y1="12" x2="15.8" y2="14.2" stroke="#ef4444" stroke-width="1.9" stroke-linecap="round"/>
      <circle cx="12" cy="12" r="1.2" fill="#ef4444"/>
    </svg>`,

    alarm: `<svg viewBox="0 0 24 24">
      <path d="M5 3L2 6M19 3l3 3" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
      <circle cx="12" cy="13" r="8.2" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.9"/>
      <line class="clk-hour" x1="12" y1="13" x2="12" y2="8.8" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      <line class="clk-min" x1="12" y1="13" x2="15.3" y2="13" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    chart: `<svg viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.1"/>
      <rect class="bar-1" x="5.5" y="12" width="3.4" height="7" rx="0.8" fill="#22c55e"/>
      <rect class="bar-2" x="10.3" y="7" width="3.4" height="12" rx="0.8" fill="#ef4444"/>
      <rect class="bar-3" x="15.1" y="9.5" width="3.4" height="9.5" rx="0.8" fill="#3b82f6"/>
    </svg>`,

    audit: `<svg viewBox="0 0 24 24">
      <rect x="4.5" y="4" width="15" height="17.5" rx="2.2" fill="#d97706" stroke="#fbbf24" stroke-width="1.1"/>
      <rect x="6.5" y="6.2" width="11" height="13.2" rx="1.2" fill="#f8fafc"/>
      <path d="M9 4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5H9V4z" fill="#94a3b8"/>
      <line class="audit-scan" x1="8.2" y1="10" x2="15.8" y2="10" stroke="#22c55e" stroke-width="2" stroke-linecap="round"/>
      <line x1="8.2" y1="14" x2="14" y2="14" stroke="#64748b" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`,

    settings: `<svg viewBox="0 0 24 24">
      <g class="gear-wheel">
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" fill="#60a5fa" stroke="#bfdbfe" stroke-width="1.2"/>
        <circle cx="12" cy="12" r="3.4" fill="#1e293b" stroke="#93c5fd" stroke-width="1.2"/>
      </g>
    </svg>`,

    crown: `<svg viewBox="0 0 24 24">
      <path class="crown-body" d="M3 18.5h18l1.2-10-5 4.2L12 5.5l-5.2 7.2-5-4.2L3 18.5z" fill="#fbbf24" stroke="#d97706" stroke-width="1.3" stroke-linejoin="round"/>
      <rect x="3" y="18.2" width="18" height="2.4" rx="1" fill="#f59e0b" stroke="#b45309" stroke-width="0.9"/>
      <circle class="crown-gem" cx="12" cy="4.8" r="1.4" fill="#fde047"/>
      <circle cx="2" cy="7.8" r="1.1" fill="#fde047"/>
      <circle cx="22" cy="7.8" r="1.1" fill="#fde047"/>
      <circle class="crown-gem" cx="12" cy="14" r="1.6" fill="#ef4444"/>
      <circle cx="7.5" cy="15" r="1.2" fill="#38bdf8"/>
      <circle cx="16.5" cy="15" r="1.2" fill="#22c55e"/>
    </svg>`,

    globe: `<svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9.2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.3"/>
      <ellipse class="globe-ring" cx="12" cy="12" rx="4.2" ry="9.2" fill="none" stroke="#86efac" stroke-width="1.5"/>
      <line x1="3" y1="12" x2="21" y2="12" stroke="#bae6fd" stroke-width="1.4"/>
      <path d="M5 7.5h14M5 16.5h14" stroke="#bae6fd" stroke-width="1.1" stroke-opacity="0.7"/>
    </svg>`,

    branch: `<svg viewBox="0 0 24 24">
      <rect x="4" y="3.5" width="16" height="17.5" rx="2" fill="#64748b" stroke="#cbd5e1" stroke-width="1.2"/>
      <rect x="9.5" y="16" width="5" height="5" fill="#38bdf8"/>
      <rect class="win-1" x="7" y="7" width="3" height="2.6" rx="0.5" fill="#fde047"/>
      <rect class="win-2" x="14" y="7" width="3" height="2.6" rx="0.5" fill="#fde047"/>
      <rect class="win-3" x="7" y="11.5" width="3" height="2.6" rx="0.5" fill="#93c5fd"/>
      <rect class="win-4" x="14" y="11.5" width="3" height="2.6" rx="0.5" fill="#93c5fd"/>
    </svg>`,

    logout: `<svg viewBox="0 0 24 24">
      <rect x="3" y="3.5" width="9" height="17" rx="1.5" fill="#b45309" stroke="#fbbf24" stroke-width="1.2"/>
      <circle cx="9.8" cy="12" r="1" fill="#fde047"/>
      <g class="exit-arrow">
        <polyline points="16.5 16.5 21 12 16.5 7.5" fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="21" y1="12" x2="11" y2="12" stroke="#f87171" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </svg>`,

    close: `<svg viewBox="0 0 24 24"><g class="x-cross"><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></g></svg>`,
    refresh: `<svg viewBox="0 0 24 24"><g class="ref-arc"><path d="M21 12a9 9 0 1 1-2.64-6.36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><polyline points="21 3 21 9 15 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,

    invoice: `<svg viewBox="0 0 24 24">
      <g class="inv-paper">
        <path d="M5.5 3h13v18l-3.2-2-3.3 2-3.3-2-3.2 2V3z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
        <line class="inv-l1" x1="8.5" y1="8" x2="15.5" y2="8" stroke="#7c3aed" stroke-width="2" stroke-linecap="round"/>
        <line class="inv-l2" x1="8.5" y1="12" x2="15.5" y2="12" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>
        <line class="inv-l3" x1="8.5" y1="16" x2="12.5" y2="16" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/>
      </g>
    </svg>`,

    qr: `<svg viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" rx="1.2" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="14" y="3" width="7" height="7" rx="1.2" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="3" y="14" width="7" height="7" rx="1.2" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="14" y="14" width="3" height="3" fill="#fbbf24"/>
      <rect x="18" y="18" width="3" height="3" fill="#fbbf24"/>
      <line class="qr-beam" x1="2" y1="12" x2="22" y2="12" stroke="#22c55e" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    play: `<svg viewBox="0 0 24 24"><polygon class="play-tri" points="7 5 19 12 7 19 7 5" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24"><polyline class="arr-l" points="15 18 9 12 15 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

    hourglass: `<svg viewBox="0 0 24 24">
      <g class="hg-glass">
        <path d="M6.5 3.5h11v3.2a5.5 5.5 0 0 1-5.5 5.3 5.5 5.5 0 0 1-5.5-5.3V3.5z" fill="#fde047" stroke="#f59e0b" stroke-width="1.2"/>
        <path d="M6.5 20.5h11v-3.2a5.5 5.5 0 0 0-5.5-5.3 5.5 5.5 0 0 0-5.5 5.3v3.2z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.2"/>
        <line x1="5.5" y1="3" x2="18.5" y2="3" stroke="#d97706" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="5.5" y1="21" x2="18.5" y2="21" stroke="#d97706" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </svg>`,

    stopwatch: `<svg viewBox="0 0 24 24">
      <line class="sw-btn" x1="10" y1="2" x2="14" y2="2" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="12" y1="2" x2="12" y2="5" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="12" cy="13" r="8.2" fill="#f1f5f9" stroke="#38bdf8" stroke-width="1.8"/>
      <line class="sw-hand" x1="12" y1="13" x2="15.8" y2="9.2" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
      <circle cx="12" cy="13" r="1.2" fill="#1e293b"/>
    </svg>`,

    single: `<svg viewBox="0 0 24 24">
      <g class="usr-one">
        <circle cx="12" cy="8" r="3.6" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.1"/>
        <path d="M4.8 20.5a7.2 7.2 0 0 1 14.4 0z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.1"/>
      </g>
    </svg>`,

    multi: `<svg viewBox="0 0 24 24">
      <g class="usr-right">
        <circle cx="16.5" cy="9" r="2.8" fill="#a78bfa"/>
        <path d="M13 20.5a5.5 5.5 0 0 1 8.5 0z" fill="#7c3aed"/>
      </g>
      <g class="usr-left">
        <circle cx="8.8" cy="8" r="3.2" fill="#38bdf8" stroke="#bae6fd" stroke-width="1"/>
        <path d="M2.5 20.5a6.3 6.3 0 0 1 12.6 0z" fill="#2563eb" stroke="#93c5fd" stroke-width="1"/>
      </g>
    </svg>`,

    target: `<svg viewBox="0 0 24 24">
      <circle class="tgt-outer" cx="12" cy="12" r="9.2" fill="#ef4444" stroke="#fca5a5" stroke-width="1"/>
      <circle class="tgt-mid" cx="12" cy="12" r="5.6" fill="#f8fafc"/>
      <circle class="tgt-core" cx="12" cy="12" r="2.4" fill="#ef4444"/>
    </svg>`,

    cash: `<svg viewBox="0 0 24 24">
      <g class="cash-bill">
        <rect x="2" y="6" width="20" height="12" rx="2.2" fill="#22c55e" stroke="#86efac" stroke-width="1.2"/>
        <circle cx="12" cy="12" r="2.8" fill="#fde047"/>
        <path d="M5.5 12h.8M17.7 12h.8" stroke="#dcfce7" stroke-width="2" stroke-linecap="round"/>
      </g>
    </svg>`,

    instapay: `<svg viewBox="0 0 24 24">
      <rect x="6" y="2" width="12" height="20" rx="2.6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/>
      <rect x="7.8" y="4.5" width="8.4" height="12" rx="1" fill="#0f172a"/>
      <path class="insta-wave" d="M9.5 11.5l2.5-2.8 2.5 2.8" fill="none" stroke="#a78bfa" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="12" cy="18.8" r="1" fill="#38bdf8"/>
    </svg>`,

    check: `<svg viewBox="0 0 24 24">
      <circle class="chk-ring" cx="12" cy="12" r="9.5" fill="#22c55e" stroke="#86efac" stroke-width="1.2"/>
      <polyline class="chk-mark" points="8 12.4 10.8 15.2 16.5 9.2" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    wrench: `<svg viewBox="0 0 24 24">
      <path class="wr-tool" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" fill="#94a3b8" stroke="#f59e0b" stroke-width="1.3"/>
    </svg>`,

    trash: `<svg viewBox="0 0 24 24">
      <path class="tr-lid" d="M3 6h18M9 6V4h6v2" fill="none" stroke="#f87171" stroke-width="2" stroke-linecap="round"/>
      <path d="M18.5 6.5l-1 13.5a2 2 0 0 1-2 1.8H8.5a2 2 0 0 1-2-1.8l-1-13.5z" fill="#ef4444" fill-opacity="0.22" stroke="#f87171" stroke-width="1.5"/>
      <line x1="10" y1="10.5" x2="10" y2="17" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="14" y1="10.5" x2="14" y2="17" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    edit: `<svg viewBox="0 0 24 24">
      <line x1="12" y1="20" x2="21" y2="20" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>
      <path class="ed-pen" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.2"/>
    </svg>`,

    box: `<svg viewBox="0 0 24 24">
      <g class="bx-body">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill="#d97706" stroke="#fde68a" stroke-width="1.2"/>
        <polyline points="3.3 7 12 12 20.7 7" fill="none" stroke="#fef3c7" stroke-width="1.4"/>
        <line x1="12" y1="22" x2="12" y2="12" stroke="#fef3c7" stroke-width="1.4"/>
      </g>
    </svg>`,

    transfer: `<svg viewBox="0 0 24 24">
      <g class="tr-top"><polyline points="17 2 21 6 17 10" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><line x1="3" y1="6" x2="21" y2="6" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/></g>
      <g class="tr-bot"><polyline points="7 22 3 18 7 14" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/><line x1="21" y1="18" x2="3" y2="18" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/></g>
    </svg>`,

    spark: `<svg viewBox="0 0 24 24"><path class="sp-star" d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" fill="#fbbf24" stroke="#fde047" stroke-width="0.9"/></svg>`,
    eyeOpen: `<svg viewBox="0 0 24 24"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z" fill="none" stroke="currentColor" stroke-width="1.9"/><circle class="eye-pupil" cx="12" cy="12" r="3" fill="#38bdf8"/></svg>`,
    eyeClosed: `<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.1A10.4 10.4 0 0 1 12 5c6.2 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A16.5 16.5 0 0 0 2 12s3.8 7 10 7a9.9 9.9 0 0 0 4.6-1.1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,

    lock: `<svg viewBox="0 0 24 24">
      <path class="lk-shackle" d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="#cbd5e1" stroke-width="2.2"/>
      <rect x="4" y="11" width="16" height="10" rx="2.2" fill="#f59e0b" stroke="#fde68a" stroke-width="1.2"/>
      <circle cx="12" cy="16" r="1.4" fill="#1e293b"/>
    </svg>`,

    user: `<svg viewBox="0 0 24 24">
      <circle cx="12" cy="8" r="4" fill="#38bdf8"/>
      <path d="M4 21a8 8 0 0 1 16 0z" fill="#6366f1"/>
    </svg>`,

    key: `<svg viewBox="0 0 24 24">
      <g class="key-body">
        <circle cx="7.5" cy="15.5" r="4.5" fill="#fbbf24" stroke="#b45309" stroke-width="1.2"/>
        <circle cx="7" cy="16" r="1.4" fill="#1e293b"/>
        <path d="M10.8 12.2L20 3l2 2-2 2 2 2-2.5 2.5" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </svg>`,

    shield: `<svg viewBox="0 0 24 24">
      <path class="sh-body" d="M12 2l8 3.5v6.5c0 5.2-3.4 8.9-8 10-4.6-1.1-8-4.8-8-10V5.5L12 2z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.3"/>
      <polyline points="9 12 11 14 15.5 9.5" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    money: `<svg viewBox="0 0 24 24">
      <circle class="mn-coin" cx="12" cy="12" r="9.2" fill="#fbbf24" stroke="#d97706" stroke-width="1.4"/>
      <path d="M12 7v10M14.5 9.5c0-1-1.1-1.8-2.5-1.8s-2.5.8-2.5 1.8 1 1.6 2.5 2 2.5 1 2.5 2-1.1 1.8-2.5 1.8-2.5-.8-2.5-1.8" fill="none" stroke="#78350f" stroke-width="1.9" stroke-linecap="round"/>
    </svg>`,
meal: `<svg viewBox="0 0 24 24">
      <g class="ml-dish">
        <path d="M4.5 11.5a7.5 6.5 0 0 1 15 0z" fill="#f59e0b" stroke="#fde68a" stroke-width="1.2"/>
        <path d="M3.5 14h17" stroke="#22c55e" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="4" y="16" width="16" height="3.2" rx="1.6" fill="#d97706" stroke="#fde68a" stroke-width="1"/>
      </g>
    </svg>`,
    juice: `<svg viewBox="0 0 24 24">
      <path class="jc-straw" d="M12 7V3l3.2-1" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
      <rect x="7" y="7" width="10" height="14" rx="2" fill="#fb923c" stroke="#fed7aa" stroke-width="1.2"/>
      <circle cx="12" cy="14" r="2.2" fill="#fde047"/>
    </svg>`,

    tag: `<svg viewBox="0 0 24 24">
      <path class="tg-body" d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" fill="#ec4899" stroke="#fbcfe8" stroke-width="1.2"/>
      <circle cx="7.5" cy="7.5" r="1.4" fill="#ffffff"/>
    </svg>`,

    palette: `<svg viewBox="0 0 24 24">
      <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-1.6-1-2.2c-.4-.5-.2-1.3.5-1.3H16a5 5 0 0 0 5-5 7.5 7.5 0 0 0-9-7.5z" fill="#fde68a" stroke="#d97706" stroke-width="1.2"/>
      <circle class="pal-d1" cx="7.5" cy="10.5" r="1.3" fill="#ef4444"/>
      <circle class="pal-d2" cx="10.5" cy="7" r="1.3" fill="#3b82f6"/>
      <circle class="pal-d3" cx="15" cy="8" r="1.3" fill="#22c55e"/>
    </svg>`,

    pin: `<svg viewBox="0 0 24 24">
      <g class="pin-drop">
        <path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/>
        <circle cx="12" cy="10" r="2.6" fill="#ffffff"/>
      </g>
    </svg>`,

    camera: `<svg viewBox="0 0 24 24">
      <path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" fill="#334155" stroke="#94a3b8" stroke-width="1.3"/>
      <circle class="cam-lens" cx="12" cy="13" r="3.6" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.3"/>
    </svg>`,

    print: `<svg viewBox="0 0 24 24">
      <rect x="6" y="3" width="12" height="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" fill="#64748b" stroke="#cbd5e1" stroke-width="1.2"/>
      <rect class="pr-paper" x="6" y="14" width="12" height="7" rx="1" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>
    </svg>`,

    pdf: `<svg viewBox="0 0 24 24">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <polyline points="14 2 14 8 20 8" fill="#ef4444"/>
      <line x1="8" y1="13" x2="16" y2="13" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
      <line x1="8" y1="17" x2="13" y2="17" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    calendar: `<svg viewBox="0 0 24 24">
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.2" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <path d="M3 6.7A2.2 2.2 0 0 1 5.2 4.5h13.6A2.2 2.2 0 0 1 21 6.7V10H3V6.7z" fill="#ef4444"/>
      <line x1="8" y1="2" x2="8" y2="6" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
      <line x1="16" y1="2" x2="16" y2="6" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

    warn: `<svg viewBox="0 0 24 24">
      <path class="wrn-tri" d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" fill="#f59e0b" stroke="#fde047" stroke-width="1.2"/>
      <line x1="12" y1="9" x2="12" y2="13.8" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="12" cy="17.2" r="1" fill="#1e293b"/>
    </svg>`,

    stop: `<svg viewBox="0 0 24 24">
      <circle class="stp-ring" cx="12" cy="12" r="9.2" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/>
      <line x1="7.5" y1="12" x2="16.5" y2="12" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    save: `<svg viewBox="0 0 24 24">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" fill="#3b82f6" stroke="#93c5fd" stroke-width="1.2"/>
      <rect x="7" y="13" width="10" height="8" fill="#f8fafc"/>
      <rect x="7" y="3" width="8" height="5" fill="#cbd5e1"/>
    </svg>`,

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
    span.dataset.cnColored = "1";
    span.innerHTML = ICONS[name] || "";
    return span;
  }

  function getCategoryIconName(text) {
    const t = String(text || "");
    if (/غرف/i.test(t)) return "room";
    if (/بينج|بنج/i.test(t)) return "pingpong";
    if (/بلياردو/i.test(t)) return "billiard";
    if (/كافيه|طاول/i.test(t)) return "cafe";
    if (/مشروبات/i.test(t)) return "juice";
    if (/وجبات/i.test(t)) return "meal";
    if (/أخرى|اخرى/i.test(t)) return "box";
    return "gamepad";
  }

  let isUpgrading = false;

  function upgradeExistingIconSpans(root) {
    const spans = root.querySelectorAll ? root.querySelectorAll(".cn-ico:not([data-cn-colored])") : [];
    spans.forEach((sp) => {
      for (const cls of sp.classList) {
        if (!cls.startsWith("cn-ico-")) continue;
        const name = cls.slice(7);
        if (ICONS[name]) {
          sp.innerHTML = ICONS[name];
          sp.dataset.cnColored = "1";
          break;
        }
      }
    });
  }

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
    const cards = root.querySelectorAll ? root.querySelectorAll(".unit-card, .manage-unit-card, .buffet-prod-card") : [];
    cards.forEach((card) => {
      const top = card.querySelector(".unit-top");
      const pill = card.querySelector(".unit-cat-pill");
      if (!top || !pill || top.querySelector(".unit-cat-anim-ico")) return;

      const iconName = getCategoryIconName(pill.textContent);
      const isBuffetCard = card.classList.contains("buffet-prod-card");
      const isBusy = card.classList.contains("busy") || (isBuffetCard && !card.querySelector(".sold-out-badge"));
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
      upgradeExistingIconSpans(target);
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