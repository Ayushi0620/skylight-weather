/* ============================================================
   Skylight — Weather API, WMO Mapping & Fallback Dataset
   Uses Open-Meteo (free, no API key required)
   ============================================================ */

window.SkylightData = (function () {
  const WMO_CODES = {
    0:  { label: 'Clear Sky',           icon: 'clear',         theme: 'clear-day',     summary: 'Bright, unobstructed skies with calm visibility.' },
    1:  { label: 'Mainly Clear',        icon: 'partly-cloudy', theme: 'clear-day',     summary: 'Mostly clear skies with a few drifting high clouds.' },
    2:  { label: 'Partly Cloudy',       icon: 'partly-cloudy', theme: 'partly-cloudy', summary: 'Scattered clouds moving across pleasant open sky.' },
    3:  { label: 'Overcast',            icon: 'cloudy',        theme: 'overcast',      summary: 'A soft, steady blanket of cloud cover overhead.' },
    45: { label: 'Foggy',               icon: 'fog',           theme: 'fog',           summary: 'Low fog reducing visibility. Take care on the roads.' },
    48: { label: 'Rime Fog',            icon: 'fog',           theme: 'fog',           summary: 'Chilly fog depositing light frost on surfaces.' },
    51: { label: 'Light Drizzle',       icon: 'rain',          theme: 'rain',          summary: 'Fine, gentle drizzle drifting through cool air.' },
    53: { label: 'Drizzle',             icon: 'rain',          theme: 'rain',          summary: 'Steady drizzle — a light jacket will come in handy.' },
    55: { label: 'Dense Drizzle',       icon: 'rain',          theme: 'rain',          summary: 'Persistent drizzle with damp, overcast skies.' },
    56: { label: 'Freezing Drizzle',    icon: 'rain',          theme: 'snow',          summary: 'Cold drizzle that may form slick patches outdoors.' },
    57: { label: 'Heavy Freezing Drizzle', icon: 'rain',       theme: 'snow',          summary: 'Icy drizzle — watch for slippery walkways.' },
    61: { label: 'Light Rain',          icon: 'rain',          theme: 'rain',          summary: 'Passing light rain showers across the area.' },
    63: { label: 'Rain',                icon: 'rain',          theme: 'rain',          summary: 'Steady rainfall expected — grab an umbrella.' },
    65: { label: 'Heavy Rain',          icon: 'rain',          theme: 'rain',          summary: 'Heavy downpours with gusty, wet conditions.' },
    66: { label: 'Freezing Rain',       icon: 'rain',          theme: 'snow',          summary: 'Chilly rain freezing on contact with cold ground.' },
    67: { label: 'Heavy Freezing Rain', icon: 'rain',          theme: 'snow',          summary: 'Significant icy rain — limit unnecessary travel.' },
    71: { label: 'Light Snow',          icon: 'snow',          theme: 'snow',          summary: 'Gentle snow flurries dusting rooftops and trees.' },
    73: { label: 'Snow',                icon: 'snow',          theme: 'snow',          summary: 'Steady snowfall blanketing the streets in white.' },
    75: { label: 'Heavy Snow',          icon: 'snow',          theme: 'snow',          summary: 'Thick snowfall with reduced visibility outdoors.' },
    77: { label: 'Snow Grains',         icon: 'snow',          theme: 'snow',          summary: 'Crisp wintry air with fine falling snow grains.' },
    80: { label: 'Rain Showers',        icon: 'rain',          theme: 'rain',          summary: 'Brief, scattered rain showers with breaks between.' },
    81: { label: 'Moderate Showers',    icon: 'rain',          theme: 'rain',          summary: 'Active rain showers moving steadily through.' },
    82: { label: 'Heavy Showers',       icon: 'storm',         theme: 'storm',         summary: 'Intense bursts of rain and darkened skies.' },
    85: { label: 'Snow Showers',        icon: 'snow',          theme: 'snow',          summary: 'Intermittent bursts of crisp falling snow.' },
    86: { label: 'Heavy Snow Showers',  icon: 'snow',          theme: 'snow',          summary: 'Blustery snow squalls passing quickly.' },
    95: { label: 'Thunderstorm',        icon: 'storm',         theme: 'storm',         summary: 'Active thunderstorm with lightning and gusty rain.' },
    96: { label: 'Thunderstorm & Hail', icon: 'storm',         theme: 'storm',         summary: 'Severe storm activity with possible small hail.' },
    99: { label: 'Severe Thunderstorm', icon: 'storm',         theme: 'storm',         summary: 'Strong storm cell — stay indoors away from windows.' }
  };

  function describeWmo(code, isDay = 1) {
    const info = WMO_CODES[code] || WMO_CODES[2];
    let icon = info.icon;
    let theme = info.theme;

    if (icon === 'clear') {
      icon = isDay ? 'clear-day' : 'clear-night';
      theme = isDay ? 'clear-day' : 'clear-night';
    } else if (icon === 'partly-cloudy') {
      icon = isDay ? 'partly-cloudy-day' : 'partly-cloudy-night';
      if (!isDay && code === 1) theme = 'clear-night';
    }

    return {
      code,
      label: info.label,
      summary: info.summary,
      icon,
      theme
    };
  }

  const PRESET_CITIES = [
    { name: 'Bengaluru', region: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946, timezone: 'Asia/Kolkata',
      demo: { temp: 26, feels: 26, wmo: 2, isDay: 1, humidity: 54, wind: 14, windDir: 115, pressure: 1014, cloud: 38, precip: 0, uv: 7.4, rainProb: 15, sunrise: '06:39', sunset: '18:01' } },
    { name: 'Tokyo', region: 'Kanto', country: 'Japan', lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo',
      demo: { temp: 11, feels: 9, wmo: 0, isDay: 0, humidity: 46, wind: 12, windDir: 330, pressure: 1022, cloud: 8, precip: 0, uv: 3.1, rainProb: 5, sunrise: '06:49', sunset: '16:36' } },
    { name: 'London', region: 'England', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, timezone: 'Europe/London',
      demo: { temp: 8, feels: 5, wmo: 61, isDay: 1, humidity: 86, wind: 21, windDir: 245, pressure: 1003, cloud: 92, precip: 1.4, uv: 1.2, rainProb: 75, sunrise: '08:06', sunset: '15:58' } },
    { name: 'New York', region: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060, timezone: 'America/New_York',
      demo: { temp: 3, feels: -1, wmo: 0, isDay: 1, humidity: 48, wind: 18, windDir: 295, pressure: 1024, cloud: 14, precip: 0, uv: 2.3, rainProb: 10, sunrise: '07:19', sunset: '16:36' } },
    { name: 'Reykjavik', region: 'Capital Region', country: 'Iceland', lat: 64.1466, lon: -21.9426, timezone: 'Atlantic/Reykjavik',
      demo: { temp: -2, feels: -8, wmo: 73, isDay: 0, humidity: 81, wind: 28, windDir: 40, pressure: 992, cloud: 95, precip: 2.2, uv: 0.2, rainProb: 80, sunrise: '11:21', sunset: '15:35' } },
    { name: 'San Francisco', region: 'California', country: 'United States', lat: 37.7749, lon: -122.4194, timezone: 'America/Los_Angeles',
      demo: { temp: 14, feels: 13, wmo: 45, isDay: 1, humidity: 89, wind: 16, windDir: 270, pressure: 1018, cloud: 88, precip: 0, uv: 2.8, rainProb: 20, sunrise: '07:24', sunset: '16:58' } }
  ];

  // Build a realistic synthetic forecast for offline / preview fallback
  function buildDemoWeather(city) {
    const d = city.demo;
    const now = new Date();
    const hourly = [];
    const baseHour = now.getHours();

    for (let i = 0; i < 24; i++) {
      const h = (baseHour + i) % 24;
      const wave = Math.sin(((h - 8) / 24) * Math.PI * 2);
      const t = Math.round((d.temp + wave * 4.2) * 10) / 10;
      const isDayHour = h >= 7 && h < 18 ? 1 : 0;
      const rainChance = Math.max(0, Math.min(100, Math.round(d.rainProb + Math.sin(i * 0.55) * 18)));
      hourly.push({
        time: `${String(h).padStart(2, '0')}:00`,
        iso: new Date(now.getTime() + i * 3600000).toISOString(),
        tempC: t,
        wmo: i % 6 === 3 && d.rainProb > 40 ? 63 : d.wmo,
        rainProb: rainChance,
        isDay: isDayHour
      });
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const daily = [];
    const wmoCycle = [d.wmo, d.wmo, 2, 0, 3, d.rainProb > 35 ? 61 : 1, 2];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(now.getTime() + i * 86400000);
      const drift = Math.round(Math.sin(i * 0.9) * 2.5);
      daily.push({
        label: i === 0 ? 'Today' : dayNames[dt.getDay()],
        date: dt.toISOString().slice(0, 10),
        wmo: wmoCycle[i],
        minC: Math.round(d.temp - 4 + drift),
        maxC: Math.round(d.temp + 4 + drift),
        rainProb: Math.max(0, Math.min(95, Math.round(d.rainProb + Math.cos(i) * 20))),
        uvMax: Math.max(0.5, Math.round((d.uv + Math.sin(i) * 1.1) * 10) / 10),
        sunrise: `${dt.toISOString().slice(0, 10)}T${d.sunrise}`,
        sunset: `${dt.toISOString().slice(0, 10)}T${d.sunset}`
      });
    }

    const todayStr = now.toISOString().slice(0, 10);
    return {
      source: 'demo',
      timezone: city.timezone || 'UTC',
      fetchedAt: now.toISOString(),
      current: {
        tempC: d.temp,
        feelsLikeC: d.feels,
        wmo: d.wmo,
        isDay: d.isDay,
        humidity: d.humidity,
        windKmh: d.wind,
        windDir: d.windDir,
        pressure: d.pressure,
        cloudCover: d.cloud,
        precipMm: d.precip
      },
      hourly,
      daily,
      todaySunrise: `${todayStr}T${d.sunrise}`,
      todaySunset: `${todayStr}T${d.sunset}`,
      todayUvMax: d.uv
    };
  }

  async function fetchJsonWithTimeout(url, timeoutMs = 6500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function searchCities(query) {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
      const data = await fetchJsonWithTimeout(url, 5500);
      if (!data.results || !data.results.length) return [];
      return data.results.map(r => ({
        name: r.name,
        region: r.admin1 || '',
        country: r.country || '',
        lat: r.latitude,
        lon: r.longitude,
        timezone: r.timezone || 'auto'
      }));
    } catch {
      // Offline fallback: filter preset cities
      const q = trimmed.toLowerCase();
      return PRESET_CITIES.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
      );
    }
  }

  async function reverseGeocode(lat, lon) {
    try {
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
      const data = await fetchJsonWithTimeout(url, 5000);
      const city = data.city || data.locality || data.principalSubdivision || 'Your Location';
      return {
        name: city,
        region: data.principalSubdivision || '',
        country: data.countryName || '',
        lat,
        lon,
        timezone: 'auto'
      };
    } catch {
      return {
        name: 'Current Location',
        region: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
        country: '',
        lat,
        lon,
        timezone: 'auto'
      };
    }
  }

  async function fetchWeather(city) {
    const params = new URLSearchParams({
      latitude: String(city.lat),
      longitude: String(city.lon),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m',
      hourly: 'temperature_2m,weather_code,precipitation_probability,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
      timezone: city.timezone && city.timezone !== 'auto' ? city.timezone : 'auto',
      forecast_days: '7'
    });

    const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
    const data = await fetchJsonWithTimeout(url, 7000);

    // Find current hour index inside hourly.time matching current.time prefix
    const curHourPrefix = data.current.time.slice(0, 13);
    let startIdx = data.hourly.time.findIndex(t => t.slice(0, 13) === curHourPrefix);
    if (startIdx < 0) startIdx = 0;

    const hourly = [];
    for (let i = startIdx; i < Math.min(startIdx + 24, data.hourly.time.length); i++) {
      const iso = data.hourly.time[i];
      hourly.push({
        time: iso.slice(11, 16),
        iso,
        tempC: data.hourly.temperature_2m[i],
        wmo: data.hourly.weather_code[i],
        rainProb: data.hourly.precipitation_probability[i] ?? 0,
        isDay: data.hourly.is_day[i] ?? 1
      });
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const daily = data.daily.time.map((dateStr, idx) => {
      const dt = new Date(`${dateStr}T12:00:00`);
      return {
        label: idx === 0 ? 'Today' : dayNames[dt.getDay()],
        date: dateStr,
        wmo: data.daily.weather_code[idx],
        minC: data.daily.temperature_2m_min[idx],
        maxC: data.daily.temperature_2m_max[idx],
        rainProb: data.daily.precipitation_probability_max[idx] ?? 0,
        uvMax: data.daily.uv_index_max[idx] ?? 0,
        sunrise: data.daily.sunrise[idx],
        sunset: data.daily.sunset[idx]
      };
    });

    return {
      source: 'live',
      timezone: data.timezone || city.timezone || 'UTC',
      fetchedAt: new Date().toISOString(),
      current: {
        tempC: data.current.temperature_2m,
        feelsLikeC: data.current.apparent_temperature,
        wmo: data.current.weather_code,
        isDay: data.current.is_day,
        humidity: data.current.relative_humidity_2m,
        windKmh: data.current.wind_speed_10m,
        windDir: data.current.wind_direction_10m,
        pressure: data.current.surface_pressure,
        cloudCover: data.current.cloud_cover,
        precipMm: data.current.precipitation
      },
      hourly,
      daily,
      todaySunrise: data.daily.sunrise[0],
      todaySunset: data.daily.sunset[0],
      todayUvMax: data.daily.uv_index_max[0] ?? 0
    };
  }

  return {
    PRESET_CITIES,
    describeWmo,
    buildDemoWeather,
    searchCities,
    reverseGeocode,
    fetchWeather
  };
})();
