'use client';
import { useEffect } from 'react';

// Landing-only motion layer. Works on data attributes rendered by the server Landing component,
// so the page stays readable without JS and when the user prefers reduced motion.
export function LandingFx() {
 useEffect(() => {
  const root = document.querySelector<HTMLElement>('.ll');
  if (!root) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('fx-ready');
  const cleanups: (() => void)[] = [];

  // Header: solid after the hero starts scrolling away.
  const header = root.querySelector<HTMLElement>('.ll-nav');
  const onScroll = () => {
   const y = window.scrollY;
   header?.classList.toggle('scrolled', y > 40);
   root.style.setProperty('--scroll', String(Math.min(y / window.innerHeight, 1.5)));
   const bar = root.querySelector<HTMLElement>('.ll-progress');
   if (bar) { const max = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`; }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  cleanups.push(() => window.removeEventListener('scroll', onScroll));

  // Scroll reveal.
  const items = root.querySelectorAll<HTMLElement>('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) items.forEach(el => el.classList.add('in'));
  else {
   const io = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
   items.forEach(el => io.observe(el));
   cleanups.push(() => io.disconnect());
  }

  // Count-up numbers.
  const counters = root.querySelectorAll<HTMLElement>('[data-count]');
  const runCount = (el: HTMLElement) => {
   const target = Number(el.dataset.count); if (reduce) { el.textContent = String(target); return; }
   const start = performance.now();
   const step = (now: number) => { const p = Math.min((now - start) / 1400, 1); el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
   requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
   const co = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { runCount(entry.target as HTMLElement); co.unobserve(entry.target); } }), { threshold: 0.6 });
   counters.forEach(el => co.observe(el));
   cleanups.push(() => co.disconnect());
  } else counters.forEach(runCount);

  if (reduce || !window.matchMedia('(pointer: fine)').matches) return () => cleanups.forEach(f => f());

  // Hero: pointer parallax + glow.
  const hero = root.querySelector<HTMLElement>('.ll-hero');
  let frame = 0;
  const onMove = (e: PointerEvent) => {
   if (!hero) return;
   cancelAnimationFrame(frame);
   frame = requestAnimationFrame(() => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    hero.style.setProperty('--mx', x.toFixed(3)); hero.style.setProperty('--my', y.toFixed(3));
    hero.style.setProperty('--gx', `${e.clientX - r.left}px`); hero.style.setProperty('--gy', `${e.clientY - r.top}px`);
   });
  };
  hero?.addEventListener('pointermove', onMove);
  cleanups.push(() => { hero?.removeEventListener('pointermove', onMove); cancelAnimationFrame(frame); });

  // 3D tilt cards.
  root.querySelectorAll<HTMLElement>('[data-tilt]').forEach(card => {
   const move = (e: PointerEvent) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
    card.style.setProperty('--lx', `${(x + 0.5) * 100}%`); card.style.setProperty('--ly', `${(y + 0.5) * 100}%`);
   };
   const leave = () => { card.style.transform = ''; };
   card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
   cleanups.push(() => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); });
  });

  // Magnetic buttons.
  root.querySelectorAll<HTMLElement>('[data-magnet]').forEach(btn => {
   const move = (e: PointerEvent) => { const r = btn.getBoundingClientRect(); btn.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 8}px, ${((e.clientY - r.top) / r.height - 0.5) * 8}px)`; };
   const leave = () => { btn.style.transform = ''; };
   btn.addEventListener('pointermove', move); btn.addEventListener('pointerleave', leave);
   cleanups.push(() => { btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerleave', leave); });
  });

  return () => cleanups.forEach(f => f());
 }, []);
 return null;
}
