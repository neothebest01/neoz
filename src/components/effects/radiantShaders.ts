const simplex = `
vec3 gradient(vec3 cell) {
  vec3 hash = vec3(
    dot(cell, vec3(127.1, 311.7, 74.7)),
    dot(cell, vec3(269.5, 183.3, 246.1)),
    dot(cell, vec3(113.5, 271.9, 124.6))
  );
  return 2.0 * fract(sin(hash) * 43758.5453) - 1.0;
}
float simplexNoise(vec3 p) {
  vec3 cell = floor(p + dot(p, vec3(1.0 / 3.0)));
  vec3 a = p - cell + dot(cell, vec3(1.0 / 6.0));
  vec3 rank = step(a.yzx, a);
  vec3 other = 1.0 - rank;
  vec3 first = min(rank, other.zxy);
  vec3 second = max(rank, other.zxy);
  vec3 b = a - first + 1.0 / 6.0;
  vec3 c = a - second + 1.0 / 3.0;
  vec3 d = a - .5;
  vec4 falloff = max(.6 - vec4(dot(a,a), dot(b,b), dot(c,c), dot(d,d)), 0.0);
  vec4 slopes = vec4(dot(gradient(cell), a), dot(gradient(cell + first), b),
    dot(gradient(cell + second), c), dot(gradient(cell + 1.0), d));
  falloff *= falloff;
  return 39.0 * dot(falloff * falloff, slopes);
}
`;

const response = `
uniform float uTime;
uniform float uEnergy;
uniform float uHover;
uniform float uBurst;
uniform vec3 uPointer;
float nearPointer(vec3 direction) {
  return smoothstep(.42, .97, dot(normalize(direction), uPointer)) * uHover;
}
`;

export const crystalVertex = `
${simplex}
${response}
uniform float uCompression;
attribute float aTone;
varying vec3 vView;
varying float vTone;
varying float vLocal;
void main() {
  vec3 normal = normalize(position);
  float tip = smoothstep(.49, .70, length(position));
  vec3 dir = (modelMatrix * vec4(position, 0.0)).xyz;
  float localEnergy = nearPointer(dir);
  float noise = simplexNoise(position * 5.5 + vec3(uTime * .53, uTime * .18, -uTime * .36));
  float expansion = (.042 + tip * .068) * uHover + localEnergy * .075;
  float breathing = sin(uTime * 2.3) * .017 + uEnergy * .025;
  vec3 deformed = position + normal * (noise * (.045 + tip * .075) + expansion + breathing - uCompression * .14);
  vec4 view = modelViewMatrix * vec4(deformed, 1.0);
  vView = view.xyz;
  vTone = aTone;
  vLocal = localEnergy;
  gl_Position = projectionMatrix * view;
}
`;

export const crystalFragment = `
${response}
varying vec3 vView;
varying float vTone;
varying float vLocal;
void main() {
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 view = normalize(-vView);
  float primary = max(0.0, dot(n, normalize(vec3(-.55, .65, .80))));
  float fill = max(0.0, dot(n, normalize(vec3(.70, -.38, .55))));
  float rim = pow(1.0 - max(0.0, dot(n, view)), 2.6);
  float facet = mix(.62, 1.27, vTone);
  float light = (.12 + .88 * primary + .30 * fill + .42 * pow(primary, 4.0) + .28 * rim) * facet;
  light += .15 * uEnergy + .1 * vLocal + .25 * uBurst;
  vec3 silver = mix(vec3(.66, .76, .86), vec3(1.0, .995, .97), primary);
  gl_FragColor = vec4(silver * light, 1.0);
}
`;

export const shellVertex = `
${response}
varying vec3 vDirection;
varying float vTouch;
void main() {
  vec3 direction = (modelMatrix * vec4(position, 0.0)).xyz;
  float touch = nearPointer(direction);
  vDirection = normalize(direction);
  vTouch = touch;
  float wave = sin(dot(vDirection, uPointer) * 7.0 - uTime * 9.0);
  float displacement = .084 * touch + uBurst * (.15 + wave * .071);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(position) * displacement, 1.0);
}
`;

export const shellFragment = `
${response}
varying vec3 vDirection;
varying float vTouch;
void main() {
  float signal = pow(max(0.0, sin(vDirection.y * 8.0 + vDirection.x * 3.0 - uTime * 1.7)), 11.0);
  float alpha = .125 + .09 * smoothstep(-.2, 1.0, vDirection.z) + .13 * signal
    + .22 * vTouch + .24 * uBurst * signal;
  gl_FragColor = vec4(mix(vec3(.61, .66, .72), vec3(.91, .96, 1.0), signal + .12 * vTouch), alpha);
}
`;

export const particleVertex = `
${response}
attribute vec4 aSeed;
uniform float uDpr;
varying float vLight;
void main() {
  float phase = aSeed.x * 6.283185 + uTime * mix(.17, .56, aSeed.y);
  float inclination = aSeed.z * 2.5 - 1.25;
  float angle = aSeed.w * 6.283185 + uTime * .09;
  float escape = smoothstep(.5, 1.0, sin(uTime * (.42 + aSeed.w * .27) + aSeed.x * 32.0));
  float radius = mix(.74, 1.69, aSeed.y) + .61 * escape * step(.76, aSeed.z) + uBurst * mix(.22, .76, aSeed.y);
  vec3 orbit = vec3(cos(phase), sin(phase) * sin(inclination), sin(phase) * cos(inclination)) * radius;
  orbit.xz = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * orbit.xz;
  vec3 world = (modelMatrix * vec4(orbit, 1.0)).xyz;
  vec3 target = uPointer * 1.35;
  float attraction = .36 * uHover * exp(-distance(world, target) * .82);
  world = mix(world, target, attraction);
  vec4 view = viewMatrix * vec4(world, 1.0);
  float twinkle = .61 + .39 * sin(uTime * (1.3 + aSeed.w) + aSeed.z * 37.0);
  vLight = mix(.27, .8, aSeed.y) * twinkle + .4 * uBurst + .22 * uHover;
  gl_PointSize = uDpr * mix(1.1, 2.9, aSeed.x) * (6.0 / -view.z) * (1.0 + .45 * uBurst);
  gl_Position = projectionMatrix * view;
}
`;

export const particleFragment = `
varying float vLight;
void main() {
  float dist = length(gl_PointCoord - .5);
  float opacity = 1.0 - smoothstep(.04, .5, dist);
  gl_FragColor = vec4(vec3(.76, .88, 1.0), vLight * opacity);
}
`;

export const pulseVertex = `
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}
`;

export const pulseFragment = `
uniform float uPulseOpacity;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float edge = pow(1.0 - abs(dot(normalize(vNormal), normalize(-vView))), 5.0);
  gl_FragColor = vec4(vec3(.81, .93, 1.0) * 1.3, edge * uPulseOpacity);
}
`;
