export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const releaseAnimation = (element: Element, delay: number) =>
  window.setTimeout(() => {
    if (element instanceof HTMLElement) element.style.animation = 'none';
  }, delay);

export function initEngineMotion() {
  if (prefersReducedMotion()) return () => {};

  const timeouts: number[] = [];
  document.querySelectorAll('[data-intro]').forEach((element) => {
    timeouts.push(releaseAnimation(element, 900));
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add('is-revealed');
        timeouts.push(releaseAnimation(entry.target, 800));
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }
  );

  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));

  return () => {
    observer.disconnect();
    timeouts.forEach((timeout) => window.clearTimeout(timeout));
  };
}
