import gsap from "gsap";

export function animateButtonSquash(el: HTMLElement | null) {
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.killTweensOf(el);
  gsap.to(el, {
    scaleX: 1.07,
    scaleY: 0.88,
    duration: 0.09,
    ease: "power2.out",
  });
}

export function animateButtonRelease(el: HTMLElement | null) {
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.killTweensOf(el);
  gsap.to(el, {
    scaleX: 1,
    scaleY: 1,
    duration: 0.65,
    ease: "elastic.out(1, 0.45)",
  });
}

export function animateButtonPress(el: HTMLElement | null) {
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.killTweensOf(el);
  gsap
    .timeline()
    .to(el, {
      scaleX: 1.07,
      scaleY: 0.88,
      duration: 0.09,
      ease: "power2.out",
    })
    .to(el, {
      scaleX: 1,
      scaleY: 1,
      duration: 0.65,
      ease: "elastic.out(1, 0.45)",
    });
}
