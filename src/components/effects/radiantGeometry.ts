import { BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, Vector3 } from "three";

function seed(value: number) {
  const wave = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return wave - Math.floor(wave);
}

export function crystalGeometry() {
  const base = new IcosahedronGeometry(.49, 2);
  const vertices = base.attributes.position;
  const positions: number[] = [];
  const tones: number[] = [];
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const tip = new Vector3();

  function facet(first: Vector3, second: Vector3, point: Vector3, tone: number) {
    positions.push(first.x, first.y, first.z, second.x, second.y, second.z, point.x, point.y, point.z);
    tones.push(tone, tone, tone);
  }

  for (let index = 0; index < vertices.count; index += 3) {
    a.fromBufferAttribute(vertices, index);
    b.fromBufferAttribute(vertices, index + 1);
    c.fromBufferAttribute(vertices, index + 2);
    tip.copy(a).multiplyScalar(.64 - seed(index + 13) * .4)
      .addScaledVector(b, .3 + seed(index + 2) * .22)
      .addScaledVector(c, .2)
      .normalize()
      .multiplyScalar(.55 + Math.pow(seed(index), 1.6) * .16);
    facet(a, b, tip, seed(index + 37));
    facet(b, c, tip, seed(index + 83));
    facet(c, a, tip, seed(index + 119));
  }
  base.dispose();

  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(positions, 3))
    .setAttribute("aTone", new Float32BufferAttribute(tones, 1));
}

export function particleGeometry(count: number) {
  const seeds = new Float32Array(count * 4);
  for (let index = 0; index < seeds.length; index++) seeds[index] = seed(index + 181);
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(new Float32Array(count * 3), 3))
    .setAttribute("aSeed", new Float32BufferAttribute(seeds, 4));
}
