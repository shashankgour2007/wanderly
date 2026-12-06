# Feature Verification & Known Scope / Gaps Report

This document lists the verified working features in the current **WANDERLY · SceneScout India** prototype and honestly notes architectural scope boundaries or optional enhancements that were not fabricated in the demo.

## 1. Fully Working & Demonstrated Features
- **Editorial Travel Homepage & Navigation (`src/App.jsx`, `src/components/Header.jsx`, `src/components/TrendingBento.jsx`)**:
  - Sticky responsive header with `Explore`, `Scene Lens`, `Trips`, `Wishlist`, and `Guides` tabs, live starting city selector, and `₹ INR` / `$ USD` currency toggle.
  - Trending Destinations Bento Grid + **Hidden India** spotlight card with working bookmark persistence.
- **Google Lens Visual Scene Scanner (`src/components/HeroLensSection.jsx`, `src/utils/imageTelemetry.js`, `server/services/visualAnalyzer.js`)**:
  - Supports local screenshot drag-and-drop / upload (Canvas RGB/HSL color-histogram + palette extraction) as well as 6 instant movie scene presets.
  - Ranks and displays Top 4 lookalike Indian destinations with match percentages and visual matching reasons.
- **Live Route, Weather, Nearby POIs & Cost Estimator (`src/components/LensMatchWorkspace.jsx`, `server/services/freeTravelApis.js`, `server/services/costEstimator.js`)**:
  - Live Nominatim OpenStreetMap origin geocoding, OSRM driving route distance/time, Flight & Rail estimates, Open-Meteo current weather + 5-day forecast, Wikipedia REST landmark summary, ExchangeRate-API live INR/USD FX, and Overpass OpenStreetMap nearby restaurants & attractions (with curated fallback highlights when Overpass throttles).
  - Interactive cost calculator for travelers (1–8), days (2–10), travel tier (`budget`, `mid`, `luxury`), and transport mode (`flight`, `train`, `road`).
- **Backend Persistence (`server/services/store.js`, `server/data/store.json`)**:
  - Working `/api/wishlist/toggle`, `/api/trips` (create/list/delete), and scan history persistence.

## 2. Incomplete / Optional / Scope Limitations (Not Fabricated)
- **Optional Cloud AI Vision Keys (`GEMINI_API_KEY`, `HF_API_KEY`)**:
  - The backend `visualAnalyzer.js` includes native integrations for Gemini 2.0 Flash Vision and Hugging Face ViT classification, which activate automatically when `.env` keys are provided. Since no paid/personal API keys are pre-bundled in `.env`, the prototype runs on its built-in zero-key **Canvas Color-Histogram & Scene Signature Engine** during the demo.
- **Database Engine**:
  - Persistence uses a local file-backed JSON store (`server/data/store.json`) rather than an external SQL/NoSQL server (e.g., PostgreSQL or MongoDB).
- **Live Hotel/Flight Booking & User Auth**:
  - The prototype focuses on visual discovery, route/cost estimation, and itinerary planning; live payment checkout, ticket booking APIs, and multi-user authentication (the `AK` profile badge is a static demo avatar) are not implemented.
- **Overpass External API Rate Limiting**:
  - When the public Overpass OSM API is busy or times out (>5.5s), `freeTravelApis.js` gracefully falls back to curated local restaurants and viewpoints so the UI remains responsive.
