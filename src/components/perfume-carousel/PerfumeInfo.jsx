import React from 'react';

export default function PerfumeInfo({ perfume }) {
  return (
    <section className="perfume-info" style={{ '--accent-color': perfume.accentColor }}>
      <div className="info-family">{perfume.family}</div>
      <h1 className="info-name">{perfume.name}</h1>
      <p className="info-subtitle">{perfume.subtitle}</p>
      <p className="info-description">{perfume.description}</p>

      <div className="info-notes-grid">
        {perfume.notes.map((note, idx) => (
          <div key={idx} className="note-item">
            <span className="note-label">{note.label}</span>
            <span className="note-value">{note.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
