import gsap from "gsap";

export function animateButtonPress(el: HTMLElement | null) {
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap
    .timeline()
    .to(el, {
      scale: 0.92,
      duration: 0.08,
      ease: "power2.in",
    })
    .to(el, {
      scale: 1,
      duration: 0.22,
      ease: "back.out(2)",
    });
}
