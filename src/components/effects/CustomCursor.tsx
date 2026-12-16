"use client";

import { useEffect, useRef } from "react";

export function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cursor.current;
    if (!element) return;

    function hide() {
      element?.classList.remove("is-visible");
    }

    function move(event: PointerEvent) {
      const target = event.target;
      if (
        event.pointerType !== "mouse" ||
        !(target instanceof Element) ||
        target.closest("input, textarea, select, dialog, [data-native-cursor]")
      ) {
        hide();
        return;
      }

      if (!element) return;
      element.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      element.classList.toggle("over-control", Boolean(target.closest("a, button")));
      element.classList.add("is-visible");
    }

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return <div className="custom-cursor" ref={cursor} aria-hidden="true" />;
}
