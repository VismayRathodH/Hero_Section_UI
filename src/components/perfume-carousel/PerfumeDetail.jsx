import React from 'react';
import PerfumeInfo from './PerfumeInfo';
import PerfumeThumbs from './PerfumeThumbs';

export default function PerfumeDetail({
  currentPerfume,
  nextPerfume,
  allPerfumes,
  activeIndex,
  onSelect,
  onNext,
  onPrevious,
  onBack,
  heroCurrentRef,
  heroNextRef,
  bgCurrentRef,
  bgNextRef,
  infoRef
}) {
  return (
    <section className="detail-scene">
      <button type="button" className="back-btn" onClick={onBack}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
        Back to Catalog
      </button>

      {/* Oversized background blurred bottle layers */}
      <img
        ref={bgCurrentRef}
        className="bg-perfume bg-current"
        src={currentPerfume.image}
        alt=""
        aria-hidden="true"
      />
      <img
        ref={bgNextRef}
        className="bg-perfume bg-next"
        src={nextPerfume ? nextPerfume.image : currentPerfume.image}
        alt=""
        aria-hidden="true"
        style={{ opacity: 0 }}
      />

      {/* Dual hero image layers for seamless GSAP sliding transition */}
      <img
        ref={heroCurrentRef}
        className="hero-perfume hero-current"
        src={currentPerfume.image}
        alt={currentPerfume.name}
      />
      <img
        ref={heroNextRef}
        className="hero-perfume hero-next"
        src={nextPerfume ? nextPerfume.image : currentPerfume.image}
        alt=""
        aria-hidden="true"
        style={{ opacity: 0 }}
      />

      <div className="hero-vignette" />

      {/* Staggered Information Panel */}
      <div ref={infoRef} className="info-wrapper">
        <PerfumeInfo perfume={currentPerfume} />
      </div>

      {/* Detail Navigation Controls */}
      <div className="detail-nav-controls">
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

