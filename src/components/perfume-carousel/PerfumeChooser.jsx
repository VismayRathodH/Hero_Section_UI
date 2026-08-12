import React from 'react';

export default function PerfumeChooser({
  perfumes,
  activeIndex,
  onSelect,
  onSelectCardOnly,
  onNext,
  onPrevious
}) {
  return (
    <section className="chooser-scene">
      <header className="chooser-header">
        <p className="chooser-eyebrow">AUTOMATED FRAGRANCE DISPENSER</p>
        <h1 className="chooser-title">CHOOSE YOUR AURA</h1>
      </header>

      <div className="perfume-row-wrapper">
        <div className="perfume-row">
          {perfumes.map((perfume, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={perfume.id}
                type="button"
                className={`perfume-card ${isActive ? 'active' : ''}`}
                style={{
                  '--card-accent': perfume.accentColor,
                  '--card-glow': perfume.glowColor
                }}
                onClick={() => {
                  if (isActive) {
                    onSelect(index); // Open detail view when clicking active card
                  } else {
                    onSelectCardOnly ? onSelectCardOnly(index) : onSelect(index); // Select & track card on catalog screen
                  }
                }}
                aria-label={`Select ${perfume.name}`}
              >
                <div className="card-image-wrap">
                  <img src={perfume.thumbnail} alt={perfume.name} />
                </div>
                <div className="card-info">
                  <span className="card-name">{perfume.name}</span>
                </div>

                {isActive && <span className="selection-ring" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="chooser-controls">
        <button
          type="button"
          className="nav-btn"
          onClick={onPrevious}
          aria-label="Previous fragrance"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <button
          type="button"
          className="nav-btn"
          onClick={onNext}
          aria-label="Next fragrance"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
    </section>
  );
}

