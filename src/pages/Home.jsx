import React from 'react';
import useMotion, { attachTilt, countUp } from '../lib/useMotion';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Navigation, Zap, Clock, Route as RouteIcon, PlugZap, Coffee } from 'lucide-react';
import RouteSEO from '../components/RouteSEO';
import TransitionTicker from '../components/TransitionTicker';
import Reveal from '../components/Reveal';
import Picture from '../components/Picture';
import { outletsData, directionsUrl } from '../data/outlets';
import { trackEvent } from '../lib/analytics';
import { amenityIcon } from '../components/amenityIcons';
import { SCENES } from '../data/scenes';

const outlet = outletsData[0];

function homeMotion(gsap, ScrollTrigger, root) {
  const q = (sel) => root.querySelector(sel);
  const qa = (sel) => [...root.querySelectorAll(sel)];
  const cleanups = [];
  const mm = gsap.matchMedia();

  // Count-ups everywhere.
  qa('[data-count]').forEach((el) => countUp(gsap, el));

  mm.add('(min-width: 900px)', () => {
    // 1. HERO — entrance: headline, buttons and stats fly out of the screen at you.
    gsap.from([q('.hero .eyebrow'), q('.hero h1'), q('.hero .lead'), q('.hero__actions')], {
      z: -500, rotateX: 55, y: 80, opacity: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out', delay: 0.1, clearProps: 'all',
    });
    gsap.from(qa('.hero .stat'), {
      rotateX: -90, y: 60, opacity: 0, transformOrigin: '50% 100%', duration: 1.1, stagger: 0.09, ease: 'back.out(1.6)', delay: 0.55,
    });

    // Pinned camera push: the road rushes toward you, the headline tips back into the distance.
    gsap.timeline({ scrollTrigger: { trigger: q('.hero'), start: 'top top', end: '+=85%', scrub: 0.7, pin: true, anticipatePin: 1 } })
      .to(q('.hero__media img'), { scale: 1.75, yPercent: 14, rotateZ: -1.5, ease: 'none' }, 0)
      .fromTo(q('.hero__media'), { filter: 'brightness(1) blur(0px)' }, { filter: 'brightness(0.6) blur(2px)', ease: 'none' }, 0.35)
      .to(q('.hero__content'), { yPercent: -70, rotateX: 42, z: -420, opacity: 0, ease: 'none' }, 0)
      .to(qa('.hero .stat'), { rotateX: 70, z: -260, yPercent: -120, opacity: 0, stagger: 0.04, ease: 'none' }, 0.05);

    // Mouse parallax on the hero layers.
    const hero = q('.hero');
    const bg = q('.hero__media');
    const fg = q('.hero__inner');
    const onMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      gsap.to(bg, { x: x * -60, y: y * -36, rotateY: x * 4, rotateX: y * -3, duration: 1.1, ease: 'power3.out' });
      gsap.to(fg, { x: x * 40, y: y * 22, rotateY: x * 12, rotateX: y * -9, duration: 1.1, ease: 'power3.out' });
    };
    hero.addEventListener('pointermove', onMove);
    cleanups.push(() => hero.removeEventListener('pointermove', onMove));

    // 2. JOURNEY — pinned fly-through: image zooms, energy line draws, lines swap.
    const journey = q('.journey');
    const lines = qa('.journey__line');
    const path = q('.journey__path');
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(lines, { autoAlpha: 0, y: 60, rotateX: -35 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: journey, start: 'top top', end: '+=260%', scrub: 0.8, pin: true, anticipatePin: 1 },
    });
    tl.fromTo(q('.journey__media img'), { scale: 1.45, xPercent: 6 }, { scale: 1, xPercent: -6, ease: 'none', duration: 3 }, 0)
      .to(path, { strokeDashoffset: 0, ease: 'none', duration: 3 }, 0);
    lines.forEach((line, i) => {
      tl.to(line, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.5, ease: 'power2.out' }, i * 1);
      if (i < lines.length - 1) tl.to(line, { autoAlpha: 0, y: -60, rotateX: 35, duration: 0.45, ease: 'power2.in' }, i * 1 + 0.6);
    });

    // 3. VISION — image swings in from 3D space.
    gsap.fromTo(q('[data-m="vision-img"]'), { rotateY: -55, rotateX: 14, z: -520, x: -120, scale: 0.8, opacity: 0.2 },
      { rotateY: 0, rotateX: 0, z: 0, x: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: q('[data-m="vision-img"]'), start: 'top 100%', end: 'center 50%', scrub: 0.9 } });
    gsap.to(q('[data-m="vision-img"] img'), { yPercent: -12, scale: 1.15, ease: 'none', scrollTrigger: { trigger: q('[data-m="vision-img"]'), start: 'top bottom', end: 'bottom top', scrub: true } });

    // 4. MOSAIC — tiles fly in from depth, staggered.
    const tiles = qa('.mosaic .photo');
    gsap.from(tiles, {
      rotateX: (i) => [75, 60, -60, 70, -70, 55][i % 6],
      rotateY: (i) => [-30, 35, -35, 25, -25, 30][i % 6],
      z: -700, y: 200, opacity: 0, stagger: 0.14, ease: 'power3.out',
      scrollTrigger: { trigger: q('.mosaic'), start: 'top 95%', end: 'top 25%', scrub: 0.9 },
    });
    tiles.forEach((t, i) => gsap.to(t.querySelector('img'), {
      yPercent: [-10, -18, -6, -14, -8, -16][i % 6], ease: 'none',
      scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true },
    }));

    // 5. STEPS — each step tips forward into place.
    gsap.from(qa('.steps .step'), {
      rotateX: -100, z: -200, y: 90, opacity: 0, transformOrigin: '50% 0%', stagger: 0.2, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: q('.steps'), start: 'top 85%', end: 'top 45%', scrub: 0.8 },
    });

    // 6. CHARGER — turns toward the viewer while its glow ring grows.
    gsap.timeline({ scrollTrigger: { trigger: q('[data-m="charger"]'), start: 'top 90%', end: 'center 50%', scrub: 0.8 } })
      .fromTo(q('[data-m="charger"] img'), { rotateY: -85, scale: 0.6, y: 140, z: -300 }, { rotateY: 0, scale: 1, y: 0, z: 0, ease: 'none' }, 0)
      .fromTo(q('.charger-glow'), { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none' }, 0);

    gsap.to(q('[data-m="charger"] img'), { rotateY: 28, y: -40, ease: 'none', scrollTrigger: { trigger: q('[data-m="charger"]'), start: 'center 50%', end: 'bottom top', scrub: 0.8 } });

    // 7. Images tilt toward the mouse with a moving light glare.
    qa('[data-tilt]').forEach((el) => cleanups.push(attachTilt(el, { max: 16 })));
  });

  mm.add('(max-width: 899px)', () => {
    // Phones: light parallax and simple reveals, no pinning.
    gsap.to(q('.hero__media img'), { yPercent: 12, scale: 1.12, ease: 'none', scrollTrigger: { trigger: q('.hero'), start: 'top top', end: 'bottom top', scrub: true } });
    qa('.journey__line').forEach((line) => gsap.from(line, { y: 40, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: line, start: 'top 88%' } }));
    gsap.from(qa('.mosaic .photo'), { y: 40, opacity: 0, stagger: 0.08, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: q('.mosaic'), start: 'top 85%' } });
    gsap.fromTo(q('[data-m="charger"] img'), { rotateY: -30, scale: 0.9 }, { rotateY: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: q('[data-m="charger"]'), start: 'top 95%', end: 'center 60%', scrub: true } });
  });

  return () => {
    cleanups.forEach((fn) => fn());
    mm.revert();
  };
}


