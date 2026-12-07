import { useEffect, useRef } from 'react';

/**
 * Runs a scroll-motion setup for one page.
 *
 * - GSAP + ScrollTrigger are imported lazily, after the page has rendered,
 *   so they never delay the first paint / LCP.
 * - Nothing runs for visitors who prefer reduced motion: the page stays a
 *   normal, fully readable static layout.
 * - Everything created inside `setup` is reverted on unmount (gsap.context),
 *   which also undoes pin spacers so React's DOM is left untouched.
 *
 * setup(gsap, ScrollTrigger, root) may return a cleanup function.
 */
export default function useMotion(setup) {
  const rootRef = useRef(null);
  const setupRef = useRef(setup);
  setupRef.current = setup;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let cancelled = false;
    let ctx;
    let extraCleanup;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      document.documentElement.classList.add('motion-on');
      ctx = gsap.context(() => {
        extraCleanup = setupRef.current(gsap, ScrollTrigger, root);
      }, root);
      // Images and fonts change layout after load; re-measure trigger positions.
      requestAnimationFrame(() => ScrollTrigger.refresh());
      document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh());
    })();

    return () => {
      cancelled = true;
      if (typeof extraCleanup === 'function') extraCleanup();
      ctx?.revert();
      document.documentElement.classList.remove('motion-on');
    };
  }, []);

  return rootRef;
}

/**
 * Mouse-driven 3D "window" tilt (desktop, fine pointers only).
 * Listens on `el` but moves the image inside it, so it never fights the
 * scroll animations that transform `el` itself.
 */
export function attachTilt(el, { max = 8, perspective = 900, scale = 1.08, glare: withGlare = false } = {}) {
  if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const target = el.querySelector('picture, img') || el;
  target.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
  // Optional moving light glare that follows the pointer.
  const glare = withGlare ? document.createElement('span') : null;
  if (glare) {
    glare.className = 'tilt-glare';
    glare.setAttribute('aria-hidden', 'true');
    el.appendChild(glare);
  }
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    target.style.transform = `perspective(${perspective}px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) scale(${scale})`;
    if (!glare) return;
    glare.style.opacity = '1';
    glare.style.background = `radial-gradient(circle at ${((x + 0.5) * 100).toFixed(1)}% ${((y + 0.5) * 100).toFixed(1)}%, rgba(255,255,255,0.22), rgba(91,191,98,0.08) 35%, transparent 60%)`;
  };
  const onLeave = () => { target.style.transform = ''; if (glare) glare.style.opacity = '0'; };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  return () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
    target.style.transform = '';
    target.style.transition = '';
    glare?.remove();
  };
}

/** Counts a number up from 0 when its element scrolls into view. */
export function countUp(gsap, el, { trigger = el, duration = 1.4, start = 'top 85%' } = {}) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const decimals = (el.dataset.count.split('.')[1] || '').length;
  const state = { v: 0 };
  el.textContent = (0).toFixed(decimals);
  gsap.to(state, {
    v: target,
    duration,
    ease: 'power2.out',
    scrollTrigger: { trigger, start, once: true },
    onUpdate: () => { el.textContent = state.v.toFixed(decimals); },
  });
}
