import React, { useState } from 'react';
import {
  MapPin,
  Search,
  Bell,
  Menu,
  X,
  ScanSearch,
  Compass,
  Bookmark,
  Briefcase,
} from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  originCity,
  setOriginCity,
  originCities,
  currency,
  setCurrency,
  wishlistCount,
  tripsCount,
  onQuickSearchClick,
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navItems = [
    { id: 'explore', label: 'Explore' },
    { id: 'lens', label: 'Scene Lens' },
    { id: 'trips', label: 'Trips', count: tripsCount },
    { id: 'wishlist', label: 'Wishlist', count: wishlistCount },
    { id: 'guides', label: 'Guides' },
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileDrawerOpen(false);
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <div
            className="brand"
            onClick={() => handleSelectTab('explore')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleSelectTab('explore')}
          >
            <span className="brand-mark">WANDERLY</span>
            <span className="brand-sub">SceneScout</span>
          </div>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelectTab(item.id)}
              >
                {item.label}
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="nav-badge">{item.count}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <label className="pill-select header-desktop-only" title="Your starting city in India">
              <MapPin size={14} color="#b24829" />
              <span>From:</span>
              <select
                value={originCity}
                onChange={(e) => setOriginCity(e.target.value)}
                aria-label="Starting city"
              >
                {originCities.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="currency-btn"
              onClick={() => setCurrency(currency === 'INR' ? 'USD' : 'INR')}
              title="Toggle INR / USD"
            >
              {currency === 'INR' ? '₹ INR' : '$ USD'}
            </button>

            <button
              type="button"
              className="icon-circle-btn header-desktop-only"
              onClick={onQuickSearchClick}
              aria-label="Scan a movie screenshot"
              title="Scan a movie screenshot"
            >
              <Search size={17} />
            </button>

            <button
              type="button"
              className="icon-circle-btn header-desktop-only"
              onClick={() => handleSelectTab('trips')}
              aria-label="Saved trips"
              title="Saved trips"
            >
              <Bell size={17} />
              {tripsCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 7,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#b24829',
                  }}
                />
              )}
            </button>

            <div className="avatar-dot header-desktop-only" title="Traveler Profile">
              AK
            </div>

            <button
              type="button"
              className="icon-circle-btn mobile-menu-btn"
              onClick={() => setMobileDrawerOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileDrawerOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileDrawerOpen && (
          <div
            style={{
              background: '#fff',
              borderTop: '1px solid var(--border-warm)',
              padding: '16px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label className="pill-select" style={{ justifyContent: 'space-between' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={14} color="#b24829" /> Starting City:
                </span>
                <select
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                >
                  {originCities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: 'none',
                    background: activeTab === item.id ? 'rgba(178,72,41,0.1)' : 'transparent',
                    fontWeight: activeTab === item.id ? 700 : 500,
                    color: activeTab === item.id ? '#b24829' : '#171615',
                    cursor: 'pointer',
                  }}
                >
                  {item.label} {item.count ? `(${item.count})` : ''}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Bottom App Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'explore' ? 'active' : ''}`}
          onClick={() => setActiveTab('explore')}
        >
          <Compass size={18} />
          Explore
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'lens' ? 'active' : ''}`}
          onClick={() => setActiveTab('lens')}
        >
          <ScanSearch size={18} />
          Lens Scan
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'trips' ? 'active' : ''}`}
          onClick={() => setActiveTab('trips')}
        >
          <Briefcase size={18} />
          Trips {tripsCount > 0 ? `(${tripsCount})` : ''}
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${activeTab === 'wishlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('wishlist')}
        >
          <Bookmark size={18} />
          Saved {wishlistCount > 0 ? `(${wishlistCount})` : ''}
        </button>
      </nav>
    </>
  );
}
