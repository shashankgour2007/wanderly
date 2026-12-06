import React, { useRef, useState } from 'react';
import { Upload, Sparkles, MapPin, ScanSearch, Camera } from 'lucide-react';

const DEFAULT_HERO_PHOTO =
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1400&q=80';

export default function HeroLensSection({
  sampleScenes,
  originCity,
  setOriginCity,
  sceneHint,
  setSceneHint,
  previewUrl,
  isScanning,
  activePalette,
  onFileSelected,
  onSampleSceneClick,
  onScanSubmit,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelected(file);
    }
  };

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <div>
          <h1 className="hero-headline">
            Let&apos;s find your <em>dream trip.</em>
          </h1>

          <div className="hero-subrow">
            <p className="hero-subcopy">
              Drop any movie screenshot — we match lookalike places across India, calculate your
              live route &amp; full trip cost, and uncover nearby cafes &amp; sights.
            </p>

            <div className="social-proof">
              <div className="avatar-stack">
                <span style={{ background: '#c97a5b' }}>R</span>
                <span style={{ background: '#4f6d7a' }}>A</span>
                <span style={{ background: '#8a6b52' }}>S</span>
                <span style={{ background: '#3a5a40' }}>M</span>
                <span className="avatar-count-pill">10K+</span>
              </div>
              <div className="social-label">
                <strong>10K+</strong>
                happy travelers
              </div>
            </div>
          </div>

          {/* Google Lens Interactive Screenshot Dropzone */}
          <div
            className={`lens-dropzone ${isDragging ? 'dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
          >
            <div className="lens-top-bar">
              <div className="lens-title-wrap">
                <div className="lens-icon-pill">
                  <ScanSearch size={20} />
                </div>
                <div>
                  <h3>Movie Scene Visual Lens</h3>
                  <p>Drop screenshot here or pick an iconic film scene below</p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleFiles(e.target.files)}
              />
              <button
                type="button"
                className="lens-upload-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} />
                Drop Screenshot
              </button>
            </div>

            <form
              className="lens-controls-row"
              onSubmit={(e) => {
                e.preventDefault();
                onScanSubmit();
              }}
            >
              <div className="input-chip">
                <Camera size={15} color="#6e6860" />
                <input
                  type="text"
                  value={sceneHint}
                  onChange={(e) => setSceneHint(e.target.value)}
                  placeholder="Optional clue: '3 Idiots lake' or 'Swiss snow valley'..."
                  aria-label="Optional movie or scene clue"
                />
              </div>

              <div className="input-chip">
                <MapPin size={15} color="#b24829" />
                <input
                  type="text"
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                  placeholder="Your city (e.g. Mumbai)"
                  aria-label="Your starting Indian city"
                />
              </div>

              <button type="submit" className="scan-go-btn" disabled={isScanning}>
                <Sparkles size={15} />
                {isScanning ? 'Scanning…' : 'Match India'}
              </button>
            </form>

            <div className="sample-scenes-strip">
              <span className="sample-label">Try movie scenes:</span>
              {sampleScenes.map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  className="sample-pill"
                  onClick={() => onSampleSceneClick(scene)}
                  title={scene.movieHint}
                >
                  <img src={scene.imageUrl} alt={scene.title} />
                  <span>{scene.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Hero Organic Wave Scenic Frame + Lens Scanner Overlay */}
        <div className="hero-visual-wrap">
          <div className="wave-photo-frame">
            <img
              src={previewUrl || DEFAULT_HERO_PHOTO}
              alt="Scanned movie scene or coastal destination"
            />

            {/* Google Lens Viewfinder Corners */}
            <div className="lens-reticle-overlay">
              <span className="reticle-corner reticle-tl" />
              <span className="reticle-corner reticle-tr" />
              <span className="reticle-corner reticle-bl" />
              <span className="reticle-corner reticle-br" />
              {isScanning && <div className="scan-beam" />}
            </div>

            <div className="hero-floating-badge">
              <ScanSearch size={14} />
              {isScanning
                ? 'Extracting visual palette & Indian matches…'
                : previewUrl
                ? 'Scene Lens Active'
                : 'Chapora Cliff · Goan Coastline'}
            </div>

            {activePalette?.length > 0 && (
              <div className="palette-floating-pills" title="Extracted scene color signature">
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6e6860' }}>
                  Palette
                </span>
                {activePalette.map((hex, i) => (
                  <span key={i} className="swatch-dot" style={{ background: hex }} />
                ))}
              </div>
            )}

            {/* Organic Wave Cutout inspired directly by Wanderly Reference Image */}
            <svg
              className="wave-cutout-svg"
              viewBox="0 0 500 130"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0C58 20 82 65 148 70C226 76 244 26 312 36C378 46 410 105 500 112V130H0V0Z"
                fill="#FAF7F2"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
