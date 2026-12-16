"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Vector2, type ShaderMaterial } from "three";
import { site } from "@/config/site";
import { fragmentShader, vertexShader } from "@/shaders/black-hole";

type Props = {
  appearance: "full" | "light";
  root: RefObject<HTMLDivElement | null>;
  bass: RefObject<number>;
};

function Scene({
  appearance,
  root,
  bass,
  onFrame,
  onLost,
}: Props & { onFrame: () => void; onLost: () => void }) {
  const { gl, size, setDpr } = useThree();
  const material = useRef<ShaderMaterial>(null);
  const pointer = useRef(new Vector2());
  const time = useRef(0);
  const samples = useRef({ elapsed: 0, frames: 0, low: false });
  const drewFrame = useRef(false);
  const low = appearance === "light";
  const uniforms = useMemo(
    () => ({
      uPointer: { value: new Vector2() },
      uTime: { value: 0 },
      uAspect: { value: 1.5 },
      uScroll: { value: 0 },
      uQuality: { value: 1 },
      uParticles: { value: site.features.particles ? 1 : 0 },
      uBass: { value: 0 },
    }),
    [],
  );

  useEffect(() => {
    const canvas = gl.domElement;
    const lose = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const rect = root.current?.getBoundingClientRect();
      if (!rect) return;
      pointer.current.set(
        Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2)),
        Math.max(-1, Math.min(1, -((event.clientY - rect.top) / rect.height - 0.5) * 2)),
      );
    }
    const reset = () => pointer.current.set(0, 0);
    canvas.addEventListener("webglcontextlost", lose);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      canvas.removeEventListener("webglcontextlost", lose);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, [gl, onLost, root]);

  useFrame((_, delta) => {
    if (!material.current) return;
    if (!drewFrame.current) {
      drewFrame.current = true;
      onFrame();
    }
    time.current += Math.min(delta, 0.05);
    const frameUniforms = material.current.uniforms as typeof uniforms;
    frameUniforms.uAspect.value = size.width / Math.max(size.height, 1);
    frameUniforms.uTime.value = time.current;
    frameUniforms.uQuality.value = low || samples.current.low ? 0 : 1;
    frameUniforms.uPointer.value.lerp(pointer.current, Math.min(delta * 4, 1));
    const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
    frameUniforms.uScroll.value = scroll;
    const level = frameUniforms.uBass.value;
    const target = bass.current;
    const response = target > level ? 13 : 5;
    frameUniforms.uBass.value = level + (target - level) * (1 - Math.exp(-delta * response));

    const sample = samples.current;
    if (sample.low || delta >= 0.25 || time.current < 0.35) return;
    sample.elapsed += delta;
    sample.frames += 1;
    if (sample.elapsed < 1.6) return;
    if (sample.frames / sample.elapsed < 35) {
      sample.low = true;
      setDpr(Math.min(window.devicePixelRatio, low ? 0.85 : 1));
    }
    sample.elapsed = 0;
    sample.frames = 0;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function BlackHoleCanvas({
  active,
  appearance,
  root,
  bass,
}: Props & { active: boolean }) {
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const show = useCallback(() => setReady(true), []);
  const hide = useCallback(() => setLost(true), []);
  if (lost) return null;

  return (
    <div
      className={`black-hole-canvas${ready ? " is-ready" : ""}`}
      data-graphics={ready ? "active" : "loading"}
      aria-hidden="true"
    >
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, appearance === "light" ? 1.25 : 1.65]}
        gl={{ alpha: false, antialias: false, powerPreference: "low-power" }}
      >
        <Scene appearance={appearance} root={root} bass={bass} onFrame={show} onLost={hide} />
      </Canvas>
    </div>
  );
}
