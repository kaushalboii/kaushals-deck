export function WorkCardPreview({ project }) {
  const toneClass = project.bgTone ? `tone-${project.bgTone}` : 'tone-soft';

  if (project.cardVariant === 'desktop-mac') {
    return (
      <div className={`card has-img wc-stage ${toneClass}`}>
        <div className="wc-mac-duo">
          <div className="wc-win-browser">
            <img decoding="async" loading="lazy" src={project.secondaryImage} alt={`${project.title} desktop web showcase`} />
          </div>
          <div className="wc-win-app">
            <img decoding="async" loading="lazy" src={project.heroImage} alt={`${project.title} macOS menu-bar utility`} />
          </div>
        </div>
      </div>
    );
  }

  if (project.cardVariant === 'desktop-single' || project.cardVariant === 'desktop-wide') {
    return (
      <div className={`card has-img wc-stage ${toneClass}`}>
        <div className={`wc-desktop-frame ${project.cardVariant === 'desktop-wide' ? 'is-wide' : ''}`}>
          <img decoding="async" loading="lazy" src={project.heroImage} alt={`${project.title} desktop interface`} />
        </div>
      </div>
    );
  }

  if (project.cardVariant === 'mobile-duo') {
    const screens = [project.heroImage, ...(project.secondaryImages || [])].slice(0, 3);
    return (
      <div className={`card has-img wc-stage ${toneClass}`}>
        <div className="wc-mobile-row">
          {screens.map((src, i) => (
            <div key={src} className={`wc-device m-duo-${i}`}>
              <img decoding="async" loading="lazy" src={src} alt={`${project.title} mobile screen ${i + 1}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Mobile single true-aspect portrait phone showcase
  return (
    <div className={`card has-img wc-stage ${toneClass}`}>
      <div className="wc-mobile-solo">
        <div className="wc-device is-solo">
          <img decoding="async" loading="lazy" src={project.heroImage} alt={`${project.title} mobile app screen`} />
        </div>
        {project.soon && (
          <div className="wc-soon-pill" aria-hidden="true">
            <span>
              Wildarion<b>Labs</b> · In R&amp;D
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
