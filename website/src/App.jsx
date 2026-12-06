import React, { useEffect, useState, useCallback } from 'react';
import Header from './components/Header.jsx';
import HeroLensSection from './components/HeroLensSection.jsx';
import TrendingBento from './components/TrendingBento.jsx';
import LensMatchWorkspace from './components/LensMatchWorkspace.jsx';
import {
  ExploreCatalogView,
  SavedTripsView,
  WishlistView,
  CinemaGuidesView,
} from './components/CatalogAndSavedViews.jsx';
import { extractColorTelemetryFromFile } from './utils/imageTelemetry.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [destinations, setDestinations] = useState([]);
  const [sampleScenes, setSampleScenes] = useState([]);
  const [originCities, setOriginCities] = useState([{ name: 'Mumbai' }]);
  const [fxRate, setFxRate] = useState(0.0119);
  const [currency, setCurrency] = useState('INR');

  // Lens & Planner state
  const [originCity, setOriginCity] = useState('Mumbai');
  const [sceneHint, setSceneHint] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [colorStats, setColorStats] = useState(null);
  const [activePalette, setActivePalette] = useState([]);
  const [isScanning, setIsScanning] = useState(false);

  const [lensResult, setLensResult] = useState(null);
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [activePlan, setActivePlan] = useState(null);
  const [isPlanLoading, setIsPlanLoading] = useState(false);

  // Cost calculator controls
  const [travelers, setTravelers] = useState(2);
  const [days, setDays] = useState(4);
  const [tier, setTier] = useState('mid');
  const [transportMode, setTransportMode] = useState('auto');

  // Persisted user collections
  const [wishlist, setWishlist] = useState([]);
  const [savedTrips, setSavedTrips] = useState([]);
  const [tripJustSaved, setTripJustSaved] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [destRes, wishRes, tripsRes] = await Promise.all([
          fetch('/api/destinations'),
          fetch('/api/wishlist'),
          fetch('/api/trips'),
        ]);
        const destJson = await destRes.json();
        const wishJson = await wishRes.json();
        const tripsJson = await tripsRes.json();

        setDestinations(destJson.destinations || []);
        setSampleScenes(destJson.sampleScenes || []);
        setOriginCities(destJson.originCities || [{ name: 'Mumbai' }]);
        if (destJson.fx?.usdPerInr) setFxRate(destJson.fx.usdPerInr);
        setWishlist(wishJson.wishlist || []);
        setSavedTrips(tripsJson.trips || []);
      } catch {
        setErrorBanner('Could not reach the Wanderly backend server.');
      }
    }
    loadInitialData();
  }, []);

  const fetchPlanForDestination = useCallback(
    async (
      dest,
      overrides = {}
    ) => {
      if (!dest) return;
      setIsPlanLoading(true);
      setErrorBanner('');
      const nextOrigin = overrides.originCity ?? originCity;
      const nextTravelers = overrides.travelers ?? travelers;
      const nextDays = overrides.days ?? (days || dest.recommendedDays);
      const nextTier = overrides.tier ?? tier;
      const nextMode = overrides.transportMode ?? transportMode;

      try {
        const params = new URLSearchParams({
          origin: nextOrigin,
          travelers: String(nextTravelers),
          days: String(nextDays),
          tier: nextTier,
          transportMode: nextMode,
        });
        const res = await fetch(`/api/destinations/${dest.id}/plan?${params.toString()}`);
        const plan = await res.json();
        if (!res.ok) throw new Error(plan.error || 'Failed to load plan');
        setActivePlan(plan);
        setSelectedMatchId(dest.id);
      } catch (err) {
        setErrorBanner(err.message || 'Unable to load destination route plan.');
      } finally {
        setIsPlanLoading(false);
      }
    },
    [originCity, travelers, days, tier, transportMode]
  );

  // Recalculate active plan automatically when cost/mode parameters change
  useEffect(() => {
    if (!activePlan?.destination) return;
    fetchPlanForDestination(activePlan.destination);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travelers, days, tier, transportMode]);

  const runLensAnalyze = async ({
    file = uploadedFile,
    telemetry = colorStats,
    hint = sceneHint,
    predefinedTags = [],
    sampleName = '',
  } = {}) => {
    setIsScanning(true);
    setErrorBanner('');
    try {
      const formData = new FormData();
      if (file) formData.append('screenshot', file);
      if (telemetry) formData.append('colorStats', JSON.stringify(telemetry));
      if (predefinedTags.length > 0) {
        formData.append('predefinedTags', JSON.stringify(predefinedTags));
      }
      formData.append('sceneHint', hint);
      formData.append('fileName', file?.name || sampleName);
      formData.append('origin', originCity);
      formData.append('travelers', String(travelers));
      formData.append('tier', tier);
      formData.append('transportMode', transportMode);

      const res = await fetch('/api/lens/analyze', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Screenshot analysis failed');

      setLensResult(json);
      const topMatch = json.matches?.[0];
      if (topMatch?.plan) {
        setActivePlan(topMatch.plan);
        setSelectedMatchId(topMatch.destination.id);
        setDays(topMatch.destination.recommendedDays);
      }
      setActiveTab('lens');

      setTimeout(() => {
        document.getElementById('lens-workspace')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } catch (err) {
      setErrorBanner(err.message || 'Visual scan encountered an error.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileSelected = async (file) => {
    setUploadedFile(file);
    const extracted = await extractColorTelemetryFromFile(file);
    if (extracted?.previewUrl) {
      setPreviewUrl(extracted.previewUrl);
    }
    const nextStats = extracted?.colorStats || null;
    setColorStats(nextStats);
    setActivePalette(nextStats?.paletteHexes || []);

    await runLensAnalyze({
      file,
      telemetry: nextStats,
      hint: sceneHint,
    });
  };

  const handleSampleSceneClick = async (scene) => {
    setUploadedFile(null);
    setPreviewUrl(scene.imageUrl);
    setSceneHint(scene.lookalikeHint);
    setColorStats(scene.colorSignature);
    setActivePalette([]);

    await runLensAnalyze({
      file: null,
      telemetry: scene.colorSignature,
      hint: scene.lookalikeHint,
      predefinedTags: scene.sceneTags,
      sampleName: scene.title,
    });
  };

  const handleSelectDestination = async (dest, customOrigin) => {
    if (customOrigin) setOriginCity(customOrigin);
    setDays(dest.recommendedDays);
    setActiveTab('lens');
    await fetchPlanForDestination(dest, {
      originCity: customOrigin || originCity,
      days: dest.recommendedDays,
    });
    setTimeout(() => {
      document.getElementById('lens-workspace')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleToggleWishlist = async (destinationId) => {
    try {
      const res = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destinationId }),
      });
      const json = await res.json();
      if (json.wishlist) setWishlist(json.wishlist);
    } catch {
      // Optimistic fallback
      setWishlist((prev) =>
        prev.includes(destinationId)
          ? prev.filter((id) => id !== destinationId)
          : [destinationId, ...prev]
      );
    }
  };

  const handleSaveTrip = async () => {
    if (!activePlan?.destination || !activePlan?.costEstimate) return;
    const d = activePlan.destination;
    const c = activePlan.costEstimate;
    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destinationId: d.id,
          destinationName: d.name,
          state: d.state,
          originCity: activePlan.origin?.name || originCity,
          days: c.days,
          travelers: c.travelers,
          tier: c.tier,
          transportMode: c.transportMode,
          totalInr: c.totalInr,
          imageUrl: d.imageUrl,
        }),
      });
      const json = await res.json();
      if (json.trips) setSavedTrips(json.trips);
      setTripJustSaved(true);
      setTimeout(() => setTripJustSaved(false), 2400);
    } catch {
      setErrorBanner('Could not save trip itinerary.');
    }
  };

  const handleDeleteTrip = async (tripId) => {
    try {
      const res = await fetch(`/api/trips/${tripId}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.trips) setSavedTrips(json.trips);
    } catch {
      setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        originCity={originCity}
        setOriginCity={setOriginCity}
        originCities={originCities}
        currency={currency}
        setCurrency={setCurrency}
        wishlistCount={wishlist.length}
        tripsCount={savedTrips.length}
        onQuickSearchClick={() => {
          setActiveTab('explore');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {errorBanner && (
        <div className="container" style={{ marginTop: 12 }}>
          <div
            style={{
              background: '#fff0eb',
              border: '1px solid #f0b9a8',
              color: '#8d341a',
              padding: '10px 16px',
              borderRadius: 12,
              fontSize: '0.84rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 700 }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main style={{ flex: 1 }}>
        {(activeTab === 'explore' || activeTab === 'lens') && (
          <HeroLensSection
            sampleScenes={sampleScenes}
            originCity={originCity}
            setOriginCity={setOriginCity}
            sceneHint={sceneHint}
            setSceneHint={setSceneHint}
            previewUrl={previewUrl}
            isScanning={isScanning}
            activePalette={activePalette}
            onFileSelected={handleFileSelected}
            onSampleSceneClick={handleSampleSceneClick}
            onScanSubmit={() => runLensAnalyze()}
          />
        )}

        {activeTab === 'lens' && (activePlan || lensResult) && (
          <LensMatchWorkspace
            lensResult={lensResult}
            activePlan={activePlan}
            isPlanLoading={isPlanLoading}
            previewUrl={previewUrl}
            selectedMatchId={selectedMatchId}
            onSelectMatch={(dest) => handleSelectDestination(dest)}
            originCity={originCity}
            setOriginCity={setOriginCity}
            travelers={travelers}
            setTravelers={setTravelers}
            days={days}
            setDays={setDays}
            tier={tier}
            setTier={setTier}
            transportMode={transportMode}
            setTransportMode={setTransportMode}
            onRecalculatePlan={() =>
              activePlan?.destination && fetchPlanForDestination(activePlan.destination)
            }
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onSaveTrip={handleSaveTrip}
            tripJustSaved={tripJustSaved}
            currency={currency}
            usdPerInr={fxRate}
          />
        )}

        {activeTab === 'explore' && (
          <>
            <TrendingBento
              destinations={destinations}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onSelectDestination={handleSelectDestination}
              onDiscoverAll={() => {
                document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              currency={currency}
              usdPerInr={fxRate}
            />
            <ExploreCatalogView
              destinations={destinations}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onSelectDestination={handleSelectDestination}
              currency={currency}
              usdPerInr={fxRate}
            />
          </>
        )}

        {activeTab === 'trips' && (
          <SavedTripsView
            trips={savedTrips}
            destinations={destinations}
            onDeleteTrip={handleDeleteTrip}
            onOpenTripPlan={handleSelectDestination}
            currency={currency}
            usdPerInr={fxRate}
          />
        )}

        {activeTab === 'wishlist' && (
          <WishlistView
            destinations={destinations}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onSelectDestination={handleSelectDestination}
            currency={currency}
            usdPerInr={fxRate}
          />
        )}

        {activeTab === 'guides' && (
          <CinemaGuidesView
            destinations={destinations}
            onSelectDestination={handleSelectDestination}
          />
        )}
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--border-warm)',
          background: 'var(--bg-soft)',
          padding: '26px 0 88px',
          marginTop: 24,
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.82rem',
            color: 'var(--ink-muted)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--ink)', letterSpacing: '0.12em' }}>WANDERLY</strong> ·
            SceneScout India — Powered by free OpenStreetMap Nominatim, OSRM, Overpass, Open-Meteo
            &amp; Wikipedia APIs.
          </div>
          <div>Responsive Mobile &amp; Desktop Experience</div>
        </div>
      </footer>
    </div>
  );
}
