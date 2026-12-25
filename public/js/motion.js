const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion = reducedMotion
  ? null
  : await import('/vendor/motion/index.mjs').catch(() => null);

export function animateEntrance(element, delay = 0) {
  if (!motion || !element) return;

  motion.animate(
    element,
    { opacity: [0, 1], y: [8, 0] },
    { duration: 0.22, delay: Math.min(delay, 0.3), ease: 'easeOut' }
  );
}
