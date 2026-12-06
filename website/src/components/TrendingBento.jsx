import React from 'react';
import { Bookmark, Star, ArrowRight } from 'lucide-react';
import { formatMoney } from '../utils/formatters.js';

export default function TrendingBento({
  destinations,
  wishlist,
  onToggleWishlist,
  onSelectDestination,
  onDiscoverAll,
  currency,
  usdPerInr,
}) {
  const topPick = destinations.find((d) => d.id === 'pangong-tso') || destinations[0];
  const cardTwo = destinations.find((d) => d.id === 'udaipur-pichola') || destinations[1];
  const cardThree = destinations.find((d) => d.id === 'munnar-hills') || destinations[2];
  const spotlight = destinations.find((d) => d.id === 'pondicherry-white-town') || destinations[3];

  if (!topPick || !cardTwo || !cardThree || !spotlight) return null;

  const estimateBaseCost = (dest) => {
    const r = dest.dailyCostInr.mid;
    return (r.stay + r.food + r.local + r.entry) * dest.recommendedDays + 9000;
  };

  const renderCard = (dest, isTall = false) => {
    const isSaved = wishlist.includes(dest.id);
    const estCost = estimateBaseCost(dest);
    return (
      <article
        key={dest.id}
        className={`dest-card ${isTall ? 'tall' : ''}`}
        onClick={() => onSelectDestination(dest)}
      >
        <img src={dest.imageUrl} alt={dest.name} loading="lazy" />
        <div className="dest-scrim" />

        <div className="card-top-pills">
          {isTall ? <span className="glass-pill">Top pick</span> : <span />}
          <button
            type="button"
            className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
            aria-label={`Bookmark ${dest.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(dest.id);
            }}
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
              from <strong>{formatMoney(estCost, currency, usdPerInr)}</strong>
            </span>
          </div>
        </div>
      </article>
    );
  };

  const spotlightCost = estimateBaseCost(spotlight);

  return (
    <section className="bento-section">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Trending destinations</h2>
          <button type="button" className="section-link" onClick={onDiscoverAll}>
            Discover all
          </button>
        </div>

        <div className="bento-grid">
          <div className="trending-subgrid">
            {renderCard(topPick, true)}
            {renderCard(cardTwo, false)}
            {renderCard(cardThree, false)}
          </div>

          {/* Terracotta Editorial Spotlight Card inspired by "Hidden Europe" */}
          <aside className="terracotta-spotlight">
            <div className="spotlight-copy">
              <div>
                <h3>
                  Hidden
                  <br />
                  India
                </h3>
                <p>
                  Discover lookalike coastal quarters, glass-clear rivers, and canyon forts across
                  India — matched straight from cinema frames.
                </p>
              </div>

              <div className="spotlight-price-block">
                <div className="spotlight-days">
                  {spotlight.recommendedDays} days | from
                </div>
                <div className="spotlight-amount">
                  {formatMoney(spotlightCost, currency, usdPerInr)}
                </div>
                <button
                  type="button"
                  className="spotlight-cta"
                  onClick={() => onSelectDestination(spotlight)}
                >
                  Explore {spotlight.name}
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>

            <div
              className="spotlight-photo"
              onClick={() => onSelectDestination(spotlight)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectDestination(spotlight)}
            >
              <img src={spotlight.imageUrl} alt={spotlight.name} loading="lazy" />
              <div className="card-top-pills">
                <span className="glass-pill">Editor&apos;s choice</span>
                <button
                  type="button"
                  className={`bookmark-btn ${wishlist.includes(spotlight.id) ? 'saved' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWishlist(spotlight.id);
                  }}
                  aria-label="Bookmark spotlight destination"
                >
                  <Bookmark
                    size={15}
                    fill={wishlist.includes(spotlight.id) ? '#fff' : 'none'}
                  />
                </button>
              </div>
              <div className="card-bottom-meta">
                <div className="card-place-name" style={{ fontSize: '1.25rem' }}>
                  {spotlight.name}
                </div>
                <div className="card-state">{spotlight.globalLookalike} vibe</div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
