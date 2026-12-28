# Skylight — Weather Conditions

A lightweight, zero-dependency weather web app that adapts its entire atmosphere, color palette, and Canvas 2D effects to match the sky outside.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Open-Meteo](https://img.shields.io/badge/Data-Open--Meteo-38bdf8?style=flat-square)

## Live Demo

- **Web App:** `https://ayushi0620.github.io/skylight-weather/` *(enable GitHub Pages from `main` / root)*

## Features

- **Adaptive Atmospheric Themes:** 8 calibrated themes (`clear-day`, `clear-night`, `partly-cloudy`, `overcast`, `rain`, `storm`, `snow`, `fog`) with WCAG-friendly contrast and animated Canvas 2D weather effects.
- **Live Weather & Geocoding:** Real-time data powered by the free [Open-Meteo](https://open-meteo.com/) API (no API key required), with graceful offline sample fallback data.
- **City Search & Geolocation:** Debounced autocomplete combobox with full keyboard navigation (`ArrowUp` / `ArrowDown` / `Enter` / `Escape`), quick-pick city chips, and browser geolocation.
- **24-Hour Temperature Curve:** Smooth SVG area chart with precipitation probability bars and hover/keyboard-focus tooltips.
- **7-Day Forecast & Atmospheric Metrics:** Weekly temperature range bars, rotating wind compass, humidity meter, UV index risk scale, pressure status, cloud cover, and a live sunrise-to-sunset solar arc.
- **Atmosphere Preview Bar:** Switch between `Live`, `Sunny`, `Clear Night`, `Cloudy`, `Rain`, `Storm`, `Snow`, and `Fog` directly from the footer.
- **Accessibility & Performance:** Semantic landmarks, ARIA live updates, `44px+` touch targets, `localStorage` persistence (`°C`/`°F` and last city), and `prefers-reduced-motion` support.

## Run Locally

No build step or npm dependencies required.

```bash
node server.js
```

Then open `http://localhost:4173` in your browser.

Or simply open `index.html` directly in any modern browser.

## Project Structure

```text
├── index.html       # Semantic markup, ARIA combobox, dashboard layout
├── styles.css       # 8 atmospheric themes, responsive grid, SVG animations
├── icons.js         # Handcrafted animated SVG weather & UI icons
├── weather-data.js  # Open-Meteo API integration, WMO mapping, sample fallback
├── app.js           # Controller, Canvas 2D weather FX, SVG charts, state
└── server.js        # Optional zero-dependency Node.js static server
```

## Credits

Weather and geocoding data provided by [Open-Meteo](https://open-meteo.com/).
