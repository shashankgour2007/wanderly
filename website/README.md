# WANDERLY · SceneScout India

A responsive full-stack React + Vite.js & Express travel discovery platform inspired by **Wanderly** editorial design and **Google Lens** visual search.

Upload or drop any movie screenshot and discover visually similar destinations across India — complete with live route details from your city, itemized INR/USD trip cost estimates, live weather forecasts, Wikipedia heritage context, and nearby restaurants & attractions.

## Free APIs Integrated (Works Out-of-the-Box with Zero Paid Keys)
- **Nominatim OpenStreetMap API**: Live geocoding for any starting city in India.
- **OSRM Routing API**: Real road driving distance (km) and duration between your city and matched destinations.
- **Overpass OpenStreetMap POI Engine**: Nearby restaurants, cafes, viewpoints, forts, beaches, and waterfalls.
- **Open-Meteo API**: Live current temperature, wind speed, and 5-day forecast.
- **Wikipedia REST API**: Live landmark summaries and high-resolution imagery.
- **ExchangeRate-API**: Live INR ↔ USD currency conversion.

### Optional AI Vision Enhancement
Copy `.env.example` to `.env` and optionally add a free-tier `GEMINI_API_KEY` (Google AI Studio) or `HF_API_KEY` (Hugging Face) to augment the built-in client+server Canvas RGB color-histogram & scene signature matcher with cloud Vision AI.

## Quick Start

```bash
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend (Express API): `http://localhost:5000`
