"use client";

import { useEffect, useRef } from "react";

export function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cursor.current;
    if (!element) return;
    let x = 0;
    let y = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let frame = 0;
    let visible = false;

    function draw() {
      frame = 0;
      x += (targetX - x) * 0.29;
      y += (targetY - y) * 0.29;
      if (!element) return;
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      element.style.setProperty("--pointer-x", `${pointerX - x}px`);
      element.style.setProperty("--pointer-y", `${pointerY - y}px`);
      element.classList.add("is-visible");
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.15) frame = requestAnimationFrame(draw);
    }

    function hide() {
      visible = false;
      element?.classList.remove("is-visible");
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") {
        hide();
        return;
      }
      if (!element) return;
      const target = event.target;
      const interactive = target instanceof Element && target.closest("a, button");
      const native =
        target instanceof Element &&
        target.closest("input, textarea, select, dialog, [data-native-cursor]");
      if (native) {
        hide();
        return;
      }
      const rect = interactive ? interactive.getBoundingClientRect() : null;
      pointerX = event.clientX;
      pointerY = event.clientY;
      targetX = pointerX + (rect ? (rect.left + rect.width / 2 - pointerX) * 0.1 : 0);
      targetY = pointerY + (rect ? (rect.top + rect.height / 2 - pointerY) * 0.1 : 0);
      if (!visible) {
        x = targetX;
        y = targetY;
        visible = true;
      }
      element.classList.toggle("over-control", Boolean(interactive));
      if (!frame) frame = requestAnimationFrame(draw);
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

  return (
    <div className="custom-cursor" ref={cursor} aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}
