'use client';

import { useEffect, useRef } from 'react';

export default function ScrollMotionRuntime() {
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let observer: IntersectionObserver | null = null;

    if (!reducedMotion && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer?.unobserve(entry.target);
        });
      }, { threshold: 0.01, rootMargin: '0px 0px -24px 0px' });
    }

    const reveal = (node: Element) => {
      if (!(node instanceof HTMLElement) || !node.matches('.zip-reveal') || node.classList.contains('is-visible')) return;
      if (!observer) {
        node.classList.add('is-visible');
        return;
      }

      // React can replace classes after a timeline click. Reveal immediately when
      // that rerendered step is already on screen; otherwise wait for scrolling.
      const bounds = node.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) {
        node.classList.add('is-visible');
        observer.unobserve(node);
      } else {
        observer.observe(node);
      }
    };
    const revealTree = (node: Node) => {
      if (!(node instanceof Element)) return;
      reveal(node);
      node.querySelectorAll('.zip-reveal').forEach(reveal);
    };

    root.classList.add('zip-motion-ready');
    document.querySelectorAll('.zip-reveal').forEach(reveal);
    const mutations = new MutationObserver((records) => records.forEach((record) => {
      if (record.type === 'attributes') {
        if (record.target instanceof Element) reveal(record.target);
        return;
      }
      record.addedNodes.forEach(revealTree);
    }));
    mutations.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });

    let frame = 0;
    const updateProgress = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        document.querySelectorAll<HTMLElement>('.zip-reveal:not(.is-visible)').forEach((node) => reveal(node));
        const range = document.documentElement.scrollHeight - window.innerHeight;
        progressRef.current?.style.setProperty('transform', `scaleX(${range > 0 ? Math.min(1, window.scrollY / range) : 0})`);
      });
    };
    const tiltCards = Array.from(document.querySelectorAll<HTMLElement>('.zip-tilt'));
    const onTilt = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reducedMotion) return;
      const card = event.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--tilt-x', `${-y * 5}deg`);
      card.style.setProperty('--tilt-y', `${x * 7}deg`);
    };
    const offTilt = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement;
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    };
    tiltCards.forEach((card) => {
      card.addEventListener('pointermove', onTilt);
      card.addEventListener('pointerleave', offTilt);
    });

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      mutations.disconnect();
      observer?.disconnect();
      root.classList.remove('zip-motion-ready');
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      tiltCards.forEach((card) => {
        card.removeEventListener('pointermove', onTilt);
        card.removeEventListener('pointerleave', offTilt);
      });
    };
  }, []);

  return <div className="zip-progress zip-route-progress" aria-hidden="true"><span ref={progressRef} /></div>;
}
