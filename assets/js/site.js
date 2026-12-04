const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const yearElement = document.getElementById('year');
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

/* Scroll progress ---------------------------------------------------------- */

const progress = document.getElementById('progress');

if (progress) {
  let scheduled = false;

  const paint = () => {
    scheduled = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    progress.style.transform = `scaleX(${ratio})`;
  };

  const onScroll = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(paint);
  };

  paint();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

/* Scroll reveal ------------------------------------------------------------ */

const targets = document.querySelectorAll('.reveal');

if (targets.length) {
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '-8% 0px' });

    targets.forEach((el) => observer.observe(el));
  }
}
