import { useRef } from 'react';
import ArrowIcon from './ArrowIcon.jsx';
import Contacts from './Contacts.jsx';
import Footer from './Footer.jsx';
import Label from './Label.jsx';
import ParticleDisintegrate from './ParticleDisintegrate.jsx';
import { PROFILE } from '../data/projects.js';

export default function CookiePolicyPage({ onNavigate }) {
  const homeDisintegrateRef = useRef(null);

  return (
    <>
      <section className="orbit-cookie__page">
        <a
          href="#/"
          className="orbit-cookie__backShell"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          onMouseEnter={() => homeDisintegrateRef.current?.disintegrate()}
        >
          <ParticleDisintegrate
            ref={homeDisintegrateRef}
            direction="right"
            elClassName="orbit-cookie__backText t-16"
          >
            <ArrowIcon className="orbit-cookie__icon" />
            Home
          </ParticleDisintegrate>
        </a>

        <Label as="h1" size={49} className="orbit-cookie__title">
          Cookie Policy
        </Label>
        <Label as="p" size={16} muted className="orbit-cookie__updated">
          Last updated: December 2026
        </Label>

        <div>
          <Label as="p" size={20} className="orbit-cookie__paragraph">
            This site does not use cookies. Nothing here reads or writes a cookie on your device,
            for tracking, advertising or any other purpose.
          </Label>

          <Label as="h2" size={30} className="orbit-cookie__heading">
            What this site does store
          </Label>
          <Label as="p" size={20} className="orbit-cookie__paragraph">
            One piece of local, session-only storage: a flag remembering whether the first-load
            intro animation has already played during your current browser session. It holds no
            personal data, isn’t shared with anyone, and clears itself when you close the tab. It
            isn’t a cookie — it’s <code>sessionStorage</code>, which browsers exempt from
            cookie-consent requirements because it’s strictly functional.
          </Label>

          <Label as="h2" size={30} className="orbit-cookie__heading">
            Analytics &amp; Hosting
          </Label>
          <Label as="p" size={20} className="orbit-cookie__paragraph">
            This static portfolio is hosted on GitHub Pages without third-party tracking scripts or
            behavioral cookies. No personal data is collected, fingerprinted, or stored on your
            device. That’s why no consent banner is shown: there is nothing here that requires one.
          </Label>

          <Label as="h2" size={30} className="orbit-cookie__heading">
            Questions
          </Label>
          <Label as="p" size={20} className="orbit-cookie__paragraph">
            Reach out at <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> for anything about
            this page.
          </Label>
        </div>
      </section>

      <div className="orbit-contactsWrap">
        <Contacts />
        <Footer onNavigate={onNavigate} />
      </div>
    </>
  );
}
