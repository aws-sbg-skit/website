/**
 * Continuous Auto-Rotating Reviews Carousel
 * Smoothly cycles through all member feedbacks continuously every few seconds,
 * with seamless infinite wrap-around and pause-on-hover/focus.
 */
(function (window, document) {
  'use strict';

  function initReviewsCarousel() {
    const carousel = document.getElementById('reviewsCarousel');
    const track = document.getElementById('reviewsTrack');
    const dotsWrap = document.getElementById('reviewsDots');
    const prevBtn = document.getElementById('reviewsPrev');
    const nextBtn = document.getElementById('reviewsNext');

    if (!carousel || !track) return;

    const originals = Array.from(track.querySelectorAll('.review-card'));
    const total = originals.length;
    if (total <= 1) return;

    // Clone enough leading cards so seamless loop works cleanly on up to 4-col desktop view
    const cloneCount = Math.min(4, total);
    for (let i = 0; i < cloneCount; i++) {
      const clone = originals[i].cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.dataset.clone = 'true';
      track.appendChild(clone);
    }

    let currentIndex = 0;
    let isTransitioning = false;
    let timerId = null;
    const INTERVAL_MS = 5000;

    // Build pagination dots
    const dots = [];
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'reviews-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Show review ${i + 1}`);
        dot.addEventListener('click', () => {
          goTo(i);
          restartAutoPlay();
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    }

    function updateDots() {
      const activeIdx = ((currentIndex % total) + total) % total;
      dots.forEach((d, idx) => d.classList.toggle('active', idx === activeIdx));
    }

    function getStepPx() {
      const firstCard = track.querySelector('.review-card');
      if (!firstCard) return 0;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;
      return firstCard.getBoundingClientRect().width + gap;
    }

    function applyTransform(withTransition) {
      track.style.transition = withTransition
        ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      const offset = currentIndex * getStepPx();
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;
    }

    function goTo(targetIndex) {
      if (isTransitioning) return;
      if (targetIndex < 0) {
        // Jump silently to the duplicate boundary then slide backwards one card
        currentIndex = total;
        applyTransform(false);
        void track.offsetWidth;
        currentIndex = total - 1;
        isTransitioning = true;
        applyTransform(true);
        updateDots();
        return;
      }
      isTransitioning = true;
      currentIndex = targetIndex;
      applyTransform(true);
      updateDots();
    }

    function next() {
      if (isTransitioning) return;
      goTo(currentIndex + 1);
    }

    function prev() {
      if (isTransitioning) return;
      goTo(currentIndex - 1);
    }

    track.addEventListener('transitionend', (e) => {
      if (e.target !== track || e.propertyName !== 'transform') return;
      isTransitioning = false;
      if (currentIndex >= total) {
        currentIndex = 0;
        applyTransform(false);
        void track.offsetWidth;
        updateDots();
      }
    });

    function startAutoPlay() {
      stopAutoPlay();
      timerId = window.setInterval(() => {
        if (!document.hidden) next();
      }, INTERVAL_MS);
    }

    function stopAutoPlay() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function restartAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prev();
        restartAutoPlay();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        next();
        restartAutoPlay();
      });
    }

    // Pause cleanly while reading or focusing
    carousel.addEventListener('mouseenter', stopAutoPlay);
    carousel.addEventListener('mouseleave', startAutoPlay);
    carousel.addEventListener('focusin', stopAutoPlay);
    carousel.addEventListener('focusout', startAutoPlay);

    window.addEventListener('resize', () => {
      applyTransform(false);
    }, { passive: true });

    updateDots();
    applyTransform(false);
    startAutoPlay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReviewsCarousel);
  } else {
    initReviewsCarousel();
  }
})(window, document);
