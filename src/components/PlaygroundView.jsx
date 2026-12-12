import { useEffect } from 'react';
import { PLAYGROUND_ITEMS } from '../data/voyageData.js';

export function PlaygroundView() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <main className="pg">
      <div className="pg-grid-clean">
        {PLAYGROUND_ITEMS.map((item, idx) => (
          <a
            key={item.id}
            className={`pg-card-clean kind-${item.kind}`}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ '--pg-bg': item.bg, '--pg-delay': `${idx * 100}ms` }}
            data-cur-label="See it live ↗"
          >
            <span className="pg-kicker">{item.title}</span>
            <div className={`pg-frame kind-${item.kind}`}>
              <img src={item.image} alt={item.title} decoding="async" />
            </div>
            <span className="sr">{item.sr}</span>
          </a>
        ))}
      </div>
    </main>
  );
}
