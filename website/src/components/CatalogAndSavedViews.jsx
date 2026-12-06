import React, { useState } from 'react';
import { Bookmark, Star, Trash2, ArrowRight, Film, MapPin } from 'lucide-react';
import { formatMoney } from '../utils/formatters.js';

export function ExploreCatalogView({
  destinations,
  wishlist,
  onToggleWishlist,
  onSelectDestination,
  currency,
  usdPerInr,
}) {
  const [regionFilter, setRegionFilter] = useState('All');
  const [query, setQuery] = useState('');

  const regions = ['All', 'North India', 'South India', 'West India', 'East & Northeast', 'Islands'];

  const filtered = destinations.filter((d) => {
    const regionOk =
      regionFilter === 'All' ||
      (regionFilter === 'East & Northeast'
        ? d.region === 'East India' || d.region === 'Northeast India'
        : d.region === regionFilter);

    const q = query.trim().toLowerCase();
    const queryOk =
      !q ||
      [d.name, d.state, d.globalLookalike, ...d.movieReferences, ...d.sceneTags]
        .join(' ')
        .toLowerCase()
        .includes(q);
    return regionOk && queryOk;
  });

  const estimateBase = (dest) => {
    const r = dest.dailyCostInr.mid;
    return (r.stay + r.food + r.local + r.entry) * dest.recommendedDays + 9000;
  };

  return (
    <section className="workspace-section" id="catalog-section">
      <div className="container">
        <div className="section-head" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="section-title">All Cinema Destinations in India</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              Filter by region, movie title, or international lookalike vibe
            </p>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movie, Swiss, Maldives, Goa..."
            style={{
              padding: '9px 14px',
              borderRadius: 999,
              border: '1px solid var(--border-warm)',
              background: '#fff',
              fontSize: '0.84rem',
              minWidth: 250,
            }}
          />
        </div>

        <div className="tag-row" style={{ marginBottom: 22 }}>
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              className={`tier-btn ${regionFilter === r ? 'active' : ''}`}
              style={{ borderRadius: 999, padding: '7px 16px' }}
              onClick={() => setRegionFilter(r)}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="catalog-grid">
          {filtered.map((dest) => {
            const isSaved = wishlist.includes(dest.id);
            return (
              <article
                key={dest.id}
                className="dest-card catalog-card"
                onClick={() => onSelectDestination(dest)}
              >
                <img src={dest.imageUrl} alt={dest.name} loading="lazy" />
                <div className="dest-scrim" />
                <div className="card-top-pills">
                  <span className="glass-pill">{dest.globalLookalike}</span>
                  <button
                    type="button"
                    className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(dest.id);
                    }}
                    aria-label={`Save ${dest.name}`}
                  >
                    <Bookmark size={15} fill={isSaved ? '#fff' : 'none'} />
                  </button>
                </div>

                <div className="card-bottom-meta">
                  <div className="card-title-row">
                    <div>
                      <h3 className="card-place-name">{dest.name}</h3>
                      <div className="card-state">{dest.state}</div>
                    </div>
                    <div className="card-rating">
                      <Star size={13} fill="#f4b740" color="#f4b740" />
                      {dest.rating}
                    </div>
                  </div>
                  <div className="card-price-row">
                    <span>{dest.recommendedDays} days</span>
                    <span>
                      from <strong>{formatMoney(estimateBase(dest), currency, usdPerInr)}</strong>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SavedTripsView({
  trips,
  destinations,
  onDeleteTrip,
  onOpenTripPlan,
  currency,
  usdPerInr,
}) {
  return (
    <section className="workspace-section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="section-title">Your Planned Trips</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              Saved route estimates and itineraries synced with your backend store
            </p>
          </div>
        </div>

        {trips.length === 0 ? (
          <div className="panel-card" style={{ textAlign: 'center', padding: 48 }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 8px' }}>
              No saved trips yet
            </h3>
            <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
              Scan a movie screenshot or select any destination to estimate and save your trip.
            </p>
          </div>
        ) : (
          <div className="catalog-grid">
            {trips.map((trip) => {
              const matchedDest = destinations.find((d) => d.id === trip.destinationId);
              return (
                <article key={trip.id} className="panel-card" style={{ padding: 16 }}>
                  <img
                    src={trip.imageUrl}
                    alt={trip.destinationName}
                    style={{
                      width: '100%',
                      height: 170,
                      borderRadius: 14,
                      objectFit: 'cover',
                      marginBottom: 12,
                    }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.3rem' }}>
                        {trip.destinationName}
                      </h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        <MapPin size={12} style={{ verticalAlign: 'middle' }} /> {trip.originCity}{' '}
                        → {trip.state}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-circle-btn"
                      onClick={() => onDeleteTrip(trip.id)}
                      aria-label="Delete trip"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div
                    style={{
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: '1px solid var(--border-warm)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                        {trip.days} days · {trip.travelers} travelers · {trip.tier}
                      </div>
                      <strong style={{ fontSize: '1.15rem', color: '#b24829' }}>
                        {formatMoney(trip.totalInr, currency, usdPerInr)}
                      </strong>
                    </div>

                    {matchedDest && (
                      <button
                        type="button"
                        className="lens-upload-btn"
                        onClick={() => onOpenTripPlan(matchedDest, trip.originCity)}
                      >
                        Open <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function WishlistView({
  destinations,
  wishlist,
  onToggleWishlist,
  onSelectDestination,
  currency,
  usdPerInr,
}) {
  const saved = destinations.filter((d) => wishlist.includes(d.id));
  return (
    <section className="workspace-section">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Saved Wishlist ({saved.length})</h2>
        </div>
        {saved.length === 0 ? (
          <div className="panel-card" style={{ textAlign: 'center', padding: 48 }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 8px' }}>
              Your wishlist is empty
            </h3>
            <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
              Tap the bookmark icon on any destination card to save it here.
            </p>
          </div>
        ) : (
          <ExploreCatalogView
            destinations={saved}
            wishlist={wishlist}
            onToggleWishlist={onToggleWishlist}
            onSelectDestination={onSelectDestination}
            currency={currency}
            usdPerInr={usdPerInr}
          />
        )}
      </div>
    </section>
  );
}

export function CinemaGuidesView({ destinations, onSelectDestination }) {
  return (
    <section className="workspace-section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="section-title">Cinema Trails &amp; International Lookalikes</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              Seen a scene shot in Switzerland, Maldives, Sahara, or Corsica? Visit its authentic
              lookalike right inside India.
            </p>
          </div>
        </div>

        <div className="catalog-grid">
          {destinations.slice(0, 9).map((dest) => (
            <article
              key={dest.id}
              className="panel-card"
              style={{ padding: 18, cursor: 'pointer' }}
              onClick={() => onSelectDestination(dest)}
            >
              <img
                src={dest.imageUrl}
                alt={dest.name}
                style={{
                  width: '100%',
                  height: 175,
                  borderRadius: 14,
                  objectFit: 'cover',
                  marginBottom: 14,
                }}
              />
              <span className="soft-tag accent" style={{ marginBottom: 8 }}>
                <Film size={12} /> Lookalike: {dest.globalLookalike}
              </span>
              <h3 style={{ margin: '6px 0', fontFamily: 'var(--font-serif)', fontSize: '1.3rem' }}>
                {dest.name}, {dest.state}
              </h3>
              <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                {dest.tagline}
              </p>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#b24829' }}>
                Movies: {dest.movieReferences.join(' · ')}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
