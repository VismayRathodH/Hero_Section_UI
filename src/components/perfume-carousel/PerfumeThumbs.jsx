import React from 'react';

export default function PerfumeThumbs({ perfumes, activeIndex, onSelect }) {
  return (
    <div className="related-thumbnails">
      {perfumes.map((perfume, idx) => (
        <button
          key={perfume.id}
          type="button"
          className={`thumb-card ${idx === activeIndex ? 'active' : ''}`}
          style={{ '--accent-color': perfume.accentColor }}
          onClick={() => onSelect(idx)}
          aria-label={`Select ${perfume.name}`}
        >
          <img src={perfume.thumbnail} alt={perfume.name} />
        </button>
      ))}
    </div>
  );
}
