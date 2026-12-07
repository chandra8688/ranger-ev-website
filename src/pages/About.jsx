import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Map, Zap, ArrowRight } from 'lucide-react';
import RouteSEO from '../components/RouteSEO';
import PageHero from '../components/PageHero';
import TransitionTicker from '../components/TransitionTicker';
import Picture from '../components/Picture';
import Reveal from '../components/Reveal';
import { outletsData } from '../data/outlets';
import { SCENES } from '../data/scenes';
import useMotion, { attachTilt } from '../lib/useMotion';

function aboutMotion(gsap, ScrollTrigger, root) {
  const q = (s) => root.querySelector(s);
  const qa = (s) => [...root.querySelectorAll(s)];
  const cleanups = [];
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    gsap.from([q('.page-hero .eyebrow'), q('.page-hero h1'), q('.page-hero .lead')], { z: -400, rotateX: 50, y: 60, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: 0.1, clearProps: 'all' });
    gsap.to(q('.page-hero .container'), { yPercent: -40, rotateX: 25, z: -200, opacity: 0, ease: 'none', scrollTrigger: { trigger: q('.page-hero'), start: 'top top', end: 'bottom top', scrub: 0.6 } });
    // Story image swings in from the right and drifts.
    const photo = q('[data-m="about-img"]');
    gsap.fromTo(photo, { rotateY: 55, rotateX: 10, z: -520, x: 140, scale: 0.8, opacity: 0.2 }, { rotateY: 0, rotateX: 0, z: 0, x: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: photo, start: 'top 100%', end: 'center 50%', scrub: 0.9 } });
    gsap.to(photo.querySelector('img'), { yPercent: -12, scale: 1.15, ease: 'none', scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true } });
    cleanups.push(attachTilt(photo, { max: 16, scale: 1.12, glare: true }));
    // Value cards deal out like playing cards.
    gsap.from(qa('.grid-3 .card'), { rotateY: (i) => [-50, 0, 50][i % 3], rotateX: 40, z: -600, y: 160, opacity: 0, stagger: 0.15, ease: 'back.out(1.3)', scrollTrigger: { trigger: q('.grid-3'), start: 'top 95%', end: 'top 40%', scrub: 0.9 } });
    // Facts card flips up.
    gsap.from(q('[data-m="facts"]'), { rotateX: -80, z: -300, y: 100, opacity: 0, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: q('[data-m="facts"]'), start: 'top 100%', end: 'top 55%', scrub: 0.8 } });
  });
  return () => { cleanups.forEach((fn) => fn()); mm.revert(); };
}

const outlet = outletsData[0];

const VALUES = [
  { icon: Zap, title: 'Dependable hardware', body: 'Industrial-grade 60 kW DC chargers with two CCS2 guns, backed by a 24×7 support line.' },
  { icon: Map, title: 'Highway focused', body: 'We build on intercity routes, not crowded city centres — our job is to make long EV trips easy.' },
  { icon: Target, title: 'Driver experience', body: 'Charging takes time, so every outlet pairs chargers with food, restrooms, Wi-Fi and parking.' },
];

export default function About() {
  const motionRef = useMotion(aboutMotion);

  return (
    <div className="page page-3d" ref={motionRef}>
      <RouteSEO path="/about" />
      <PageHero
        eyebrow="About RANGER"
        title="Building India’s highway charging network."
        lead="RANGER EV exists to solve the hardest part of electric mobility: fast, reliable charging for long-distance travel."
      />

      <TransitionTicker />

      <section className="section">
        <div className="container">
          <div className="grid-2 grid-center">
            <Reveal>
              <p className="eyebrow">Our beginning</p>
              <h2>It started with Outlet #01.</h2>
              <p className="lead" style={{ marginTop: '1.25rem' }}>
                On <strong>{outlet.openedDisplay}</strong> we opened our first hub at {outlet.shortName} on the Srisailam Highway (NH 765).
              </p>
              <p style={{ marginTop: '1rem' }}>
                It is the blueprint for everything that follows: 60 kW DC fast charging, CCS2 compatibility, 24×7 access, and a
                café, restrooms and Wi-Fi so drivers can actually rest.
              </p>
              <p style={{ marginTop: '1rem' }}>
                We are expanding one carefully chosen highway site at a time, with the same hardware and the same standard at every stop.
              </p>
            </Reveal>
            <div className="photo ratio-4x5" data-m="about-img">
              <Picture photo={SCENES['highway-journey']} sizes="(max-width: 860px) 100vw, 50vw" />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--surface section--border">
        <div className="container">
          <div className="section-head text-center">
            <p className="eyebrow">What drives us</p>
            <h2>The RANGER difference</h2>
          </div>
          <div className="grid-3">
            {VALUES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card card--interactive">
                <span className="icon-tile"><Icon size={22} aria-hidden="true" /></span>
                <h3 className="h4">{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2 grid-center">
            <div className="card card--2" data-m="facts">
              <h3 className="h4">Outlet #01 at a glance</h3>
              <div className="specs" style={{ marginTop: '1rem' }}>
                <div className="specs__row"><span className="specs__label">Opened</span><span className="specs__value">{outlet.openedDisplay}</span></div>
                <div className="specs__row"><span className="specs__label">Location</span><span className="specs__value">NH 765, {outlet.shortName}</span></div>
                <div className="specs__row"><span className="specs__label">Chargers</span><span className="specs__value">2 × 60 kW DC (CCS2)</span></div>
                <div className="specs__row"><span className="specs__label">Tariff</span><span className="specs__value">{outlet.specs.tariff}</span></div>
                <div className="specs__row"><span className="specs__label">Availability</span><span className="specs__value specs__value--green">24×7</span></div>
              </div>
            </div>
            <Reveal delay="1">
              <p className="eyebrow">Where we’re going</p>
              <h2>The next stops on the map.</h2>
              <p className="lead" style={{ marginTop: '1.25rem' }}>
                The shift to electric needs infrastructure drivers can trust. We are bringing the RANGER standard to new highway corridors —
                and we are looking for landowners and businesses to build it with us.
              </p>
              <div className="cluster btn-row" style={{ marginTop: '2rem' }}>
                <Link to="/partner" className="btn btn--primary">Partner with RANGER <ArrowRight size={16} aria-hidden="true" /></Link>
                <Link to="/outlets" className="btn btn--secondary">See the network</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
