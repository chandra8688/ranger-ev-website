import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Zap, IndianRupee, Clock, ArrowRight, Navigation, Handshake } from 'lucide-react';
import RouteSEO from '../components/RouteSEO';
import PageHero from '../components/PageHero';
import Picture from '../components/Picture';
import Reveal from '../components/Reveal';
import { outletsData, directionsUrl } from '../data/outlets';
import { trackEvent } from '../lib/analytics';
import useMotion, { attachTilt } from '../lib/useMotion';

function outletsMotion(gsap, ScrollTrigger, root) {
  const q = (s) => root.querySelector(s);
  const qa = (s) => [...root.querySelectorAll(s)];
  const cleanups = [];
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    gsap.from([q('.page-hero .eyebrow'), q('.page-hero h1'), q('.page-hero .lead')], { z: -400, rotateX: 50, y: 60, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: 0.1, clearProps: 'all' });
    gsap.to(q('.page-hero .container'), { yPercent: -40, rotateX: 25, z: -200, opacity: 0, ease: 'none', scrollTrigger: { trigger: q('.page-hero'), start: 'top top', end: 'bottom top', scrub: 0.6 } });
    // Outlet card swings open like a door.
    qa('.outlet-card').forEach((card) => {
      gsap.from(card, { rotateY: -40, rotateX: 12, z: -500, x: -160, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.35 });
      gsap.from(card.querySelector('.outlet-card__media img'), { scale: 1.4, duration: 1.8, ease: 'expo.out', delay: 0.35 });
      cleanups.push(attachTilt(card.querySelector('.outlet-card__media'), { max: 14, scale: 1.12, glare: true }));
    });
    // Map rises from the floor.
    gsap.from(q('.network-map'), { rotateX: 60, z: -500, y: 160, opacity: 0, ease: 'none', scrollTrigger: { trigger: q('.network-map'), start: 'top 100%', end: 'top 45%', scrub: 0.8 } });
    gsap.from(q('.placeholder-card'), { rotateX: -70, z: -300, y: 80, opacity: 0, ease: 'none', scrollTrigger: { trigger: q('.placeholder-card'), start: 'top 100%', end: 'top 60%', scrub: 0.8 } });
  });
  return () => { cleanups.forEach((fn) => fn()); mm.revert(); };
}

const NetworkMap = lazy(() => import('../components/NetworkMap'));

export default function Outlets() {
  const motionRef = useMotion(outletsMotion);

  return (
    <div className="page page-3d" ref={motionRef}>
      <RouteSEO path="/outlets" />
      <PageHero
        eyebrow="Charging network"
        title="RANGER outlets"
        lead="24×7 DC fast charging on India’s highways. Pick an outlet for directions, pricing and amenities."
      />

      <section className="section section--tight">
        <div className="container">
          <h2 className="h4" style={{ marginBottom: '1.25rem' }}>
            {outletsData.length} operational {outletsData.length === 1 ? 'outlet' : 'outlets'}
          </h2>

          <div className="stack" style={{ '--stack': '1.25rem' }}>
            {outletsData.map((o) => {
              return (
                <Reveal as="article" key={o.id} className="card card--interactive outlet-card" aria-labelledby={`${o.id}-title`}>
                  <div className="outlet-card__media">
                    <Picture photo={o.images.card} sizes="(max-width: 760px) 100vw, 40vw" eager />
                  </div>
                  <div className="outlet-card__body">
                    <span className="badge badge--live" style={{ alignSelf: 'flex-start' }}><span className="dot" aria-hidden="true" />Operational</span>
                    <h3 id={`${o.id}-title`} className="h2">{o.title}</h3>
                    <p>{o.highway} · {o.locationArea}</p>
                    <div className="outlet-card__meta">
                      <span><Zap size={16} aria-hidden="true" />{o.specs.chargersCount} × {o.specs.powerPerCharger} {o.specs.connectorType}</span>
                      <span><IndianRupee size={16} aria-hidden="true" />{o.specs.tariff}</span>
                      <span><Clock size={16} aria-hidden="true" />{o.specs.operatingHours}</span>
                    </div>
                    <div className="cluster" style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                      <Link to={`/outlets/${o.id}`} className="btn btn--primary">
                        Station details <ArrowRight size={16} aria-hidden="true" />
                        <span className="visually-hidden"> for {o.title}</span>
                      </Link>
                      <a
                        href={directionsUrl(o)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--secondary"
                        onClick={() => trackEvent('click_directions', { outlet_id: o.id, location: 'outlets_list' })}
                      >
                        <Navigation size={16} aria-hidden="true" /> Directions
                        <span className="visually-hidden"> to {o.title} (opens Google Maps in a new tab)</span>
                      </a>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section--tight section--border" aria-labelledby="map-title">
        <div className="container">
          <div className="section-head" style={{ marginBottom: '1.75rem' }}>
            <h2 id="map-title" className="h3">Network map</h2>
            <p style={{ marginTop: '0.5rem' }}>Zoom and select a pin for details and directions.</p>
          </div>
          <Suspense fallback={<div className="network-map" aria-hidden="true" />}>
            <NetworkMap />
          </Suspense>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="placeholder-card">
            <span className="icon-tile icon-tile--amber"><MapPin size={22} aria-hidden="true" /></span>
            <h2 className="h4">More outlets are on the way</h2>
            <p style={{ marginTop: '0.5rem', maxWidth: '52ch', marginInline: 'auto' }}>
              We are evaluating sites along key highway corridors. Own a suitable property on a highway?
            </p>
            <Link to="/partner" className="btn btn--secondary" style={{ marginTop: '1.5rem' }}>
              <Handshake size={16} aria-hidden="true" /> Host a RANGER charger
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
