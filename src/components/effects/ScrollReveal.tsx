"use client";

import { useEffect } from "react";

export function ScrollReveal({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        for (const element of document.querySelectorAll("[data-reveal], [data-stagger]")) {
          if (element.getBoundingClientRect().top < window.innerHeight) continue;
          const children = element.hasAttribute("data-stagger") ? [...element.children] : [element];
          gsap.from(children, {
            y: 18, opacity: 0, duration: 0.6, stagger: 0.09, ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 96%", once: true },
          });
        }
      });
      dispose = () => context.revert();
    }).catch(() => { /* Content is visible without enhancement. */ });

    return () => { cancelled = true; dispose?.(); };
  }, [enabled]);

  return null;
}
