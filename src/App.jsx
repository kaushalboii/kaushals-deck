import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Contacts from './components/Contacts.jsx';
import CookiePolicyPage from './components/CookiePolicyPage.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import Footer from './components/Footer.jsx';
import Hero from './components/Hero.jsx';
import Label from './components/Label.jsx';
import ParticleScene from './components/ParticleScene.jsx';
import Playground from './components/Playground.jsx';
import Preloader from './components/Preloader.jsx';
import ProjectPage from './components/ProjectPage.jsx';
import TextEffects from './components/TextEffects.jsx';
import World from './components/World.jsx';
import { getHashPath, PageExitProvider } from './context/NavigationContext.jsx';
import { PROFILE, PROJECTS } from './data/projects.js';
import { Lenis } from './utils/lenis.js';

function LenisSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true });
    window.__lenis = lenis;
    if (document.body.dataset.preloading === 'true') {
      lenis.stop();
    }
    return () => {
      window.__lenis = undefined;
      lenis.destroy();
    };
  }, []);

  return null;
}

function HomePage({ onNavigate }) {
  return (
    <PageExitProvider>
      <Hero />
      <section className="orbit-statement">
        <div className="orbit-statement__copy">
          <Label as="p" size={30} anim="split">
            {PROFILE.statement}
          </Label>
        </div>
      </section>
      <World />
      <section className="orbit-country">
        <Label as="p" size={30} className="orbit-country__label">
          {PROFILE.countryLabel}
        </Label>
      </section>
      <section className="orbit-howIWork">
        <div className="orbit-howIWork__content">
          <Label as="p" size={30} anim="split" className="orbit-howIWork__line">
            {PROFILE.howIWork}
          </Label>
        </div>
      </section>
      <Playground
        projects={PROJECTS}
        closingLine={PROFILE.closingLine}
        onNavigate={onNavigate}
      />
      <div className="orbit-contactsWrap">
        <Contacts />
        <Footer onNavigate={onNavigate} />
      </div>
    </PageExitProvider>
  );
}

export function App() {
  const [path, setPath] = useState(() => getHashPath());
  const isPopRef = useRef(false);
  const programmaticNavRef = useRef(false);
  const homeScrollRef = useRef(0);
  const prevPathRef = useRef(path);

  useEffect(() => {
    const onPop = () => {
      if (programmaticNavRef.current) {
        programmaticNavRef.current = false;
      } else {
        isPopRef.current = true;
      }
      setPath(getHashPath());
    };
    const onHash = () => {
      setPath(getHashPath());
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  useLayoutEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = path;
    programmaticNavRef.current = false;

    const applyScroll = (y) => {
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      window.__lenis?.resize();
      window.__lenis?.scrollTo(y, { immediate: true, force: true });
    };

    if (isPopRef.current) {
      isPopRef.current = false;
      const homeLeaving = window.__homeLinkLeaving ?? false;
      window.__homeLinkLeaving = false;
      const targetY = homeLeaving
        ? 0
        : path === '/' && prevPath !== '/'
        ? homeScrollRef.current
        : 0;
      applyScroll(targetY);
      const raf = requestAnimationFrame(() => applyScroll(targetY));
      return () => cancelAnimationFrame(raf);
    }

    const homeLeaving = window.__homeLinkLeaving ?? false;
    window.__homeLinkLeaving = false;
    if (homeLeaving) homeScrollRef.current = 0;
    applyScroll(0);
    const raf = requestAnimationFrame(() => applyScroll(0));
    return () => cancelAnimationFrame(raf);
  }, [path]);

  const navigate = useCallback(
    (nextPath) => {
      const clean = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
      if (path === '/' && clean !== '/') {
        homeScrollRef.current = window.scrollY;
      }
      programmaticNavRef.current = true;
      window.location.hash = `#${clean}`;
      setPath(clean);
    },
    [path]
  );

  const goBackToWork = useCallback(() => {
    if (window.history.length > 1) {
      isPopRef.current = true;
      window.history.back();
    } else {
      isPopRef.current = true;
      programmaticNavRef.current = false;
      window.location.hash = '#/';
      setPath('/');
    }
  }, []);

  const matchedProject = path.startsWith('/projects/')
    ? PROJECTS.find((p) => p.slug === path.slice('/projects/'.length))
    : null;

  return (
    <>
      <LenisSmoothScroll />
      <Preloader />
      <div aria-hidden="true" className="orbit-noise" />
      <ParticleScene
        className="particle-scene"
        src="./portrait.bin"
        countrySrc="./india.bin"
        horizontalOffset={0.15}
        bottomOffset={-0.09}
        formationDuration={4}
        morphDistance={0.6}
        morphStart2={2.3}
        morphDistance2={0.7}
        morphStart3={3.4}
        morphDistance3={0.6}
        workSlideDistance={1.5}
      />
      <main className="content">
        {matchedProject ? (
          <ProjectPage
            key={matchedProject.slug}
            project={matchedProject}
            onNavigate={navigate}
            onBack={goBackToWork}
          />
        ) : path === '/cookie-policy' ? (
          <CookiePolicyPage onNavigate={navigate} />
        ) : (
          <HomePage onNavigate={navigate} />
        )}
      </main>
      <CustomCursor />
      <TextEffects routeKey={path} />
    </>
  );
}
export default App;
