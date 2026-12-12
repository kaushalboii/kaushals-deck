import { useEffect } from 'react';
import { PLAYGROUND_ITEMS } from '../data/atelierData.js';

export function PlaygroundView() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <main className="pg">
      <header className="pg-hd">
        <h1>Playground</h1>
        <p>Live 3D engines, collaborative tools, and geospatial experiments shipped alongside mobile products.</p>
      </header>
      <div className="pg-grid-four">
        {PLAYGROUND_ITEMS.map((item, idx) => (
          <a
            key={item.id}
            className={`pg-card ${item.dark ? 'is-dark' : ''}`}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ '--pg-bg': item.bg, '--pg-delay': `${idx * 90}ms` }}
            data-cur-label="See it live ↗"
          >
            <img src={item.image} alt={item.title} loading="lazy" />
            <div className="pg-meta">
              <span className="pg-tag">{item.tag}</span>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </div>
          </a>
        ))}
      </div>
    </main>
  );
}