export default function Home() {
  const rootRef = useMotion(homeMotion);

  return (
    <div ref={rootRef} className="home-3d">
      <RouteSEO path="/" />

      {/* HERO */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__media">
          <img
            src="/images/cinematic/hero_cinematic_highway_v2_1786922470899.webp"
            width="1376"
            height="768"
            alt=""
            fetchPriority="high"
            decoding="sync"
          />
        </div>
        <div className="container container--wide hero__inner">
          <div className="hero__content">
            <p className="eyebrow">Highway EV fast charging · Telangana</p>
            <h1 id="hero-title" className="display">Powering every journey.</h1>
            <p className="lead">
              24×7 DC fast-charging hubs on India&apos;s highways — with a café, Wi-Fi and a place to rest while your car charges.
            </p>
            <div className="cluster btn-row hero__actions">
              <Link to={`/outlets/${outlet.id}`} className="btn btn--primary btn--lg">
                <MapPin size={18} aria-hidden="true" />
                Visit Outlet #01
              </Link>
              <a
                href={directionsUrl(outlet)}
                className="btn btn--secondary btn--lg"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('click_directions', { outlet_id: outlet.id, location: 'home_hero' })}
              >
                <Navigation size={18} aria-hidden="true" />
                Get directions
                <span className="visually-hidden"> (opens Google Maps in a new tab)</span>
              </a>
            </div>
          </div>

          <dl className="stats" aria-label="Outlet #01 at a glance">
            <div className="stat"><dt className="stat__label">DC output per charger</dt><dd className="stat__value"><span data-count="60">60</span><small>kW</small></dd></div>
            <div className="stat"><dt className="stat__label">Charging points</dt><dd className="stat__value"><span data-count={outlet.specs.totalChargingPoints}>{outlet.specs.totalChargingPoints}</span><small>CCS2</small></dd></div>
            <div className="stat"><dt className="stat__label">Per kWh</dt><dd className="stat__value">₹<span data-count={outlet.specs.tariffPerKwh}>{outlet.specs.tariffPerKwh}</span></dd></div>
            <div className="stat"><dt className="stat__label">Always open</dt><dd className="stat__value">24×7</dd></div>
          </dl>
        </div>
      </section>

      <TransitionTicker />

      {/* JOURNEY — pinned cinematic fly-through on desktop */}
      <section className="journey" aria-label="The RANGER journey">
        <div className="journey__media">
          <Picture photo={SCENES['highway-network']} sizes="100vw" />
        </div>
        <svg className="journey__energy" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="energy-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E59A3A" stopOpacity="0" />
              <stop offset="35%" stopColor="#E59A3A" />
              <stop offset="100%" stopColor="#5BBF62" />
            </linearGradient>
          </defs>
          <path className="journey__path" d="M -40 760 C 260 700, 420 560, 640 560 S 1000 640, 1180 420 S 1380 220, 1500 180" />
        </svg>
        <div className="journey__copy container">
          <p className="journey__line display">Range anxiety lives on the highway.</p>
          <p className="journey__line display">So we built the stop that ends it.</p>
          <div className="journey__line">
            <p className="display">60 kW DC. <span className="text-green">24×7.</span> ₹23/kWh.</p>
            <p className="lead">RANGER Outlet #01 · Srisailam Highway (NH 765)</p>
          </div>
        </div>
      </section>

      {/* VISION */}
      <section className="section">
        <div className="container">
          <div className="grid-2 grid-center">
            <div className="scene-3d">
              <div className="photo ratio-4x5" data-m="vision-img" data-tilt>
                <Picture photo={SCENES['charging-hub']} sizes="(max-width: 860px) 100vw, 50vw" />
              </div>
            </div>
            <Reveal delay="1">
              <p className="eyebrow">Why RANGER</p>
              <h2>Built for the long drive, not the city block.</h2>
              <p className="lead" style={{ marginTop: '1.25rem' }}>
                Range anxiety lives on the highway. We put dependable DC fast chargers exactly where intercity drivers need them —
                with food, restrooms and Wi-Fi on site, so a charging stop feels like a proper break.
              </p>
              <div className="stack" style={{ '--stack': '1.5rem', marginTop: '2.25rem' }}>
                <div className="feature">
                  <h3 className="h4"><Zap size={20} aria-hidden="true" className="inline-icon" />Fast DC charging</h3>
                  <p>Dual-gun 60 kW CCS2 chargers — two cars per unit, four at the outlet.</p>
                </div>
                <div className="feature">
                  <h3 className="h4"><Clock size={20} aria-hidden="true" className="inline-icon" />Open 24×7</h3>
                  <p>The highway never sleeps, and neither do we. Support is a call or WhatsApp away.</p>
                </div>
                <div className="feature">
                  <h3 className="h4"><RouteIcon size={20} aria-hidden="true" className="inline-icon" />On your route</h3>
                  <p>Located on national highways with easy on-and-off access for long-distance travellers.</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* OUTLET #01 SPOTLIGHT */}
      <section className="section section--surface section--border" aria-labelledby="outlet-title">
        <div className="container">
          <div className="split-7-5">
            <div className="mosaic scene-3d">
              {[
                ['hub-night', '(max-width: 760px) 66vw, 36vw'],
                ['cafe', '(max-width: 760px) 33vw, 18vw'],
                ['breakfast', '(max-width: 760px) 33vw, 18vw'],
                ['charging-bay', '(max-width: 760px) 33vw, 18vw'],
                ['lounge', '(max-width: 760px) 33vw, 18vw'],
                ['parking', '(max-width: 760px) 33vw, 18vw'],
              ].map(([name, sizes]) => (
                <figure key={name} className="photo" data-tilt>
                  <Picture photo={SCENES[name]} sizes={sizes} />
                  <figcaption className="photo__caption">{SCENES[name].caption}</figcaption>
                </figure>
              ))}
            </div>

            <Reveal delay="1">
              <span className="badge badge--live"><span className="dot" aria-hidden="true" />Open now · 24×7</span>
              <h2 id="outlet-title" style={{ marginTop: '1.25rem' }}>RANGER Outlet #01</h2>
              <p className="lead" style={{ marginTop: '1rem' }}>
                Our first hub is live on the Srisailam Highway (NH 765) near {outlet.landmark} — a real stop with a café and
                breakfast, not just a plug.
              </p>

              <div className="specs" style={{ marginTop: '1.75rem' }}>
                <div className="specs__row"><span className="specs__label">Location</span><span className="specs__value">{outlet.shortName}, NH 765</span></div>
                <div className="specs__row"><span className="specs__label">Chargers</span><span className="specs__value">2 × 60 kW DC · 4 points</span></div>
                <div className="specs__row"><span className="specs__label">Tariff</span><span className="specs__value specs__value--green">{outlet.specs.tariff}</span></div>
                <div className="specs__row"><span className="specs__label">Opened</span><span className="specs__value">{outlet.openedDisplay}</span></div>
              </div>

              <ul className="amenity-list" style={{ marginTop: '1.75rem' }} aria-label="Amenities">
                {outlet.amenities.map((a) => {
                  const Icon = amenityIcon(a.id);
                  return <li key={a.id} className="amenity"><Icon size={18} aria-hidden="true" />{a.name}</li>;
                })}
              </ul>

              <div className="cluster btn-row" style={{ marginTop: '2rem' }}>
                <Link to={`/outlets/${outlet.id}`} className="btn btn--primary">
                  Station details
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <a
                  href={directionsUrl(outlet)}
                  className="btn btn--secondary"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('click_directions', { outlet_id: outlet.id, location: 'home_spotlight' })}
                >
                  <Navigation size={16} aria-hidden="true" />
                  Directions
                  <span className="visually-hidden"> (opens Google Maps in a new tab)</span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">How it works</p>
            <h2>Charging at RANGER in three steps.</h2>
          </Reveal>
          <div className="steps scene-3d">
            <div className="step">
              <h3><MapPin size={20} aria-hidden="true" className="inline-icon" />Navigate</h3>
              <p>Open directions to the outlet. Look for the illuminated RANGER totem at the entrance.</p>
            </div>
            <div className="step">
              <h3><PlugZap size={20} aria-hidden="true" className="inline-icon" />Plug in</h3>
              <p>Park at a free bay and connect the CCS2 gun to your car. Our on-site team and 24×7 line can help.</p>
            </div>
            <div className="step">
              <h3><Coffee size={20} aria-hidden="true" className="inline-icon" />Take a break</h3>
              <p>Grab breakfast or a coffee, use the Wi-Fi and restrooms, and drive on charged up.</p>
            </div>
          </div>
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section className="section section--surface section--border">
        <div className="container">
          <div className="grid-2 grid-center">
            <div className="charger-stage scene-3d" data-m="charger">
              <span className="charger-glow" aria-hidden="true" />
              <img
                src="/images/chargers/charger_home_transparent.webp"
                width="961"
                height="947"
                alt="RANGER 60 kW DC fast charger"
                loading="lazy"
                decoding="async"
                style={{ maxHeight: 560, width: 'auto', marginInline: 'auto' }}
              />
            </div>
            <Reveal delay="1">
              <p className="eyebrow">Technology</p>
              <h2>The RANGER 60 kW DC fast charger.</h2>
              <p className="lead" style={{ marginTop: '1.25rem' }}>
                Custom RANGER-branded, Make in India hardware with two CCS2 guns per unit — compatible with most electric cars sold in India.
              </p>
              <dl className="stats" style={{ marginTop: '2rem', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', background: 'transparent' }}>
                <div className="stat"><dt className="stat__label">DC power</dt><dd className="stat__value"><span data-count="60">60</span><small>kW</small></dd></div>
                <div className="stat"><dt className="stat__label">Cars per charger</dt><dd className="stat__value"><span data-count="2">2</span></dd></div>
              </dl>
              <Link to="/chargers" className="link-arrow" style={{ marginTop: '2rem' }}>
                Specifications &amp; cost estimator <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* PARTNER */}
      <section className="section">
        <div className="container">
          <Reveal className="card card--2" style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', alignItems: 'center' }}>
            <div>
              <p className="eyebrow">Grow the network</p>
              <h2 className="h3">Own land or a business on a highway?</h2>
            </div>
            <div>
              <p>
                Outlet #01 is just the beginning. Partner with RANGER to host a fast-charging hub at your dhaba, hotel, fuel
                station or commercial plot — and bring EV travellers to your door.
              </p>
              <Link to="/partner" className="btn btn--secondary" style={{ marginTop: '1.5rem' }}>
                Partner with RANGER <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="cta-band" aria-labelledby="cta-title">
        <div className="cta-band__media">
          <img src="/images/cinematic/final_cta_highway_1786922809369.webp" width="1376" height="768" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="container container--narrow">
          <h2 id="cta-title">Ready for your next journey?</h2>
          <p className="lead">Plan your stop at RANGER Outlet #01 on NH 765 — open 24×7.</p>
          <div className="cluster btn-row" style={{ justifyContent: 'center' }}>
            <Link to="/outlets" className="btn btn--primary btn--lg">
              <MapPin size={18} aria-hidden="true" />
              Find a charger
            </Link>
            <Link to="/chargers#estimate" className="btn btn--secondary btn--lg">
              Estimate charging cost
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
