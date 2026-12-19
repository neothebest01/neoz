"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useMedia } from "@/hooks/useMedia";
import { createRadiantInput } from "./radiantMotion";

const CoreCanvas = dynamic(() => import("./RadiantCoreCanvas"), { ssr: false });

class GraphicsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function pointerCoordinates(event: PointerEvent<HTMLButtonElement>) {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  return {
    x: ((event.clientX - left) / width - .5) * 2,
    y: (.5 - (event.clientY - top) / height) * 2,
    width,
    height,
  };
}

type Gesture = {
  id: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
  time: number;
};

export function RadiantCore({
  still,
  label,
  bass,
}: {
  still: boolean;
  label: string;
  bass: React.RefObject<number>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef(createRadiantInput());
  const gesture = useRef<Gesture | null>(null);
  const compact = useMedia("(max-width: 820px), (pointer: coarse)");
  const [visible, setVisible] = useState(false);
  const [supported, setSupported] = useState(false);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const markLost = useCallback(() => setLost(true), []);

  useEffect(() => {
    if (still) return;
    const node = root.current;
    if (!node) return;
    const probe = requestAnimationFrame(() => {
      const context = document.createElement("canvas").getContext("webgl2");
      setSupported(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    });

    let inViewport = false;
    const sync = () => setVisible(inViewport && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(probe);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      gesture.current = null;
      input.current = createRadiantInput();
    };
  }, [still]);

  function move(event: PointerEvent<HTMLButtonElement>) {
    const position = pointerCoordinates(event);
    const motion = input.current;
    motion.x = position.x;
    motion.y = position.y;
    motion.hovered = event.pointerType !== "touch" && Math.hypot(position.x, position.y) < .84;

    const last = gesture.current;
    if (!last || last.id !== event.pointerId) return;
    if (!motion.dragging && Math.hypot(event.clientX - last.originX, event.clientY - last.originY) < 6) return;
    motion.dragging = true;
    const yaw = (event.clientX - last.x) * 2 * Math.PI / position.width;
    const pitch = (event.clientY - last.y) * 2 * Math.PI / position.height;
    const elapsed = Math.max((event.timeStamp - last.time) / 1000, .016);
    motion.yaw += yaw;
    motion.pitch += pitch;
    motion.yawSpeed = Math.max(-8, Math.min(8, yaw / elapsed));
    motion.pitchSpeed = Math.max(-8, Math.min(8, pitch / elapsed));
    last.x = event.clientX;
    last.y = event.clientY;
    last.time = event.timeStamp;
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const { x, y } = pointerCoordinates(event);
    if (Math.hypot(x, y) > .84) return;
    const motion = input.current;
    motion.yawSpeed = 0;
    motion.pitchSpeed = 0;
    gesture.current = {
      id: event.pointerId,
      originX: event.clientX,
      originY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finish(event: PointerEvent<HTMLButtonElement>, canceled: boolean) {
    const last = gesture.current;
    if (!last || last.id !== event.pointerId) return;
    const motion = input.current;
    const { x, y } = pointerCoordinates(event);
    if (!canceled && !motion.dragging && Math.hypot(x, y) <= .35) motion.pulse += 1;
    if (canceled || event.timeStamp - last.time > 100) {
      motion.yawSpeed = 0;
      motion.pitchSpeed = 0;
    }
    motion.dragging = false;
    motion.hovered = !canceled && event.pointerType !== "touch" && Math.hypot(x, y) < .84;
    gesture.current = null;
  }

  const interactive = !still && supported && !lost;
  return (
    <div className="radiant-core" ref={root} role="group" aria-label={label}>
      <div className="radiant-still" aria-hidden="true">
        <div className="radiant-still-shell" />
        <div className="radiant-still-crystal" />
      </div>
      {interactive && (
        <GraphicsBoundary>
          <CoreCanvas
            active={visible}
            compact={compact}
            bass={bass}
            input={input}
            onReady={markReady}
            onLost={markLost}
          />
        </GraphicsBoundary>
      )}
      {interactive && ready && (
        <button
          type="button"
          className="radiant-control"
          aria-label={label}
          onPointerDown={begin}
          onPointerMove={move}
          onPointerUp={(event) => finish(event, false)}
          onPointerCancel={(event) => finish(event, true)}
          onLostPointerCapture={(event) => finish(event, true)}
          onPointerLeave={() => { input.current.hovered = false; }}
          onClick={(event) => { if (event.detail === 0) input.current.pulse += 1; }}
        />
      )}
    </div>
  );
}
