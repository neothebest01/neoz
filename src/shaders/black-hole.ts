export const vertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const fragmentShader = /* glsl */ `
varying vec2 vUv;
uniform vec2 uPointer;
uniform float uTime;
uniform float uAspect;
uniform float uScroll;
uniform float uQuality;
uniform float uParticles;
uniform float uBass;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float band(float distanceToCenter, float width) {
  float d = distanceToCenter / width;
  return exp(-d * d);
}

float filaments(float radius, float theta, float t) {
  float warp = sin(theta * 4.0 - t) * 1.55 + cos(theta * 9.0 + t * 1.2) * 0.64;
  float coarse = sin(radius * 92.0 + warp);
  float fine = sin(radius * 212.0 - warp * 1.7 + cos(theta * 14.0 - t * 2.0));
  return 0.48 + 0.24 * coarse + 0.13 * fine + 0.15 * pow(0.5 + 0.5 * coarse, 4.0);
}

float starlight(vec2 p) {
  vec2 grid = p * 42.0;
  vec2 cell = floor(grid);
  float seed = hash(cell);
  vec2 center = 0.2 + 0.6 * vec2(hash(cell + 15.0), hash(cell + 51.0));
  float star = band(length(fract(grid) - center), mix(0.032, 0.077, seed));
  return star * smoothstep(0.86, 0.99, seed) * 0.28;
}

void main() {
  vec2 uv = vUv - 0.5;
  vec2 dimensions = vec2(uAspect, 1.0);
  float framing = mix(2.09, 2.36, smoothstep(1.0, 1.7, uAspect));
  vec2 p = uv * dimensions * framing - uPointer * 0.028 - vec2(0.0, uScroll * 0.052);
  float time = uTime * 0.27;
  float angle = 0.255 + sin(time * 0.38) * 0.019 + uPointer.x * 0.03;
  mat2 rotation = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 q = rotation * p;

  // Fold the far side of the disk around the shadow and keep the near side visible.
  const float horizon = 0.453;
  float radius = length(q);
  float azimuth = atan(q.y, q.x);
  float outside = smoothstep(horizon - 0.003, horizon + 0.007, radius);
  float inclination = 0.173 + uPointer.y * 0.029 + uBass * 0.028;
  float diskPlane = q.y + 0.055 * band(q.x, 0.39);
  vec2 flattened = vec2(q.x, diskPlane / inclination);
  float diskRadius = length(flattened);
  float diskTheta = atan(flattened.y, flattened.x);
  float heat = smoothstep(0.31, 0.455, diskRadius) * exp(-max(0.0, diskRadius - 0.45) * 2.2);
  float outerDisk = mix(0.90, 1.42, smoothstep(1.1, 1.85, uAspect));
  float reach = 1.0 - smoothstep(0.70, outerDisk, diskRadius);
  float brightness = 1.0 + 0.34 * cos(diskTheta + 0.75);
  float diskLight = filaments(diskRadius, diskTheta, time) * heat * reach * brightness;
  float nearSide = 1.0 - smoothstep(0.0, 0.014, diskPlane);
  diskLight *= max(nearSide, outside * 0.68);

  float archRadius = horizon + 0.045 + 0.030 * max(0.0, sin(azimuth));
  float archWidth = 0.022 + 0.013 * max(0.0, sin(azimuth));
  float lensLight = band(radius - archRadius, archWidth) * filaments(radius * 1.6, azimuth, time * 0.62);
  lensLight *= (0.38 + 0.48 * abs(sin(azimuth)) + 0.23 * cos(azimuth - 0.45)) * outside;
  float glint = max(0.0, cos(azimuth - time * 1.7));
  glint *= glint;
  glint *= glint;
  float photonRing = band(radius - horizon - 0.008, 0.0037);
  photonRing *= (0.27 + 0.35 * abs(sin(azimuth)) + 0.16 * cos(azimuth - 0.35));
  photonRing *= 0.95 + 0.05 * sin(time * 1.4) + 0.29 * glint;
  float haze = 0.27 * band(radius - archRadius, 0.085) * outside;
  haze += 0.075 * glint * band(radius - archRadius, 0.042) * outside;
  haze += 0.11 * band(diskPlane, 0.065) * band(q.x, 0.85) * max(nearSide, outside);

  float dust = 0.0;
  float count = mix(12.0, 29.0, uQuality) * uParticles;
  for (int i = 0; i < 29; ++i) {
    if (float(i) >= count) break;
    vec2 seed = vec2(float(i) + 1.0, 7.0);
    float orbit = mix(0.46, outerDisk, hash(seed));
    float theta = hash(seed + 4.0) * 6.2831853 + time / (orbit * orbit + 0.22);
    float sine = sin(theta);
    float cosine = cos(theta);
    vec2 particle = vec2(cosine, sine * inclination) * orbit;
    particle.y -= 0.055 * band(particle.x, 0.39);
    float visible = max(outside, step(0.0, -sine));
    float width = mix(0.002, 0.0045, hash(seed + 2.0));
    vec2 tangent = normalize(vec2(-sine, cosine * inclination));
    vec2 offset = q - particle;
    float along = dot(offset, tangent);
    float across = dot(offset, vec2(-tangent.y, tangent.x));
    // Stretch the glow behind the grain along its orbit.
    float trail = width + mix(0.007, 0.019, uQuality) * smoothstep(0.0, 0.004, -along);
    vec2 streak = vec2(along / trail, across / width);
    dust += exp(-dot(streak, streak)) * visible * hash(seed + 6.0);
  }

  vec2 deflection = p * (1.0 + 0.038 / max(dot(p, p), 0.13));
  float stars = starlight(deflection) * outside;
  float exposure = diskLight * (2.8 + uBass * 1.15) + lensLight * (2.3 + uBass * 0.75)
    + photonRing * (1.4 + uBass * 0.7) + haze + dust * 0.65;
  float light = 1.0 - exp(-max(0.0, exposure));
  float background = mix(0.006, 0.0196, outside);
  gl_FragColor = vec4(vec3(background + light * 0.97 + stars), 1.0);
}
`;
