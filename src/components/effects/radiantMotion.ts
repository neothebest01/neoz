export type RadiantPhase = "IDLE" | "HOVER" | "DRAG" | "PULSE" | "RECOVERY";

export type RadiantInput = {
  x: number;
  y: number;
  hovered: boolean;
  dragging: boolean;
  yaw: number;
  pitch: number;
  yawSpeed: number;
  pitchSpeed: number;
  pulse: number;
};

export function createRadiantInput(): RadiantInput {
  return { x: 0, y: 0, hovered: false, dragging: false, yaw: 0, pitch: 0, yawSpeed: 0, pitchSpeed: 0, pulse: 0 };
}

export function damp(value: number, target: number, rate: number, delta: number) {
  return target + (value - target) * Math.exp(-rate * delta);
}

export function spring(position: number, velocity: number, target: number, delta: number) {
  const offset = position - target;
  const rate = 8;
  const change = velocity + rate * offset;
  const decay = Math.exp(-rate * delta);
  return {
    position: target + (offset + change * delta) * decay,
    velocity: (velocity - rate * change * delta) * decay,
  };
}
