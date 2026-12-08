import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { SCROLL_CHAPTERS } from '../data/pizzas';
import { clamp01, scrollState, setActiveChapter } from '../store/scrollStore';

export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    const updateProgress = (scrollPos: number, velocity = 0) => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = clamp01(scrollPos / maxScroll);
      scrollState.progress = progress;
      scrollState.velocity = velocity;

      // Determine active story chapter
      let chapterIdx = 0;
      for (let i = 0; i < SCROLL_CHAPTERS.length; i++) {
        const [start, end] = SCROLL_CHAPTERS[i].range;
        if (progress >= start && (progress < end || i === SCROLL_CHAPTERS.length - 1)) {
          chapterIdx = i;
          break;
        }
      }
      setActiveChapter(chapterIdx);
    };

    lenis.on('scroll', (e: Lenis) => {
      updateProgress(e.scroll, e.velocity);
    });

    updateProgress(window.scrollY, 0);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const handlePointerMove = (ev: PointerEvent) => {
      scrollState.pointerX = (ev.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = -((ev.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      lenis.resize();
      updateProgress(window.scrollY, 0);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToTarget = useCallback((selectorOrId: string) => {
    const target = selectorOrId.startsWith('#') ? selectorOrId : `#${selectorOrId}`;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: -24,
        duration: 1.5,
      });
    } else {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return { scrollToTarget, lenisRef };
}
