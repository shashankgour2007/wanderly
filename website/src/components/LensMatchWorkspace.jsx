import React, { useState } from 'react';
import {
  Sparkles,
  MapPin,
  Plane,
  Train,
  Car,
  Utensils,
  Compass,
  CloudSun,
  Bookmark,
  ExternalLink,
  Check,
  Film,
  Navigation,
  RefreshCw,
} from 'lucide-react';
import { formatMoney, formatDurationHours } from '../utils/formatters.js';

export default function LensMatchWorkspace({
  lensResult,
  activePlan,
  isPlanLoading,
  previewUrl,
  selectedMatchId,
  onSelectMatch,
  originCity,
  setOriginCity,
  travelers,
  setTravelers,
  days,
  setDays,
  tier,
  setTier,
  transportMode,
  setTransportMode,
  onRecalculatePlan,
  wishlist,
  onToggleWishlist,
  onSaveTrip,
  tripJustSaved,
  currency,
  usdPerInr,
}) {
  const [poiTab, setPoiTab] = useState('restaurants');

  if (!activePlan && !lensResult) return null;

  const dest = activePlan?.destination;
  const route = activePlan?.route;
  const weather = activePlan?.weather;
  const nearby = activePlan?.nearby;
  const cost = activePlan?.costEstimate;
  const matches = lensResult?.matches || [];
  const isSaved = dest ? wishlist.includes(dest.id) : false;

  return (
    <section className="workspace-section" id="lens-workspace">
      <div className="container">
        {/* Google Lens Scan Breakdown Banner */}
        {lensResult && (
          <div className="lens-banner">
            <div className="lens-thumb-box">
              <img
                src={previewUrl || matches[0]?.destination.imageUrl}
                alt="Scanned movie frame"
              />
              <div className="lens-reticle-overlay" style={{ inset: 8 }}>
                <span className="reticle-corner reticle-tl" style={{ width: 14, height: 14 }} />
                <span className="reticle-corner reticle-tr" style={{ width: 14, height: 14 }} />
                <span className="reticle-corner reticle-bl" style={{ width: 14, height: 14 }} />
                <span className="reticle-corner reticle-br" style={{ width: 14, height: 14 }} />
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: '#b24829',
                    }}
                  >
                    {lensResult.visionEngineUsed}
                  </span>
                  <h2 style={{ margin: '4px 0 4px', fontFamily: 'var(--font-serif)', fontSize: '1.45rem' }}>
                    {lensResult.detectedSceneTitle}
                  </h2>
                </div>
                <span className="soft-tag accent">
                  <Sparkles size={13} />
                  Global Vibe: {lensResult.globalVibe}
                </span>
              </div>

              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                {lensResult.reasoning}
              </p>

              <div className="tag-row">
                {(lensResult.detectedTags || []).map((tag) => (
                  <span key={tag} className="soft-tag">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Top 4 Visual Lookalike Places in India */}
        {matches.length > 0 && (
          <>
            <div className="section-head">
              <h2 className="section-title">Similar Places Across India</h2>
              <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Click any match to inspect route, cost &amp; nearby gems
              </span>
            </div>

            <div className="matches-grid">
              {matches.map((m) => {
                const d = m.destination;
                const estTotal =
                  m.plan?.costEstimate?.totalInr || m.previewCost?.totalInr || 24000;
                const estKm =
                  m.plan?.route?.roadKm ||
                  m.plan?.route?.airKm ||
                  m.previewRoute?.roadKm ||
                  m.previewRoute?.airKm;
                const isSelected = selectedMatchId === d.id;

                return (
                  <article
                    key={d.id}
                    className={`match-card ${isSelected ? 'active' : ''}`}
                    onClick={() => onSelectMatch(d)}
                  >
                    <div className="match-card-media">
                      <img src={d.imageUrl} alt={d.name} />
                      <span className="match-score-pill">{m.matchScore}% Visual Match</span>
                    </div>
                    <div className="match-card-body">
                      <h4>{d.name}</h4>
                      <div className="match-meta-sub">
                        {d.state} · {d.globalLookalike}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#b24829', fontWeight: 600 }}>
                        {m.matchReasons?.[0]}
                      </div>
                      <div className="match-card-foot">
                        <span>{estKm ? `${estKm} km` : 'Island route'}</span>
                        <strong>{formatMoney(estTotal, currency, usdPerInr)}</strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* Deep Destination Route, Weather, Nearby POIs & Cost Breakdown */}
        {dest && (
          <div className="planner-layout">
            <div>
              <div className="panel-card">
                <img
                  className="planner-hero-img"
                  src={dest.wikiImage || dest.imageUrl}
                  alt={dest.name}
                />

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div className="tag-row" style={{ marginTop: 0, marginBottom: 8 }}>
                      <span className="soft-tag accent">
                        <Film size={13} />
                        Seen in: {dest.movieReferences.join(', ')}
                      </span>
                      <span className="soft-tag">Best: {dest.bestMonths}</span>
                    </div>
                    <h2
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-serif)',
                        fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
                      }}
                    >
                      {dest.name}, {dest.state}
                    </h2>
                    <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                      {dest.liveSummary || dest.tagline}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="icon-circle-btn"
                    style={{
                      width: 'auto',
                      padding: '0 14px',
                      gap: 6,
                      background: isSaved ? '#b24829' : '#fff',
                      color: isSaved ? '#fff' : '#171615',
                    }}
                    onClick={() => onToggleWishlist(dest.id)}
                  >
                    <Bookmark size={15} fill={isSaved ? '#fff' : 'none'} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {isSaved ? 'Saved' : 'Save'}
                    </span>
                  </button>
                </div>

                {/* Live Travel Details from User's Origin City */}
                {route && (
                  <div style={{ marginTop: 22 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <h3 style={{ margin: 0, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Navigation size={16} color="#b24829" />
                        Travel Details: {activePlan.origin?.name} → {dest.name}
                      </h3>
                      <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                        via {route.routeSource}
                      </span>
                    </div>

                    <div className="route-mode-grid">
                      <button
                        type="button"
                        className={`mode-card ${
                          (transportMode === 'auto' ? cost?.transportMode : transportMode) === 'flight'
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => setTransportMode('flight')}
                      >
                        <Plane size={18} color="#b24829" />
                        <strong>Flight + Transfer</strong>
                        <span>
                          {route.flightHours
                            ? `${formatDurationHours(route.flightHours)} air · ${dest.nearestAirport.code}`
                            : `Nearest: ${dest.nearestAirport.code} (${dest.nearestAirport.transferKm} km)`}
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`mode-card ${
                          (transportMode === 'auto' ? cost?.transportMode : transportMode) === 'train'
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => setTransportMode('train')}
                        disabled={!route.trainHours}
                      >
                        <Train size={18} color="#b24829" />
                        <strong>Indian Railways</strong>
                        <span>
                          {route.trainHours
                            ? `${formatDurationHours(route.trainHours)} · ${dest.nearestRail.name}`
                            : 'Island route (Air/Ferry)'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`mode-card ${
                          (transportMode === 'auto' ? cost?.transportMode : transportMode) === 'road'
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => setTransportMode('road')}
                        disabled={!route.roadKm}
                      >
                        <Car size={18} color="#b24829" />
                        <strong>Road / Cab Drive</strong>
                        <span>
                          {route.roadKm
                            ? `${route.roadKm.toLocaleString()} km · ${formatDurationHours(route.driveHours)}`
                            : 'Sea crossing required'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Live Weather Strip from Open-Meteo */}
                {weather && (
                  <div
                    style={{
                      marginTop: 18,
                      padding: 14,
                      borderRadius: 16,
                      background: 'var(--bg-cream)',
                      border: '1px solid var(--border-warm)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CloudSun size={22} color="#b24829" />
                        <div>
                          <strong style={{ fontSize: '0.96rem' }}>
                            {weather.temperatureC}°C · {weather.condition}
                          </strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                            Humidity {weather.humidity}% · Wind {weather.windKmh} km/h
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                        {weather.source}
                      </span>
                    </div>

                    {weather.daily?.length > 0 && (
                      <div className="weather-strip">
                        {weather.daily.map((day) => (
                          <div key={day.date} className="weather-day">
                            <div style={{ fontWeight: 700 }}>
                              {new Date(day.date).toLocaleDateString('en-IN', {
                                weekday: 'short',
                              })}
                            </div>
                            <div style={{ color: '#b24829', fontWeight: 700, margin: '2px 0' }}>
                              {day.maxTemp}° / {day.minTemp}°
                            </div>
                            <div style={{ color: 'var(--ink-muted)', fontSize: '0.68rem' }}>
                              {day.condition}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Nearby Restaurants & Places to Visit (Overpass OpenStreetMap + Curated) */}
              {nearby && (
                <div className="panel-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 10,
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
                        Nearby Restaurants &amp; Places to Visit
                      </h3>
                      <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                        Source: {nearby.source}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className={`tier-btn ${poiTab === 'restaurants' ? 'active' : ''}`}
                        onClick={() => setPoiTab('restaurants')}
                      >
                        <Utensils size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                        Restaurants ({nearby.restaurants?.length || 0})
                      </button>
                      <button
                        type="button"
                        className={`tier-btn ${poiTab === 'spots' ? 'active' : ''}`}
                        onClick={() => setPoiTab('spots')}
                      >
                        <Compass size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                        Places ({nearby.nearbySpots?.length || 0})
                      </button>
                    </div>
                  </div>

                  <div className="nearby-grid">
                    {poiTab === 'restaurants'
                      ? (nearby.restaurants || []).map((rest, idx) => (
                          <div key={`${rest.name}-${idx}`} className="poi-item">
                            <div className="poi-top">
                              <span className="poi-name">{rest.name}</span>
                              <span className="poi-dist">{rest.distanceKm} km away</span>
                            </div>
                            <div className="poi-sub">{rest.cuisine}</div>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '0.76rem',
                                marginTop: 4,
                              }}
                            >
                              <span>
                                ~{formatMoney(rest.priceForTwo || 800, currency, usdPerInr)} for 2
                              </span>
                              <span>★ {rest.rating || 4.5}</span>
                            </div>
                          </div>
                        ))
                      : (nearby.nearbySpots || []).map((spot, idx) => (
                          <div key={`${spot.name}-${idx}`} className="poi-item">
                            <div className="poi-top">
                              <span className="poi-name">{spot.name}</span>
                              <span className="poi-dist">{spot.distanceKm} km away</span>
                            </div>
                            <div className="poi-sub">{spot.category}</div>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '0.76rem',
                                marginTop: 4,
                              }}
                            >
                              <span>★ {spot.rating || 4.6}</span>
                              <a
                                href={`https://www.openstreetmap.org/?mlat=${
                                  spot.lat || dest.lat
                                }&mlon=${spot.lon || dest.lon}#map=14/${spot.lat || dest.lat}/${
                                  spot.lon || dest.lon
                                }`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  color: '#b24829',
                                  fontWeight: 600,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 3,
                                }}
                              >
                                Map <ExternalLink size={11} />
                              </a>
                            </div>
                          </div>
                        ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sticky Sidebar: Interactive Trip Cost Estimator */}
            <aside className="panel-card" style={{ position: 'sticky', top: 92 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
                  Estimated Trip Cost
                </h3>
                <button
                  type="button"
                  onClick={onRecalculatePlan}
                  disabled={isPlanLoading}
                  style={{
                    border: '1px solid var(--border-warm)',
                    background: 'var(--bg-cream)',
                    borderRadius: 999,
                    padding: '5px 10px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <RefreshCw size={12} className={isPlanLoading ? 'spin' : ''} />
                  {isPlanLoading ? 'Updating…' : 'Recalculate'}
                </button>
              </div>

              <div className="cost-controls">
                <div className="control-box" style={{ gridColumn: '1 / span 2' }}>
                  <label htmlFor="calc-origin">Origin City (Live OSM Geocode)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} color="#b24829" />
                    <input
                      id="calc-origin"
                      type="text"
                      value={originCity}
                      onChange={(e) => setOriginCity(e.target.value)}
                      onBlur={onRecalculatePlan}
                    />
                  </div>
                </div>

                <div className="control-box">
                  <label htmlFor="calc-travelers">Travelers</label>
                  <select
                    id="calc-travelers"
                    value={travelers}
                    onChange={(e) => setTravelers(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Traveler' : 'Travelers'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="control-box">
                  <label htmlFor="calc-days">Duration</label>
                  <select
                    id="calc-days"
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                  >
                    {[2, 3, 4, 5, 6, 7, 10].map((d) => (
                      <option key={d} value={d}>
                        {d} Days / {d - 1} Nights
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="tier-tabs">
                {[
                  { id: 'budget', label: 'Budget' },
                  { id: 'mid', label: 'Boutique Mid' },
                  { id: 'luxury', label: 'Luxury' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`tier-btn ${tier === t.id ? 'active' : ''}`}
                    onClick={() => setTier(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {cost && (
                <>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 8 }}>
                    {cost.transportLabel}
                  </div>

                  <div className="cost-line">
                    <span>Intercity Travel &amp; Transfers</span>
                    <strong>{formatMoney(cost.breakdownInr.intercityAndTransfers, currency, usdPerInr)}</strong>
                  </div>
                  <div className="cost-line">
                    <span>
                      Stays ({cost.nights} nights · {cost.roomsNeeded}{' '}
                      {cost.roomsNeeded > 1 ? 'rooms' : 'room'})
                    </span>
                    <strong>{formatMoney(cost.breakdownInr.accommodation, currency, usdPerInr)}</strong>
                  </div>
                  <div className="cost-line">
                    <span>Food &amp; Local Cafes</span>
                    <strong>{formatMoney(cost.breakdownInr.foodAndDining, currency, usdPerInr)}</strong>
                  </div>
                  <div className="cost-line" style={{ borderBottom: 'none' }}>
                    <span>Local Sightseeing &amp; Permits</span>
                    <strong>
                      {formatMoney(cost.breakdownInr.localTransportAndEntries, currency, usdPerInr)}
                    </strong>
                  </div>

                  <div className="cost-total-box">
                    <div style={{ fontSize: '0.78rem', opacity: 0.9 }}>
                      Total Estimated Trip ({cost.travelers}{' '}
                      {cost.travelers > 1 ? 'travelers' : 'traveler'}, {cost.days} days)
                    </div>
                    <div className="cost-total-num">
                      {formatMoney(cost.totalInr, currency, usdPerInr)}
                    </div>
                    <div style={{ fontSize: '0.82rem', opacity: 0.92 }}>
                      Approx.{' '}
                      <strong>{formatMoney(cost.perPersonInr, currency, usdPerInr)}</strong> per
                      person
                    </div>

                    <button
                      type="button"
                      className="primary-action-btn"
                      onClick={onSaveTrip}
                    >
                      {tripJustSaved ? (
                        <>
                          <Check size={16} /> Saved to Trips!
                        </>
                      ) : (
                        <>Save Trip Itinerary</>
                      )}
                    </button>
                  </div>
                </>
              )}

              {activePlan.apiSources?.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 6 }}>
                    LIVE FREE APIS POWERING THIS PLAN
                  </div>
                  <div className="tag-row" style={{ marginTop: 0 }}>
                    {activePlan.apiSources.map((src) => (
                      <span key={src} className="soft-tag" style={{ fontSize: '0.68rem', padding: '3px 8px' }}>
                        {src}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
