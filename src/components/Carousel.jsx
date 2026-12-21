import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function getNearestSlideIndex(track, slideEls, align = 'center') {
  if (!track || slideEls.length === 0) return 0;
  const trackRect = track.getBoundingClientRect();
  const trackAnchor =
    align === 'start' ? trackRect.left + 8 : trackRect.left + trackRect.width / 2;

  let bestIndex = 0;
  let bestDist = Infinity;

  slideEls.forEach((slide, idx) => {
    const rect = slide.getBoundingClientRect();
    const slideAnchor = align === 'start' ? rect.left : rect.left + rect.width / 2;
    const dist = Math.abs(slideAnchor - trackAnchor);
    if (dist < bestDist) {
      bestDist = dist;
      bestIndex = idx;
    }
  });

  return bestIndex;
}

function getSlideScrollLeft(track, slide, align = 'center') {
  const trackRect = track.getBoundingClientRect();
  const slideRect = slide.getBoundingClientRect();
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

  let target;
  if (align === 'start') {
    target = track.scrollLeft + (slideRect.left - trackRect.left);
  } else {
    target =
      track.scrollLeft +
      (slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2));
  }

  return Math.max(0, Math.min(maxScroll, target));
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Carousel({
  label,
  slides,
  variant = 'full',
  className = '',
  showCounter = true,
}) {
  const total = slides.length;
  const isPeekGrid = variant === 'peek-mobile-grid-desktop';
  const align = isPeekGrid ? 'start' : 'center';

  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [settledIndex, setSettledIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const activeIndexRef = useRef(0);
  const settledIndexRef = useRef(0);
  const pendingTargetRef = useRef(null);
  const pendingStartScrollRef = useRef(null);
  const userInteractedRef = useRef(false);
  const rafIdRef = useRef(0);
  const fallbackTimerRef = useRef(0);

  const syncMarkers = useCallback((idx) => {
    if (activeIndexRef.current !== idx) {
      activeIndexRef.current = idx;
      setActiveIndex(idx);
    }
  }, []);

  const redirectFocusIfNeeded = useCallback((nextIdx) => {
    if (typeof document === 'undefined') return;
    const focused = document.activeElement;
    if (nextIdx === 0 && focused === prevBtnRef.current && nextBtnRef.current) {
      nextBtnRef.current.focus();
    } else if (nextIdx === total - 1 && focused === nextBtnRef.current && prevBtnRef.current) {
      prevBtnRef.current.focus();
    }
  }, [total]);

  const handleSettle = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const currentScroll = track.scrollLeft;

    // Ignora un settle que llega en la posición exacta de inicio antes de que el scroll pedido arranque
    if (
      pendingTargetRef.current !== null &&
      pendingStartScrollRef.current !== null &&
      Math.abs(currentScroll - pendingStartScrollRef.current) < 2 &&
      activeIndexRef.current !== pendingTargetRef.current
    ) {
      return;
    }

    const slideEls = slideRefs.current.filter(Boolean);
    const computedIdx =
      pendingTargetRef.current !== null
        ? pendingTargetRef.current
        : getNearestSlideIndex(track, slideEls, align);

    pendingTargetRef.current = null;
    pendingStartScrollRef.current = null;

    syncMarkers(computedIdx);

    if (settledIndexRef.current !== computedIdx) {
      settledIndexRef.current = computedIdx;
      setSettledIndex(computedIdx);
      redirectFocusIfNeeded(computedIdx);
      if (userInteractedRef.current) {
        const slideTitle = slides[computedIdx]?.title;
        setAnnouncement(
          slideTitle
            ? `Diapositiva ${computedIdx + 1} de ${total}: ${slideTitle}`
            : `Diapositiva ${computedIdx + 1} de ${total}`
        );
      }
    }
  }, [align, redirectFocusIfNeeded, slides, syncMarkers, total]);

  const scrollToSlide = useCallback(
    (targetIdx) => {
      const track = trackRef.current;
      const clamped = Math.max(0, Math.min(total - 1, targetIdx));
      const slide = slideRefs.current[clamped];
      if (!track || !slide) return;

      userInteractedRef.current = true;
      pendingTargetRef.current = clamped;
      pendingStartScrollRef.current = track.scrollLeft;
      syncMarkers(clamped);

      const left = getSlideScrollLeft(track, slide, align);
      const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
      track.scrollTo({ left, behavior });

      if (behavior === 'auto' || Math.abs(left - track.scrollLeft) < 2) {
        handleSettle();
      }
    },
    [align, handleSettle, syncMarkers, total]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return undefined;

    const hasScrollEnd = 'onscrollend' in window;

    const onScroll = () => {
      if (pendingTargetRef.current === null && !rafIdRef.current) {
        rafIdRef.current = window.requestAnimationFrame(() => {
          rafIdRef.current = 0;
          const slideEls = slideRefs.current.filter(Boolean);
          const nearest = getNearestSlideIndex(track, slideEls, align);
          syncMarkers(nearest);
        });
      }

      if (!hasScrollEnd) {
        if (fallbackTimerRef.current) {
          window.clearTimeout(fallbackTimerRef.current);
        }
        fallbackTimerRef.current = window.setTimeout(() => {
          fallbackTimerRef.current = 0;
          handleSettle();
        }, 140);
      }
    };

    const onScrollEnd = () => {
      handleSettle();
    };

    const onPointerOrKey = () => {
      userInteractedRef.current = true;
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    track.addEventListener('pointerdown', onPointerOrKey, { passive: true });
    track.addEventListener('wheel', onPointerOrKey, { passive: true });
    track.addEventListener('keydown', onPointerOrKey);
    if (hasScrollEnd) {
      track.addEventListener('scrollend', onScrollEnd, { passive: true });
    }

    return () => {
      track.removeEventListener('scroll', onScroll);
      track.removeEventListener('pointerdown', onPointerOrKey);
      track.removeEventListener('wheel', onPointerOrKey);
      track.removeEventListener('keydown', onPointerOrKey);
      if (hasScrollEnd) {
        track.removeEventListener('scrollend', onScrollEnd);
      }
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (fallbackTimerRef.current) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, [align, handleSettle, syncMarkers]);

  const handleStep = (delta) => {
    const base = pendingTargetRef.current !== null ? pendingTargetRef.current : activeIndexRef.current;
    scrollToSlide(base + delta);
  };

  const isPrevDisabled = settledIndex <= 0 && activeIndex <= 0;
  const isNextDisabled = settledIndex >= total - 1 && activeIndex >= total - 1;
  const paddedCurrent = String(activeIndex + 1).padStart(2, '0');
  const paddedTotal = String(total).padStart(2, '0');

  const controlsHiddenClass = isPeekGrid ? 'md:hidden' : '';

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={`relative ${className}`}
    >
      {/* Controles nativos antes del track en orden DOM */}
      <div className={`mb-4 flex items-center justify-between gap-3 ${controlsHiddenClass}`}>
        <div className="flex items-center gap-2">
          <button
            ref={prevBtnRef}
            type="button"
            disabled={isPrevDisabled}
            aria-label="Diapositiva anterior"
            onClick={() => handleStep(-1)}
            className="carousel-control"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            ref={nextBtnRef}
            type="button"
            disabled={isNextDisabled}
            aria-label="Siguiente diapositiva"
            onClick={() => handleStep(1)}
            className="carousel-control"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {showCounter && (
          <p className="font-mono text-xs font-medium text-sky/90" aria-hidden="true">
            <span className="text-teal">{paddedCurrent}</span> / {paddedTotal}
          </p>
        )}
      </div>

      {/* Track nativo scrollable con CSS Scroll Snap */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Diapositivas"
        className={
          isPeekGrid
            ? 'carousel-track carousel-track--peek carousel-scrollbar-hidden'
            : 'carousel-track carousel-track--full carousel-scrollbar-hidden'
        }
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            ref={(node) => {
              slideRefs.current[index] = node;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${total}${slide.title ? `: ${slide.title}` : ''}`}
            className={isPeekGrid ? 'carousel-slide carousel-slide--peek' : 'carousel-slide carousel-slide--full'}
          >
            {slide.content}
          </div>
        ))}
      </div>

      {/* Estado polite para lectores de pantalla (vacío al cargar) */}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Marcadores con forma y ancho diferenciados (WCAG 1.4.1) */}
      <nav
        aria-label={`Elegir diapositiva de ${label}`}
        className={`mt-4 flex flex-wrap items-center justify-center gap-1.5 ${controlsHiddenClass}`}
      >
        {slides.map((slide, index) => {
          const isCurrent = activeIndex === index;
          return (
            <button
              key={slide.id}
              type="button"
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`Ir a diapositiva ${index + 1}: ${slide.title}`}
              onClick={() => scrollToSlide(index)}
              className="carousel-marker"
            >
              <span
                className={
                  isCurrent ? 'carousel-marker__dot carousel-marker__dot--active' : 'carousel-marker__dot'
                }
                aria-hidden="true"
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
