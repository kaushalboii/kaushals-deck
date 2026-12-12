export function WorkCardPreview({ project }) {
  if (project.cardVariant === 'macos-duo') {
    return (
      <div className="card has-img wc-duo wc-mac">
        <div className="wc-bg-soft" />
        <img
          decoding="async"
          loading="lazy"
          className="wc-web-pane"
          src={project.secondaryImage}
          alt={`${project.title} web showcase`}
        />
        <img
          decoding="async"
          loading="lazy"
          className="wc-app-pane"
          src={project.heroImage}
          alt={`${project.title} native macOS utility`}
        />
      </div>
    );
  }

  if (project.cardVariant === 'spatial-frame') {
    return (
      <div className="card has-img wc-spatial">
        <div className="wc-bg-walnut" />
        <img
          decoding="async"
          loading="lazy"
          className="wc-center-shot"
          src={project.heroImage}
          alt={`${project.title} 3D FlipBook interface`}
        />
      </div>
    );
  }

  if (project.cardVariant === 'android-trio') {
    const phones = [
      project.heroImage,
      ...(project.secondaryImages || []),
    ].slice(0, 4);
    return (
      <div className="card has-img wc-phones wc-android">
        <div className="wc-bg-sage" />
        <div className="wc-phone-fan">
          {phones.map((src, idx) => (
            <div key={src} className={`wc-phone p-${idx}`}>
              <img decoding="async" loading="lazy" src={src} alt={`${project.title} screen ${idx + 1}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (project.cardVariant === 'ios-trio') {
    const phones = [
      project.heroImage,
      ...(project.secondaryImages || []),
    ].slice(0, 3);
    return (
      <div className="card has-img wc-phones wc-ios">
        <div className="wc-bg-dusk" />
        <div className="wc-phone-trio">
          {phones.map((src, idx) => (
            <div key={src} className={`wc-phone t-${idx}`}>
              <img decoding="async" loading="lazy" src={src} alt={`${project.title} iOS screen ${idx + 1}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card has-img mos wc-upcoming">
      <img
        decoding="async"
        loading="lazy"
        alt={project.title}
        src={project.heroImage}
      />
      <div className="wc-mos-scrim" aria-hidden="true" />
      <div className="mos-lg" aria-hidden="true">
        <img decoding="async" loading="lazy" alt="" src={project.icon} />
        <span>
          Wildarion<b>Labs</b>
        </span>
      </div>
    </div>
  );
}
