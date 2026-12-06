import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  INDIAN_DESTINATIONS,
  SAMPLE_MOVIE_SCENES,
  INDIAN_ORIGIN_CITIES,
} from './data/indianScenes.js';
import {
  geocodeOriginCity,
  getRouteDetails,
  getLiveWeather,
  getWikipediaEnrichment,
  getNearbyPlacesFromOverpass,
  getInrToUsdRate,
} from './services/freeTravelApis.js';
import { estimateTripCost } from './services/costEstimator.js';
import { analyzeMovieScreenshot } from './services/visualAnalyzer.js';
import {
  getWishlist,
  toggleWishlist,
  getSavedTrips,
  addSavedTrip,
  deleteSavedTrip,
  recordScanHistory,
} from './services/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));

async function buildEnrichedDestinationPlan(
  destination,
  { originCity = 'Mumbai', travelers = 2, days, tier = 'mid', transportMode = 'auto' }
) {
  const origin = await geocodeOriginCity(originCity);
  const [route, weather, wiki, nearby, fx] = await Promise.all([
    getRouteDetails(origin, destination),
    getLiveWeather(destination.lat, destination.lon),
    getWikipediaEnrichment(destination.wikiTitle),
    getNearbyPlacesFromOverpass(destination),
    getInrToUsdRate(),
  ]);

  const costEstimate = estimateTripCost({
    destination,
    route,
    travelers,
    days: days || destination.recommendedDays,
    tier,
    transportMode,
  });

  const apiSources = [
    origin.source,
    route.routeSource,
    nearby.source,
    weather.source,
    wiki?.source || 'Curated Heritage Index',
    fx.source,
  ];

  return {
    destination: {
      ...destination,
      liveSummary: wiki?.summary || destination.tagline,
      wikiUrl: wiki?.wikiUrl || null,
      wikiImage: wiki?.wikiImage || null,
    },
    origin,
    route,
    weather,
    nearby,
    costEstimate,
    fx,
    apiSources: Array.from(new Set(apiSources)),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'Wanderly SceneScout API',
    optionalVisionKeys: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      huggingFace: Boolean(process.env.HF_API_KEY),
    },
    activeZeroKeyApis: [
      'Nominatim OpenStreetMap Geocoder',
      'OSRM Routing API',
      'Overpass OpenStreetMap POI Engine',
      'Open-Meteo Live Weather',
      'Wikipedia REST API',
      'ExchangeRate-API',
    ],
  });
});

app.get('/api/destinations', async (_req, res) => {
  const fx = await getInrToUsdRate();
  res.json({
    destinations: INDIAN_DESTINATIONS,
    sampleScenes: SAMPLE_MOVIE_SCENES,
    originCities: INDIAN_ORIGIN_CITIES,
    fx,
  });
});

app.get('/api/destinations/:id/plan', async (req, res) => {
  const dest = INDIAN_DESTINATIONS.find((d) => d.id === req.params.id);
  if (!dest) {
    return res.status(404).json({ error: 'Destination not found' });
  }

  try {
    const plan = await buildEnrichedDestinationPlan(dest, {
      originCity: req.query.origin || 'Mumbai',
      travelers: Number(req.query.travelers) || 2,
      days: req.query.days ? Number(req.query.days) : dest.recommendedDays,
      tier: req.query.tier || 'mid',
      transportMode: req.query.transportMode || 'auto',
    });
    return res.json(plan);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to build travel plan' });
  }
});

app.post('/api/lens/analyze', upload.single('screenshot'), async (req, res) => {
  try {
    let colorStats = null;
    if (req.body?.colorStats) {
      colorStats =
        typeof req.body.colorStats === 'string'
          ? JSON.parse(req.body.colorStats)
          : req.body.colorStats;
    }

    let predefinedTags = [];
    if (req.body?.predefinedTags) {
      predefinedTags =
        typeof req.body.predefinedTags === 'string'
          ? JSON.parse(req.body.predefinedTags)
          : req.body.predefinedTags;
    }

    const imageBuffer = req.file?.buffer || null;
    const imageBase64 = imageBuffer ? imageBuffer.toString('base64') : null;
    const mimeType = req.file?.mimetype || 'image/jpeg';
    const fileName = req.file?.originalname || req.body?.fileName || '';
    const sceneHint = req.body?.sceneHint || '';
    const originCity = req.body?.origin || 'Mumbai';
    const travelers = Number(req.body?.travelers) || 2;
    const days = req.body?.days ? Number(req.body.days) : undefined;
    const tier = req.body?.tier || 'mid';
    const transportMode = req.body?.transportMode || 'auto';

    const analysis = await analyzeMovieScreenshot({
      imageBuffer,
      imageBase64,
      mimeType,
      fileName,
      sceneHint,
      colorStats,
      predefinedTags,
    });

    const origin = await geocodeOriginCity(originCity);
    const fx = await getInrToUsdRate();

    // Compute quick route + cost estimates for all 4 matched Indian places
    const enrichedMatches = await Promise.all(
      analysis.matches.map(async (item, index) => {
        if (index === 0) {
          // Deep live API enrichment for top #1 match
          const fullPlan = await buildEnrichedDestinationPlan(item.destination, {
            originCity,
            travelers,
            days: days || item.destination.recommendedDays,
            tier,
            transportMode,
          });
          return {
            ...item,
            plan: fullPlan,
          };
        }
        // Lightweight live route + cost preview for #2-#4 matches
        const route = await getRouteDetails(origin, item.destination);
        const costEstimate = estimateTripCost({
          destination: item.destination,
          route,
          travelers,
          days: days || item.destination.recommendedDays,
          tier,
          transportMode,
        });
        return {
          ...item,
          previewRoute: route,
          previewCost: costEstimate,
        };
      })
    );

    const topMatch = enrichedMatches[0];
    recordScanHistory({
      detectedSceneTitle: analysis.detectedSceneTitle,
      topMatchId: topMatch?.destination.id,
      topMatchName: topMatch?.destination.name,
      matchScore: topMatch?.matchScore,
    });

    return res.json({
      visionEngineUsed: analysis.visionEngineUsed,
      detectedSceneTitle: analysis.detectedSceneTitle,
      globalVibe: analysis.globalVibe,
      detectedTags: analysis.detectedTags,
      reasoning: analysis.reasoning,
      colorStats,
      origin,
      fx,
      matches: enrichedMatches,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Scene analysis failed' });
  }
});

// Wishlist endpoints
app.get('/api/wishlist', (_req, res) => {
  res.json({ wishlist: getWishlist() });
});

app.post('/api/wishlist/toggle', (req, res) => {
  const { destinationId } = req.body || {};
  if (!destinationId) return res.status(400).json({ error: 'destinationId required' });
  const wishlist = toggleWishlist(destinationId);
  return res.json({ wishlist });
});

// Saved trips endpoints
app.get('/api/trips', (_req, res) => {
  res.json({ trips: getSavedTrips() });
});

app.post('/api/trips', (req, res) => {
  const trip = req.body;
  if (!trip?.destinationId) return res.status(400).json({ error: 'Invalid trip payload' });
  const created = addSavedTrip(trip);
  return res.status(201).json({ trip: created, trips: getSavedTrips() });
});

app.delete('/api/trips/:id', (req, res) => {
  const trips = deleteSavedTrip(req.params.id);
  return res.json({ trips });
});

// Serve built Vite frontend if present
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Wanderly SceneScout backend listening on http://localhost:${PORT}`);
});
