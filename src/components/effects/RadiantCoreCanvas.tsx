"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  DoubleSide,
  type Group,
  IcosahedronGeometry,
  type ShaderMaterial,
  Vector2,
  Vector3,
  WireframeGeometry,
  type Mesh,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { crystalGeometry, particleGeometry } from "./radiantGeometry";
import { damp, spring, type RadiantInput, type RadiantPhase } from "./radiantMotion";
import {
  crystalVertex, crystalFragment, shellVertex, shellFragment,
  particleVertex, particleFragment, pulseVertex, pulseFragment,
} from "./radiantShaders";

type CoreProps = {
  active: boolean;
  compact: boolean;
  bass: RefObject<number>;
  input: RefObject<RadiantInput>;
  onReady: () => void;
  onLost: () => void;
};

function SoftBloom({ low }: { low: boolean }) {
  const { gl, scene, camera, size, viewport } = useThree();
  const pipeline = useRef<EffectComposer | null>(null);

  useEffect(() => {
    if (!gl.extensions.has("EXT_color_buffer_float")) return;
    const composer = new EffectComposer(gl);
    const render = new RenderPass(scene, camera);
    const bloom = new UnrealBloomPass(new Vector2(1, 1), .36, .58, .84);
    const output = new OutputPass();
    composer.addPass(render);
    composer.addPass(bloom);
    composer.addPass(output);
    pipeline.current = composer;
    return () => {
      pipeline.current = null;
      render.dispose();
      bloom.dispose();
      output.dispose();
      composer.dispose();
    };
  }, [gl, scene, camera]);

  useEffect(() => {
    pipeline.current?.setPixelRatio(Math.min(viewport.dpr, low ? .85 : 1.25));
    pipeline.current?.setSize(size.width, size.height);
  }, [low, size.width, size.height, viewport.dpr]);

  useFrame((_, delta) => {
    if (pipeline.current) pipeline.current.render(delta);
    else gl.render(scene, camera);
  }, 1);
  return null;
}

