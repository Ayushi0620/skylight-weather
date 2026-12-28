/* ============================================================
   Skylight — Handcrafted Weather & UI SVG Icons
   All icons are decorative (paired with text or aria-label)
   ============================================================ */

window.SkylightIcons = (function () {
  const ui = {
    search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    locate: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="7" stroke-opacity="0.4"/></svg>`,
    refresh: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`,
    wind: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.7 7.7A2.5 2.5 0 1 1 19.5 12H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`,
    humidity: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7 6.3 9.4a7.5 7.5 0 1 0 11.4 0L12 2.7Z"/></svg>`,
    uv: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
    pressure: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M13.4 10.6 17 7"/><path d="M4.9 18.4A9 9 0 1 1 19.1 18.4"/></svg>`,
    cloud: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M17.5 19H7a4.5 4.5 0 0 1-.8-8.93A6 6 0 0 1 17.8 9a4 4 0 0 1-.3 10Z"/></svg>`,
    sun: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 10a4 4 0 0 1 4 4"/><path d="M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6 17 7M2 14h20"/></svg>`
  };

  function weather(iconType, animated = true) {
    const a = animated;
    switch (iconType) {
      case 'clear-day':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#fde047" opacity="0.22" class="${a ? 'anim-pulse' : ''}"/>
          <g class="${a ? 'anim-sun-rays' : ''}" stroke="#fde047" stroke-width="3.2" stroke-linecap="round">
            <line x1="32" y1="6" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="58"/>
            <line x1="6" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="58" y2="32"/>
            <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/><line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
            <line x1="50.4" y1="13.6" x2="46.2" y2="17.8"/><line x1="17.8" y1="46.2" x2="13.6" y2="50.4"/>
          </g>
          <circle cx="32" cy="32" r="13.5" fill="#fde047" stroke="#fef08a" stroke-width="1"/>
          <circle cx="28" cy="27.5" r="7" fill="#fef9c3" opacity="0.65"/>
        </svg>`;

      case 'clear-night':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="34" cy="32" r="20" fill="#c7d2fe" opacity="0.16" class="${a ? 'anim-pulse' : ''}"/>
          <path d="M40.5 16.5A16 16 0 1 0 47.5 41a13 13 0 1 1-7-24.5Z" fill="#e0e7ff" stroke="#c7d2fe" stroke-width="1.2"/>
          <circle cx="17" cy="18" r="1.8" fill="#fef08a"/>
          <circle cx="49" cy="16" r="1.4" fill="#e0e7ff"/>
          <circle cx="46" cy="25" r="1.1" fill="#e0e7ff" opacity="0.8"/>
        </svg>`;

      case 'partly-cloudy-day':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="10.5" fill="#fde047" class="${a ? 'anim-pulse' : ''}"/>
          <g stroke="#fde047" stroke-width="2.6" stroke-linecap="round">
            <line x1="24" y1="8" x2="24" y2="11"/>
            <line x1="8" y1="24" x2="11" y2="24"/>
            <line x1="12.7" y1="12.7" x2="14.8" y2="14.8"/>
            <line x1="35.3" y1="12.7" x2="33.2" y2="14.8"/>
          </g>
          <path class="${a ? 'anim-float' : ''}" d="M20 48h27a9 9 0 0 0 1.2-17.92 12 12 0 0 0-23.1 2.75A7.8 7.8 0 0 0 20 48Z" fill="#f8fafc" stroke="#dbeafe" stroke-width="1.2"/>
        </svg>`;

      case 'partly-cloudy-night':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M28 11a11 11 0 1 0 4.5 19.5A9 9 0 1 1 28 11Z" fill="#e0e7ff"/>
          <circle cx="13" cy="15" r="1.4" fill="#fef08a"/>
          <path class="${a ? 'anim-float' : ''}" d="M20 48h27a9 9 0 0 0 1.2-17.92 12 12 0 0 0-23.1 2.75A7.8 7.8 0 0 0 20 48Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.2"/>
        </svg>`;

      case 'cloudy':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M16 37h22a7.5 7.5 0 0 0 1-14.93A10 10 0 0 0 19.7 24 6.5 6.5 0 0 0 16 37Z" fill="#cbd5e1" opacity="0.88"/>
          <path class="${a ? 'anim-float' : ''}" d="M20 49h27a9 9 0 0 0 1.1-17.93 11.8 11.8 0 0 0-22.7 2.8A7.6 7.6 0 0 0 20 49Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/>
        </svg>`;

      case 'rain':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M17 40h30a9 9 0 0 0 1.1-17.93 12 12 0 0 0-23 2.8A7.7 7.7 0 0 0 17 40Z" fill="#e2e8f0"/>
          <line class="${a ? 'anim-rain-drop' : ''}" x1="23" y1="44" x2="20" y2="52" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/>
          <line class="${a ? 'anim-rain-drop d2' : ''}" x1="33" y1="44" x2="30" y2="53" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
          <line class="${a ? 'anim-rain-drop d3' : ''}" x1="43" y1="44" x2="40" y2="52" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/>
        </svg>`;

      case 'storm':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M16 38h31a9 9 0 0 0 1.1-17.93 12 12 0 0 0-23 2.8A7.7 7.7 0 0 0 16 38Z" fill="#cbd5e1"/>
          <path class="${a ? 'anim-pulse' : ''}" d="M35 35h-6l-5 12h6l-3 11 13-15h-7l2-8Z" fill="#facc15" stroke="#fef08a" stroke-width="0.8"/>
          <line class="${a ? 'anim-rain-drop' : ''}" x1="21" y1="43" x2="18.5" y2="50" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round"/>
          <line class="${a ? 'anim-rain-drop d2' : ''}" x1="44" y1="43" x2="41.5" y2="50" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;

      case 'snow':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M17 39h30a9 9 0 0 0 1.1-17.93 12 12 0 0 0-23 2.8A7.7 7.7 0 0 0 17 39Z" fill="#f1f5f9"/>
          <circle class="${a ? 'anim-rain-drop' : ''}" cx="23" cy="46" r="2.6" fill="#e0f2fe"/>
          <circle class="${a ? 'anim-rain-drop d2' : ''}" cx="33" cy="49" r="3" fill="#ffffff"/>
          <circle class="${a ? 'anim-rain-drop d3' : ''}" cx="43" cy="46" r="2.5" fill="#e0f2fe"/>
        </svg>`;

      case 'fog':
      default:
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M17 33h30a8 8 0 0 0 1-15.93 10.5 10.5 0 0 0-20.3 2.4A6.8 6.8 0 0 0 17 33Z" fill="#e2e8f0" opacity="0.9"/>
          <line x1="14" y1="41" x2="50" y2="41" stroke="#f1f5f9" stroke-width="3.2" stroke-linecap="round" opacity="0.88"/>
          <line x1="18" y1="48" x2="46" y2="48" stroke="#cbd5e1" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
          <line x1="22" y1="54" x2="42" y2="54" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round" opacity="0.54"/>
        </svg>`;
    }
  }

  return { ui, weather };
})();
