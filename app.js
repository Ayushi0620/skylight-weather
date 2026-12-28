/* ============================================================
   Skylight — Interactive Weather App Controller & Canvas FX
   ============================================================ */

(function () {
  'use strict';

  const { ui, weather: weatherIcon } = window.SkylightIcons;
  const { PRESET_CITIES, describeWmo, buildDemoWeather, searchCities, reverseGeocode, fetchWeather } = window.SkylightData;

  const STORAGE_UNIT = 'skylight_unit';
  const STORAGE_CITY = 'skylight_last_city';
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const THEME_META_COLOR = {
    'clear-day': '#0a4887',
    'clear-night': '#060b1d',
    'partly-cloudy': '#263f5d',
    'overcast': '#26303d',
    'rain': '#142235',
    'storm': '#0b1020',
    'snow': '#2c435c',
    'fog': '#33404a'
  };

  const PREVIEW_OVERRIDES = {
    'clear-day':     { icon: 'clear-day',         label: 'Clear Sky',      summary: 'Previewing a bright, sunny atmosphere with warm golden light.' },
    'clear-night':   { icon: 'clear-night',       label: 'Clear Night',    summary: 'Previewing a crisp, star-filled midnight sky.' },
    'partly-cloudy': { icon: 'partly-cloudy-day', label: 'Partly Cloudy',  summary: 'Previewing soft drifting cloud bands over a calm blue sky.' },
    'rain':          { icon: 'rain',              label: 'Rain',           summary: 'Previewing cool rainfall with angled rain streaks.' },
    'storm':         { icon: 'storm',             label: 'Thunderstorm',   summary: 'Previewing a dramatic storm cell with rain and distant sheet lightning.' },
    'snow':          { icon: 'snow',              label: 'Snowfall',       summary: 'Previewing serene winter air with gently drifting snowflakes.' },
    'fog':           { icon: 'fog',               label: 'Fog & Mist',     summary: 'Previewing layered atmospheric mist and muted skies.' }
  };

  const state = {
    unit: loadUnit(),
    city: loadSavedCity() || PRESET_CITIES[0],
    data: null,
    quickTemps: new Map(),
    previewMode: 'live',
    searchResults: [],
    activeResultIdx: -1
  };

  // DOM References
  const el = {
    themeMeta: document.getElementById('theme-color-meta'),
    canvas: document.getElementById('atmosphere-canvas'),
    searchInput: document.getElementById('city-search'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    searchResults: document.getElementById('search-results'),
    locateBtn: document.getElementById('locate-btn'),
    refreshBtn: document.getElementById('refresh-btn'),
    unitC: document.getElementById('unit-c'),
    unitF: document.getElementById('unit-f'),
    quickCitiesList: document.getElementById('quick-cities-list'),
    statusBanner: document.getElementById('status-banner'),
    locationHeading: document.getElementById('location-heading'),
    locationMeta: document.getElementById('location-meta'),
    dataBadge: document.getElementById('data-badge'),
    conditionPill: document.getElementById('condition-pill'),
    heroIcon: document.getElementById('hero-icon'),
    currentTemp: document.getElementById('current-temp'),
    feelsLike: document.getElementById('feels-like'),
    highLow: document.getElementById('high-low'),
    conditionSummary: document.getElementById('condition-summary'),
    stripHumidity: document.getElementById('strip-humidity'),
    stripWind: document.getElementById('strip-wind'),
    stripRain: document.getElementById('strip-rain'),
    stripUv: document.getElementById('strip-uv'),
    hourlyChart: document.getElementById('hourly-chart'),
    chartTooltip: document.getElementById('chart-tooltip'),
    hourlyStrip: document.getElementById('hourly-strip'),
    dailyList: document.getElementById('daily-list'),
    metricWindSpeed: document.getElementById('metric-wind-speed'),
    metricWindDir: document.getElementById('metric-wind-dir'),
    compassNeedle: document.getElementById('compass-needle'),
    metricHumidity: document.getElementById('metric-humidity'),
    humidityMeter: document.getElementById('humidity-meter'),
    metricHumidityDesc: document.getElementById('metric-humidity-desc'),
    metricUv: document.getElementById('metric-uv'),
    uvDot: document.getElementById('uv-dot'),
    metricUvDesc: document.getElementById('metric-uv-desc'),
    metricPressure: document.getElementById('metric-pressure'),
    metricPressureDesc: document.getElementById('metric-pressure-desc'),
    metricCloud: document.getElementById('metric-cloud'),
    cloudMeter: document.getElementById('cloud-meter'),
    metricPrecipDesc: document.getElementById('metric-precip-desc'),
    solarProgress: document.getElementById('solar-progress'),
    solarSunDot: document.getElementById('solar-sun-dot'),
    metricSunrise: document.getElementById('metric-sunrise'),
    metricSunset: document.getElementById('metric-sunset'),
    previewChips: document.getElementById('preview-chips'),
    lastUpdated: document.getElementById('last-updated')
  };

  /* ---------- Storage Helpers ---------- */
  function loadUnit() {
    try {
      const saved = localStorage.getItem(STORAGE_UNIT);
      return saved === 'F' ? 'F' : 'C';
    } catch { return 'C'; }
  }

  function saveUnit(u) {
    try { localStorage.setItem(STORAGE_UNIT, u); } catch { /* ignore */ }
  }

  function loadSavedCity() {
    try {
      const raw = localStorage.getItem(STORAGE_CITY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.lat === 'number' && typeof parsed.lon === 'number' && parsed.name) {
        return parsed;
      }
      return null;
    } catch { return null; }
  }

  function saveCity(city) {
    try {
      localStorage.setItem(STORAGE_CITY, JSON.stringify({
        name: city.name,
        region: city.region || '',
        country: city.country || '',
        lat: city.lat,
        lon: city.lon,
        timezone: city.timezone || 'auto'
      }));
    } catch { /* ignore */ }
  }

  /* ---------- Formatting Helpers ---------- */
  function convertTemp(tempC) {
    if (tempC == null || Number.isNaN(tempC)) return 0;
    return state.unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
  }

  function fmtTemp(tempC, withUnit = false) {
    const val = Math.round(convertTemp(tempC));
    return withUnit ? `${val}°${state.unit}` : `${val}°`;
  }

  function fmtWind(kmh) {
    if (state.unit === 'F') {
      return `${Math.round(kmh * 0.621371)} mph`;
    }
    return `${Math.round(kmh)} km/h`;
  }

  function compassLabel(deg) {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
  }

  function uvCategory(uv) {
    if (uv < 3) return 'Low — minimal sun protection needed.';
    if (uv < 6) return 'Moderate — sunglasses and SPF 30+ advised.';
    if (uv < 8) return 'High — seek shade during midday hours.';
    if (uv < 11) return 'Very High — extra sun protection required.';
    return 'Extreme — avoid prolonged direct sunlight.';
  }

  function humidityLabel(h) {
    if (h < 30) return 'Dry air — stay hydrated outdoors.';
    if (h <= 60) return 'Comfortable ambient moisture.';
    if (h <= 75) return 'Slightly humid and warm feeling.';
    return 'High moisture — air may feel heavy.';
  }

  function pressureLabel(hpa) {
    if (hpa < 1002) return 'Low pressure — unsettled, cloudy or wet weather.';
    if (hpa <= 1020) return 'Normal steady atmospheric pressure.';
    return 'High pressure — calm, generally clearer skies.';
  }

  function formatLocalClock(timezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone && timezone !== 'auto' ? timezone : undefined,
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      return formatter.format(new Date());
    } catch {
      return new Date().toLocaleString([], { weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  }

  function formatIsoTime(isoStr) {
    if (!isoStr || !isoStr.includes('T')) return '—';
    const timePart = isoStr.split('T')[1].slice(0, 5);
    const [hh, mm] = timePart.split(':').map(Number);
    const period = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 || 12;
    return `${h12}:${String(mm).padStart(2, '0')} ${period}`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  /* ---------- Status Banner ---------- */
  let statusTimer = null;
  function showBanner(msg, type = 'warn', autoHideMs = 0) {
    if (!msg) {
      el.statusBanner.hidden = true;
      return;
    }
    el.statusBanner.textContent = msg;
    el.statusBanner.classList.toggle('is-info', type === 'info');
    el.statusBanner.hidden = false;
    clearTimeout(statusTimer);
    if (autoHideMs > 0) {
      statusTimer = setTimeout(() => { el.statusBanner.hidden = true; }, autoHideMs);
    }
  }

  /* ---------- Inject Static UI Icons ---------- */
  function hydrateIcons() {
    document.getElementById('icon-search').innerHTML = ui.search;
    el.clearSearchBtn.innerHTML = ui.close;
    document.getElementById('icon-locate').innerHTML = ui.locate;
    document.getElementById('icon-refresh').innerHTML = ui.refresh;
    document.getElementById('icon-wind').innerHTML = ui.wind;
    document.getElementById('icon-humidity').innerHTML = ui.humidity;
    document.getElementById('icon-uv').innerHTML = ui.uv;
    document.getElementById('icon-pressure').innerHTML = ui.pressure;
    document.getElementById('icon-cloud').innerHTML = ui.cloud;
    document.getElementById('icon-sun').innerHTML = ui.sun;
  }

  /* ---------- Unit Toggle ---------- */
  function updateUnitUI() {
    const isC = state.unit === 'C';
    el.unitC.classList.toggle('is-active', isC);
    el.unitC.setAttribute('aria-pressed', String(isC));
    el.unitF.classList.toggle('is-active', !isC);
    el.unitF.setAttribute('aria-pressed', String(!isC));
  }

  function setUnit(unit) {
    if (state.unit === unit) return;
    state.unit = unit;
    saveUnit(unit);
    updateUnitUI();
    renderQuickCities();
    if (state.data) renderWeather();
  }

  /* ---------- Quick Cities ---------- */
  function renderQuickCities() {
    el.quickCitiesList.innerHTML = PRESET_CITIES.map((city, idx) => {
      const isActive = state.city && Math.abs(state.city.lat - city.lat) < 0.05 && Math.abs(state.city.lon - city.lon) < 0.05;
      const tempC = state.quickTemps.has(city.name) ? state.quickTemps.get(city.name) : city.demo.temp;
      return `<li>
        <button type="button" class="city-chip ${isActive ? 'is-active' : ''}" data-city-idx="${idx}" aria-pressed="${isActive}">
          <span>${escapeHtml(city.name)}</span>
          <span class="chip-temp">${fmtTemp(tempC)}</span>
        </button>
      </li>`;
    }).join('');
  }

  /* ---------- Atmosphere Theme & Canvas Renderer ---------- */
  const fx = {
    mode: 'clear-day',
    particles: [],
    rafId: null,
    width: 0,
    height: 0,
    flashAlpha: 0,
    nextFlashAt: 0
  };

  function setAtmosphere(themeKey) {
    const valid = Object.keys(THEME_META_COLOR).includes(themeKey) ? themeKey : 'clear-day';
    document.body.className = `theme-${valid}`;
    if (el.themeMeta) el.themeMeta.setAttribute('content', THEME_META_COLOR[valid]);
    fx.mode = valid;
    initParticles();
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = window.innerWidth;
    fx.height = window.innerHeight;
    el.canvas.width = Math.floor(fx.width * dpr);
    el.canvas.height = Math.floor(fx.height * dpr);
    const ctx = el.canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    const w = fx.width || window.innerWidth;
    const h = fx.height || window.innerHeight;
    fx.particles = [];
    fx.flashAlpha = 0;

    if (fx.mode === 'clear-night') {
      const count = Math.min(90, Math.floor((w * h) / 14000));
      for (let i = 0; i < count; i++) {
        fx.particles.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.78,
          r: Math.random() * 1.6 + 0.5,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.015 + 0.008
        });
      }
    } else if (fx.mode === 'rain' || fx.mode === 'storm') {
      const count = fx.mode === 'storm' ? 110 : 75;
      for (let i = 0; i < count; i++) {
        fx.particles.push({
          x: Math.random() * (w + 180) - 90,
          y: Math.random() * h,
          len: Math.random() * 18 + 12,
          vy: Math.random() * 7 + (fx.mode === 'storm' ? 11 : 7),
          vx: fx.mode === 'storm' ? -2.8 : -1.4,
          alpha: Math.random() * 0.25 + 0.14
        });
      }
      fx.nextFlashAt = performance.now() + 3500 + Math.random() * 4500;
    } else if (fx.mode === 'snow') {
      for (let i = 0; i < 65; i++) {
        fx.particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 2.8 + 1.1,
          vy: Math.random() * 1.1 + 0.45,
          drift: Math.random() * Math.PI * 2,
          alpha: Math.random() * 0.55 + 0.25
        });
      }
    } else if (fx.mode === 'partly-cloudy' || fx.mode === 'overcast' || fx.mode === 'fog') {
      const count = fx.mode === 'fog' ? 7 : 5;
      for (let i = 0; i < count; i++) {
        fx.particles.push({
          x: Math.random() * w,
          y: fx.mode === 'fog' ? h * (0.25 + Math.random() * 0.65) : h * (0.06 + Math.random() * 0.35),
          rx: 180 + Math.random() * 260,
          ry: fx.mode === 'fog' ? 60 + Math.random() * 60 : 50 + Math.random() * 45,
          vx: 0.12 + Math.random() * 0.22,
          alpha: fx.mode === 'fog' ? 0.08 + Math.random() * 0.06 : 0.06 + Math.random() * 0.05
        });
      }
    } else if (fx.mode === 'clear-day') {
      for (let i = 0; i < 18; i++) {
        fx.particles.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.65,
          r: Math.random() * 2.4 + 0.8,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.12,
          alpha: Math.random() * 0.22 + 0.06
        });
      }
    }
  }

  function tickAtmosphere(now) {
    const ctx = el.canvas.getContext('2d');
    const w = fx.width;
    const h = fx.height;
    ctx.clearRect(0, 0, w, h);

    if (fx.mode === 'clear-night') {
      for (const p of fx.particles) {
        p.phase += prefersReducedMotion ? 0 : p.speed;
        const a = 0.25 + (Math.sin(p.phase) * 0.5 + 0.5) * 0.65;
        ctx.fillStyle = `rgba(224, 231, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.mode === 'rain' || fx.mode === 'storm') {
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.2;
      for (const p of fx.particles) {
        ctx.strokeStyle = `rgba(191, 219, 254, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 1.9, p.y + p.len);
        ctx.stroke();
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y > h + 20) {
            p.y = -25;
            p.x = Math.random() * (w + 180) - 40;
          }
        }
      }
      if (fx.mode === 'storm' && !prefersReducedMotion) {
        if (now > fx.nextFlashAt) {
          fx.flashAlpha = 0.22;
          fx.nextFlashAt = now + 5200 + Math.random() * 6500;
        }
        if (fx.flashAlpha > 0.005) {
          ctx.fillStyle = `rgba(241, 245, 255, ${fx.flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          fx.flashAlpha *= 0.88;
        }
      }
    } else if (fx.mode === 'snow') {
      for (const p of fx.particles) {
        ctx.fillStyle = `rgba(240, 249, 255, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (!prefersReducedMotion) {
          p.drift += 0.015;
          p.x += Math.sin(p.drift) * 0.45;
          p.y += p.vy;
          if (p.y > h + 10) {
            p.y = -10;
            p.x = Math.random() * w;
          }
        }
      }
    } else if (fx.mode === 'partly-cloudy' || fx.mode === 'overcast' || fx.mode === 'fog') {
      for (const p of fx.particles) {
        const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.rx);
        g.addColorStop(0, `rgba(241, 245, 249, ${p.alpha})`);
        g.addColorStop(1, 'rgba(241, 245, 249, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        if (!prefersReducedMotion) {
          p.x += p.vx;
          if (p.x - p.rx > w) p.x = -p.rx;
        }
      }
    } else if (fx.mode === 'clear-day') {
      for (const p of fx.particles) {
        ctx.fillStyle = `rgba(254, 249, 195, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h * 0.7) p.vy *= -1;
        }
      }
    }

    if (!prefersReducedMotion && !document.hidden) {
      fx.rafId = requestAnimationFrame(tickAtmosphere);
    } else {
      fx.rafId = null;
    }
  }

  function startAtmosphereLoop() {
    if (fx.rafId) cancelAnimationFrame(fx.rafId);
    fx.rafId = requestAnimationFrame(tickAtmosphere);
  }

  /* ---------- Render Weather ---------- */
  function renderWeather() {
    const d = state.data;
    if (!d) return;

    const liveInfo = describeWmo(d.current.wmo, d.current.isDay);
    const isPreview = state.previewMode !== 'live';
    const activeTheme = isPreview ? state.previewMode : liveInfo.theme;
    const activeIcon = isPreview ? PREVIEW_OVERRIDES[state.previewMode].icon : liveInfo.icon;
    const activeLabel = isPreview ? PREVIEW_OVERRIDES[state.previewMode].label : liveInfo.label;
    const activeSummary = isPreview ? PREVIEW_OVERRIDES[state.previewMode].summary : liveInfo.summary;

    setAtmosphere(activeTheme);

    // Hero
    el.locationHeading.textContent = state.city.name;
    const subParts = [state.city.region, state.city.country].filter(Boolean);
    const clock = formatLocalClock(d.timezone);
    el.locationMeta.textContent = subParts.length ? `${subParts.join(', ')} · ${clock}` : clock;

    el.dataBadge.classList.remove('is-preview', 'is-demo');
    if (isPreview) {
      el.dataBadge.textContent = 'Preview';
      el.dataBadge.classList.add('is-preview');
    } else if (d.source === 'demo') {
      el.dataBadge.textContent = 'Sample data';
      el.dataBadge.classList.add('is-demo');
    } else {
      el.dataBadge.textContent = 'Live';
    }

    el.conditionPill.textContent = activeLabel;
    el.heroIcon.innerHTML = weatherIcon(activeIcon, !prefersReducedMotion);
    el.currentTemp.textContent = fmtTemp(d.current.tempC);
    el.feelsLike.textContent = `Feels like ${fmtTemp(d.current.feelsLikeC, true)}`;

    const today = d.daily[0];
    if (today) {
      el.highLow.textContent = `H: ${fmtTemp(today.maxC)}  L: ${fmtTemp(today.minC)}`;
    }
    el.conditionSummary.textContent = activeSummary;

    el.stripHumidity.textContent = `${Math.round(d.current.humidity)}%`;
    el.stripWind.textContent = fmtWind(d.current.windKmh);
    el.stripRain.textContent = `${Math.round(today ? today.rainProb : (d.hourly[0]?.rainProb ?? 0))}%`;
    el.stripUv.textContent = (d.todayUvMax ?? 0).toFixed(1);

    // Hourly Chart & Strip
    renderHourlyChart(d.hourly);
    renderHourlyStrip(d.hourly);

    // 7-Day Forecast
    renderDaily(d.daily);

    // Metric Cards
    el.metricWindSpeed.textContent = fmtWind(d.current.windKmh);
    const dirDeg = d.current.windDir ?? 0;
    el.metricWindDir.textContent = `From ${compassLabel(dirDeg)} (${Math.round(dirDeg)}°)`;
    el.compassNeedle.style.transform = `rotate(${dirDeg}deg)`;

    const hum = Math.round(d.current.humidity);
    el.metricHumidity.textContent = `${hum}%`;
    el.humidityMeter.style.width = `${Math.max(4, Math.min(100, hum))}%`;
    el.metricHumidityDesc.textContent = humidityLabel(hum);

    const uv = Number((d.todayUvMax ?? 0).toFixed(1));
    el.metricUv.textContent = uv.toFixed(1);
    el.uvDot.style.left = `${Math.max(3, Math.min(97, (uv / 12) * 100))}%`;
    el.metricUvDesc.textContent = uvCategory(uv);

    const press = Math.round(d.current.pressure);
    el.metricPressure.textContent = `${press} hPa`;
    el.metricPressureDesc.textContent = pressureLabel(press);

    const cloud = Math.round(d.current.cloudCover ?? 0);
    el.metricCloud.textContent = `${cloud}% cloud`;
    el.cloudMeter.style.width = `${Math.max(4, Math.min(100, cloud))}%`;
    const precip = Number(d.current.precipMm ?? 0).toFixed(1);
    el.metricPrecipDesc.textContent = Number(precip) > 0
      ? `Current precipitation: ${precip} mm`
      : 'No active precipitation right now.';

    // Daylight Arc
    el.metricSunrise.textContent = formatIsoTime(d.todaySunrise);
    el.metricSunset.textContent = formatIsoTime(d.todaySunset);
    updateSolarArc(d.todaySunrise, d.todaySunset, d.timezone);

    // Updated timestamp
    const updatedTime = new Date(d.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    el.lastUpdated.textContent = `Updated ${updatedTime}`;

    document.title = `${fmtTemp(d.current.tempC, true)} ${state.city.name} · Skylight`;
  }

  function updateSolarArc(sunriseIso, sunsetIso, timezone) {
    // Compute approximate daylight progress in location's local clock
    let progress = 0.5;
    try {
      const parseHM = str => {
        if (!str || !str.includes('T')) return null;
        const [h, m] = str.split('T')[1].slice(0, 5).split(':').map(Number);
        return h * 60 + m;
      };
      const rise = parseHM(sunriseIso);
      const set = parseHM(sunsetIso);
      const localParts = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone && timezone !== 'auto' ? timezone : undefined,
        hour: '2-digit', minute: '2-digit', hour12: false
      }).format(new Date()).split(':').map(Number);
      const nowMin = localParts[0] * 60 + localParts[1];
      if (rise != null && set != null && set > rise) {
        progress = Math.max(0, Math.min(1, (nowMin - rise) / (set - rise)));
      }
    } catch { progress = 0.5; }

    // Semi-ellipse arc from (24,68) to (196,68), rx=86, ry=60
    const pathLen = 235;
    el.solarProgress.style.strokeDasharray = String(pathLen);
    el.solarProgress.style.strokeDashoffset = String(pathLen * (1 - progress));

    const angle = Math.PI * (1 - progress);
    const cx = 110 + 86 * Math.cos(angle);
    const cy = 68 - 60 * Math.sin(angle);
    el.solarSunDot.setAttribute('cx', cx.toFixed(1));
    el.solarSunDot.setAttribute('cy', cy.toFixed(1));
  }

  function renderHourlyChart(hourly) {
    const svg = el.hourlyChart;
    if (!hourly || !hourly.length) {
      svg.innerHTML = '';
      return;
    }

    const W = 760;
    const H = 150;
    const padX = 24;
    const padTop = 28;
    const padBottom = 26;
    const chartW = W - padX * 2;
    const chartH = H - padTop - padBottom;

    const temps = hourly.map(h => convertTemp(h.tempC));
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const span = Math.max(4, maxT - minT);

    const pts = hourly.map((h, i) => {
      const x = padX + (i / (hourly.length - 1)) * chartW;
      const y = padTop + chartH - ((convertTemp(h.tempC) - minT) / span) * (chartH - 12) - 6;
      return { x, y, h, val: Math.round(convertTemp(h.tempC)) };
    });

    // Build smooth cubic path
    let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const mx = (p0.x + p1.x) / 2;
      lineD += ` C ${mx.toFixed(1)} ${p0.y.toFixed(1)}, ${mx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${H - padBottom} L ${pts[0].x.toFixed(1)} ${H - padBottom} Z`;

    const rainBars = pts.map(p => {
      const pct = Math.max(0, Math.min(100, p.h.rainProb || 0));
      const bh = (pct / 100) * 34;
      if (bh < 2) return '';
      return `<rect x="${(p.x - 4).toFixed(1)}" y="${(H - padBottom - bh).toFixed(1)}" width="8" height="${bh.toFixed(1)}" rx="3" fill="rgba(125, 211, 252, 0.38)" />`;
    }).join('');

    const labels = pts
      .filter((_, i) => i % 4 === 0 || i === pts.length - 1)
      .map(p => {
        return `<text x="${p.x.toFixed(1)}" y="${p.y - 11}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${p.val}°</text>
                <text x="${p.x.toFixed(1)}" y="${H - 7}" text-anchor="middle" fill="rgba(224,238,255,0.78)" font-size="11" font-family="Inter, sans-serif">${p.h.time}</text>`;
      }).join('');

    const hitTargets = pts.map((p, i) => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${i === 0 ? '#ffffff' : 'rgba(255,255,255,0.85)'}" stroke="rgba(10,20,40,0.6)" stroke-width="1.5" />
      <circle class="chart-hit" data-idx="${i}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="15" fill="transparent" style="cursor:pointer" tabindex="0" role="button" aria-label="${p.h.time}: ${fmtTemp(p.h.tempC, true)}, ${p.h.rainProb}% rain chance" />
    `).join('');

    svg.innerHTML = `
      <defs>
        <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde047" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#fde047" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${rainBars}
      <line x1="${padX}" y1="${H - padBottom}" x2="${W - padX}" y2="${H - padBottom}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
      <path d="${areaD}" fill="url(#tempAreaGrad)" />
      <path d="${lineD}" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" />
      ${labels}
      ${hitTargets}
    `;

    // Wire hover & focus tooltip
    const showTip = node => {
      const idx = Number(node.dataset.idx);
      const p = pts[idx];
      if (!p) return;
      const leftPct = (p.x / W) * 100;
      const topPct = (p.y / H) * 100;
      el.chartTooltip.textContent = `${p.h.time} · ${fmtTemp(p.h.tempC, true)} · ${p.h.rainProb}% rain`;
      el.chartTooltip.style.left = `${Math.max(12, Math.min(88, leftPct))}%`;
      el.chartTooltip.style.top = `${Math.max(16, topPct)}%`;
      el.chartTooltip.hidden = false;
    };
    svg.querySelectorAll('.chart-hit').forEach(node => {
      node.addEventListener('mouseenter', () => showTip(node));
      node.addEventListener('focus', () => showTip(node));
      node.addEventListener('blur', () => { el.chartTooltip.hidden = true; });
    });
  }

  function renderHourlyStrip(hourly) {
    el.hourlyStrip.innerHTML = hourly.map((h, i) => {
      const info = describeWmo(h.wmo, h.isDay);
      return `<div class="hour-item ${i === 0 ? 'is-now' : ''}" role="listitem">
        <span class="hour-time">${i === 0 ? 'Now' : h.time}</span>
        <span class="hour-icon" aria-hidden="true">${weatherIcon(info.icon, false)}</span>
        <span class="hour-temp">${fmtTemp(h.tempC)}</span>
        <span class="hour-rain">${h.rainProb >= 15 ? `${h.rainProb}%` : ''}</span>
      </div>`;
    }).join('');
  }

  function renderDaily(daily) {
    if (!daily || !daily.length) {
      el.dailyList.innerHTML = '';
      return;
    }
    const weekMin = Math.min(...daily.map(d => d.minC));
    const weekMax = Math.max(...daily.map(d => d.maxC));
    const span = Math.max(1, weekMax - weekMin);

    el.dailyList.innerHTML = daily.map(day => {
      const info = describeWmo(day.wmo, 1);
      const startPct = ((day.minC - weekMin) / span) * 100;
      const widthPct = Math.max(8, ((day.maxC - day.minC) / span) * 100);
      return `<li class="daily-row">
        <span class="daily-day">${escapeHtml(day.label)}</span>
        <span class="daily-icon" title="${escapeHtml(info.label)}">${weatherIcon(info.icon, false)}</span>
        <span class="daily-rain">${day.rainProb >= 15 ? `${day.rainProb}%` : ''}</span>
        <div class="daily-range">
          <span class="range-low">${fmtTemp(day.minC)}</span>
          <div class="range-track" aria-hidden="true">
            <div class="range-fill" style="left:${startPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></div>
          </div>
          <span class="range-high">${fmtTemp(day.maxC)}</span>
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- Load Weather for Selected City ---------- */
  async function loadCityWeather(city, { silent = false } = {}) {
    state.city = city;
    saveCity(city);
    renderQuickCities();

    if (!silent) {
      el.refreshBtn.classList.add('is-spinning');
    }

    try {
      const liveData = await fetchWeather(city);
      state.data = liveData;
      state.quickTemps.set(city.name, liveData.current.tempC);
      showBanner('');
      renderQuickCities();
      renderWeather();
    } catch (err) {
      // Fall back gracefully to curated sample forecast
      const matchPreset = PRESET_CITIES.find(c => c.name.toLowerCase() === city.name.toLowerCase()) || PRESET_CITIES[0];
      const fallbackCity = { ...city, demo: matchPreset.demo };
      state.data = buildDemoWeather(fallbackCity);
      showBanner(`Live weather service is currently unreachable — showing sample conditions for ${city.name}.`, 'info');
      renderWeather();
    } finally {
      el.refreshBtn.classList.remove('is-spinning');
    }
  }

  /* ---------- Search Combobox ---------- */
  let searchTimer = null;

  function closeSearchResults() {
    el.searchResults.hidden = true;
    el.searchInput.setAttribute('aria-expanded', 'false');
    el.searchInput.removeAttribute('aria-activedescendant');
    state.activeResultIdx = -1;
  }

  function renderSearchResults(results) {
    state.searchResults = results;
    state.activeResultIdx = -1;
    if (!results.length) {
      el.searchResults.innerHTML = `<li class="search-result-empty">No matching cities found.</li>`;
    } else {
      el.searchResults.innerHTML = results.map((city, i) => {
        const meta = [city.region, city.country].filter(Boolean).join(', ');
        return `<li id="sr-opt-${i}" class="search-result-item" role="option" aria-selected="false" data-idx="${i}">
          <span class="search-result-primary">${escapeHtml(city.name)}</span>
          <span class="search-result-meta">${escapeHtml(meta)}</span>
        </li>`;
      }).join('');
    }
    el.searchResults.hidden = false;
    el.searchInput.setAttribute('aria-expanded', 'true');
  }

  function selectSearchResult(idx) {
    const city = state.searchResults[idx];
    if (!city) return;
    el.searchInput.value = '';
    el.clearSearchBtn.hidden = true;
    closeSearchResults();
    state.previewMode = 'live';
    syncPreviewChips();
    loadCityWeather(city);
  }

  function updateActiveSearchOption() {
    const items = el.searchResults.querySelectorAll('.search-result-item');
    items.forEach((item, i) => {
      const active = i === state.activeResultIdx;
      item.classList.toggle('is-focused', active);
      item.setAttribute('aria-selected', String(active));
      if (active) {
        el.searchInput.setAttribute('aria-activedescendant', item.id);
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  /* ---------- Geolocation ---------- */
  function handleLocate() {
    if (!navigator.geolocation) {
      showBanner('Geolocation is not supported in this browser. Search for your city instead.');
      return;
    }
    el.locateBtn.disabled = true;
    showBanner('Requesting your current location…', 'info', 4000);
    navigator.geolocation.getCurrentPosition(
      async pos => {
        try {
          const city = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          state.previewMode = 'live';
          syncPreviewChips();
          await loadCityWeather(city);
        } finally {
          el.locateBtn.disabled = false;
        }
      },
      err => {
        el.locateBtn.disabled = false;
        const msg = err.code === 1
          ? 'Location permission denied. You can search for any city above.'
          : 'Could not determine your location. Please search for a city manually.';
        showBanner(msg);
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  }

  /* ---------- Preview Atmosphere Chips ---------- */
  function syncPreviewChips() {
    el.previewChips.querySelectorAll('.preview-chip').forEach(btn => {
      const active = btn.dataset.preview === state.previewMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  /* ---------- Bind Events ---------- */
  function bindEvents() {
    el.unitC.addEventListener('click', () => setUnit('C'));
    el.unitF.addEventListener('click', () => setUnit('F'));
    el.locateBtn.addEventListener('click', handleLocate);
    el.refreshBtn.addEventListener('click', () => loadCityWeather(state.city));

    el.quickCitiesList.addEventListener('click', e => {
      const btn = e.target.closest('.city-chip');
      if (!btn) return;
      const city = PRESET_CITIES[Number(btn.dataset.cityIdx)];
      if (!city) return;
      state.previewMode = 'live';
      syncPreviewChips();
      loadCityWeather(city);
    });

    el.previewChips.addEventListener('click', e => {
      const btn = e.target.closest('.preview-chip');
      if (!btn) return;
      state.previewMode = btn.dataset.preview;
      syncPreviewChips();
      renderWeather();
    });

    el.searchInput.addEventListener('input', () => {
      const val = el.searchInput.value;
      el.clearSearchBtn.hidden = !val.length;
      clearTimeout(searchTimer);
      if (val.trim().length < 2) {
        closeSearchResults();
        return;
      }
      searchTimer = setTimeout(async () => {
        const results = await searchCities(val);
        renderSearchResults(results);
      }, 240);
    });

    el.searchInput.addEventListener('keydown', e => {
      if (el.searchResults.hidden || !state.searchResults.length) {
        if (e.key === 'Escape') closeSearchResults();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.activeResultIdx = (state.activeResultIdx + 1) % state.searchResults.length;
        updateActiveSearchOption();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.activeResultIdx = state.activeResultIdx <= 0 ? state.searchResults.length - 1 : state.activeResultIdx - 1;
        updateActiveSearchOption();
      } else if (e.key === 'Enter' && state.activeResultIdx >= 0) {
        e.preventDefault();
        selectSearchResult(state.activeResultIdx);
      } else if (e.key === 'Escape') {
        closeSearchResults();
      }
    });

    el.searchResults.addEventListener('click', e => {
      const item = e.target.closest('.search-result-item');
      if (!item) return;
      selectSearchResult(Number(item.dataset.idx));
    });

    el.clearSearchBtn.addEventListener('click', () => {
      el.searchInput.value = '';
      el.clearSearchBtn.hidden = true;
      closeSearchResults();
      el.searchInput.focus();
    });

    el.hourlyChart.addEventListener('mouseleave', () => { el.chartTooltip.hidden = true; });

    document.addEventListener('click', e => {
      if (!e.target.closest('.search-wrapper')) {
        closeSearchResults();
      }
    });

    window.addEventListener('resize', () => {
      resizeCanvas();
      initParticles();
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !prefersReducedMotion) {
        startAtmosphereLoop();
      }
    });
  }

  /* ---------- Bootstrap ---------- */
  function init() {
    hydrateIcons();
    updateUnitUI();
    resizeCanvas();
    bindEvents();
    renderQuickCities();

    // Render immediate baseline while live API resolves (fast LCP!)
    const initialPreset = PRESET_CITIES.find(c => c.name === state.city.name) || PRESET_CITIES[0];
    state.data = buildDemoWeather({ ...state.city, demo: initialPreset.demo });
    renderWeather();
    startAtmosphereLoop();

    // Fetch live conditions right away
    loadCityWeather(state.city, { silent: true });
  }

  init();
})();
