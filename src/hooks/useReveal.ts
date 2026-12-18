"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
      if (items.length === 0) return;

      const tween = gsap.from(items, {
        opacity: 0,
        y: 10,
        duration: 0.4,
        stagger: 0.04,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });

      return () => {
        tween.kill();
      };
    });

    return () => media.revert();
  }, []);

  return ref;
}
