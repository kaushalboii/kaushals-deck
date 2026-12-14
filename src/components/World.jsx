import { useEffect, useRef, useState } from 'react';

export default function World() {
  const svgRef = useRef(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const update = () => setSize(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const half = size / 2;
  const radius = 0.46 * size;

  return (
    <section className="orbit-world">
      <svg
        ref={svgRef}
        className="orbit-world__ring"
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        {size > 0 && (
          <>
            <defs>
              <path
                id="ring-top"
                d={`M ${half - radius},${half} A ${radius},${radius} 0 0 1 ${half + radius},${half}`}
              />
              <path
                id="ring-bottom"
                d={`M ${half + radius},${half} A ${radius},${radius} 0 0 1 ${half - radius},${half}`}
              />
            </defs>
            <text className="orbit-world__ringText" textAnchor="middle">
              <textPath href="#ring-top" startOffset="50%">
                Working globally
              </textPath>
            </text>
            <text className="orbit-world__ringText" textAnchor="middle">
              <textPath href="#ring-bottom" startOffset="50%">
                Available everywhere
              </textPath>
            </text>
          </>
        )}
      </svg>
    </section>
  );
}