function Scene({
  bass,
  input,
  compact,
  onReady,
  onLost,
  onPhase,
}: Omit<CoreProps, "active"> & { onPhase: (phase: RadiantPhase) => void }) {
  const { gl, setDpr, viewport } = useThree();
  const [adaptiveLow, setAdaptiveLow] = useState(false);
  const low = compact || adaptiveLow;
  const model = useRef<Group>(null);
  const rotatingShell = useRef<Group>(null);
  const crystal = useRef<Mesh>(null);
  const wave = useRef<Mesh>(null);
  const crystalMaterial = useRef<ShaderMaterial>(null);
  const wireMaterial = useRef<ShaderMaterial>(null);
  const particleMaterial = useRef<ShaderMaterial>(null);
  const waveMaterial = useRef<ShaderMaterial>(null);
  const runtime = useRef({
    time: 0, spin: 0, hover: 0, energy: 0, scroll: 0,
    tiltX: { position: 0, velocity: 0 }, tiltY: { position: 0, velocity: 0 },
    pointer: new Vector3(0, 0, 1), target: new Vector3(0, 0, 1),
    pulse: 0, pulseAt: -2, phase: "IDLE" as RadiantPhase,
    yaw: 0, pitch: 0, lastYaw: 0, lastPitch: 0, yawSpeed: 0, pitchSpeed: 0, dragging: false,
    sampleTime: 0, samples: 0, ready: false,
  });
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uEnergy: { value: 0 },
    uHover: { value: 0 },
    uBurst: { value: 0 },
    uCompression: { value: 0 },
    uDpr: { value: 1 },
    uPulseOpacity: { value: 0 },
    uPointer: { value: new Vector3(0, 0, 1) },
  }), []);
  const facets = useMemo(() => crystalGeometry(), []);
  const wires = useMemo(() => {
    const ico = new IcosahedronGeometry(1.76, 2);
    const result = new WireframeGeometry(ico);
    ico.dispose();
    return result;
  }, []);
  const particles = useMemo(() => particleGeometry(low ? 34 : 78), [low]);

  useEffect(() => () => facets.dispose(), [facets]);
  useEffect(() => () => wires.dispose(), [wires]);
  useEffect(() => () => particles.dispose(), [particles]);
  useEffect(() => setDpr(Math.min(window.devicePixelRatio || 1, low ? 1.05 : 1.5)), [low, setDpr]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lose = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener("webglcontextlost", lose);
    return () => canvas.removeEventListener("webglcontextlost", lose);
  }, [gl, onLost]);

  useFrame((_, frameDelta) => {
    const state = runtime.current;
    const interaction = input.current;
    const delta = Math.min(frameDelta, .045);
    state.time += delta;
    if (!state.ready) {
      state.ready = true;
      onReady();
    }

    if (!low && state.time > 1 && frameDelta < .2) {
      state.sampleTime += frameDelta;
      state.samples += 1;
      if (state.sampleTime > 1.6) {
        if (state.samples / state.sampleTime < 43) setAdaptiveLow(true);
        state.sampleTime = 0;
        state.samples = 0;
      }
    }

    if (interaction.pulse !== state.pulse) {
      state.pulse = interaction.pulse;
      state.pulseAt = state.time;
    }
    const age = state.time - state.pulseAt;
    const phase: RadiantPhase = interaction.dragging ? "DRAG"
      : age < .9 ? "PULSE"
      : age < 1.6 ? "RECOVERY"
      : interaction.hovered ? "HOVER" : "IDLE";
    if (phase !== state.phase) {
      state.phase = phase;
      onPhase(phase);
    }

    const compression = age < .18 ? Math.sin(Math.PI * age / .18) : 0;
    const waveProgress = Math.max(0, Math.min(1, (age - .11) / 1.15));
    const burst = age < .11 ? 0 : Math.sin(waveProgress * Math.PI) * (1 - waveProgress * .52);
    const followsPointer = interaction.hovered && !interaction.dragging;
    state.hover = damp(state.hover, followsPointer ? 1 : 0, 4.8, delta);
    state.energy = damp(state.energy, .16 + .42 * state.hover + bass.current * .3, 4.6, delta);
    state.scroll = damp(state.scroll, Math.min(1, Math.max(0, window.scrollY / window.innerHeight)), 5, delta);
    state.target.set(followsPointer ? interaction.x * 1.3 : 0, followsPointer ? interaction.y * 1.3 : 0, .92).normalize();
    state.pointer.lerp(state.target, 1 - Math.exp(-delta * 6)).normalize();

    state.yaw += interaction.yaw - state.lastYaw;
    state.pitch += interaction.pitch - state.lastPitch;
    state.lastYaw = interaction.yaw;
    state.lastPitch = interaction.pitch;
    if (interaction.dragging || state.dragging) {
      state.yawSpeed = interaction.yawSpeed;
      state.pitchSpeed = interaction.pitchSpeed;
    }
    state.dragging = interaction.dragging;
    if (!state.dragging) {
      const decay = Math.exp(-6 * delta);
      state.yaw += state.yawSpeed * (1 - decay) / 6;
      state.pitch += state.pitchSpeed * (1 - decay) / 6;
      state.yawSpeed *= decay;
      state.pitchSpeed *= decay;
    }
    state.tiltX = spring(state.tiltX.position, state.tiltX.velocity, followsPointer ? -interaction.y * .25 : 0, delta);
    state.tiltY = spring(state.tiltY.position, state.tiltY.velocity, followsPointer ? interaction.x * .3 : 0, delta);
    if (model.current) {
      model.current.rotation.set(state.pitch + state.tiltX.position + state.scroll * .15,
        state.yaw + state.tiltY.position + state.scroll * .42, -.09);
      model.current.scale.setScalar(1 - state.scroll * .1);
    }
    state.spin += delta * (.095 + state.hover * .22 + burst * .10);
    if (rotatingShell.current) rotatingShell.current.rotation.set(.31 + Math.sin(state.spin * .65) * .18, state.spin, state.spin * .38);
    if (crystal.current) crystal.current.rotation.set(.1 + Math.sin(state.time * .46) * .09, -state.spin * .85, .12);
    if (wave.current) {
      wave.current.visible = age >= .11 && waveProgress < 1;
      wave.current.scale.setScalar(.48 + Math.pow(waveProgress, .78) * 1.72);
    }

    for (const material of [crystalMaterial.current, wireMaterial.current, particleMaterial.current, waveMaterial.current]) {
      if (!material || !material.uniforms.uTime) continue;
      const values = material.uniforms;
      values.uTime.value = state.time;
      values.uEnergy.value = state.energy;
      values.uHover.value = state.hover;
      values.uBurst.value = burst;
      values.uCompression.value = compression;
      values.uDpr.value = viewport.dpr;
      values.uPulseOpacity.value = .61 * Math.sin(waveProgress * Math.PI) * (1 - waveProgress);
      values.uPointer.value.copy(state.pointer);
    }
  });

  return (
    <>
      <group ref={model}>
        <mesh ref={crystal} geometry={facets}>
          <shaderMaterial ref={crystalMaterial} uniforms={uniforms} vertexShader={crystalVertex} fragmentShader={crystalFragment} />
        </mesh>
        <group ref={rotatingShell}>
          <lineSegments geometry={wires}>
            <shaderMaterial
              ref={wireMaterial} uniforms={uniforms} vertexShader={shellVertex} fragmentShader={shellFragment}
              transparent depthWrite={false}
            />
          </lineSegments>
        </group>
        <points geometry={particles} frustumCulled={false} renderOrder={2}>
          <shaderMaterial
            ref={particleMaterial} uniforms={uniforms} vertexShader={particleVertex} fragmentShader={particleFragment}
            transparent depthWrite={false} blending={AdditiveBlending}
          />
        </points>
        <mesh ref={wave} visible={false} renderOrder={3}>
          <sphereGeometry args={[1, 44, 30]} />
          <shaderMaterial
            ref={waveMaterial} uniforms={uniforms} vertexShader={pulseVertex} fragmentShader={pulseFragment}
            transparent depthWrite={false} blending={AdditiveBlending} side={DoubleSide}
          />
        </mesh>
      </group>
      <SoftBloom low={low} />
    </>
  );
}

export default function RadiantCoreCanvas({ active, compact, bass, input, onReady, onLost }: CoreProps) {
  const root = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);
  const show = useCallback(() => {
    setRendered(true);
    onReady();
  }, [onReady]);
  const phase = useCallback((value: RadiantPhase) => {
    if (root.current) root.current.dataset.phase = value;
  }, []);

  return (
    <div ref={root} className="radiant-canvas" data-graphics={rendered ? "active" : "loading"} data-phase="IDLE" aria-hidden="true">
      <Canvas
        frameloop={active ? "always" : "never"}
        camera={{ fov: 40, position: [0, 0, 6.55] }}
        dpr={[1, 1.5]}
        gl={{ alpha: false, antialias: false, powerPreference: "low-power", toneMapping: ACESFilmicToneMapping }}
      >
        <Scene compact={compact} bass={bass} input={input} onReady={show} onLost={onLost} onPhase={phase} />
      </Canvas>
    </div>
  );
}
