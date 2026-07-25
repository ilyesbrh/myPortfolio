import { simplex3d } from './common'

/** Integrates velocity. Also carries the per-particle seed in .w untouched. */
export const positionShader = /* glsl */ `
uniform float uDelta;

void main(){
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 pos = texture2D(texturePosition, uv);
  vec3 vel = texture2D(textureVelocity, uv).xyz;
  pos.xyz += vel * uDelta;
  gl_FragColor = pos;
}
`

/**
 * The interesting pass. Three forces compose every frame:
 *   1. spring toward the blended shape target (staggered per particle)
 *   2. divergence-free curl noise, scaled up while a particle is in transit
 *   3. inverse-square repulsion from the pointer
 * Damping is exponential in dt so the look is identical at 30 and 120fps.
 */
export const velocityShader = /* glsl */ `
uniform float uDelta;
uniform float uTime;
uniform float uMix;
uniform float uCurl;
uniform float uAttraction;
uniform float uDamping;
uniform float uBurst;
uniform float uDispersion;
uniform vec3  uPointer;
uniform sampler2D uTargetA;
uniform sampler2D uTargetB;

${simplex3d}

void main(){
  vec2 uv = gl_FragCoord.xy / resolution.xy;

  vec4 posData = texture2D(texturePosition, uv);
  vec3 pos = posData.xyz;
  vec3 vel = texture2D(textureVelocity, uv).xyz;

  vec4 a = texture2D(uTargetA, uv);
  vec4 b = texture2D(uTargetB, uv);
  float seed = a.w;

  // Ease the blend per particle so the swap reads as a sweep, not a cut.
  float lead = smoothstep(0.0, 1.0, clamp(uMix * 1.7 - seed * 0.7, 0.0, 1.0));
  vec3 target = mix(a.xyz, b.xyz, lead);

  vec3 toTarget = target - pos;
  float dist = length(toTarget);
  float travel = smoothstep(0.015, 1.1, dist);

  // 1 — spring
  float stagger = 0.55 + 0.95 * seed;
  vel += toTarget * uAttraction * stagger * uDelta;

  // 2 — curl drift, louder mid-flight
  vec3 flow = curlNoise(pos * 0.26 + vec3(0.0, uTime * 0.06, seed * 2.0));
  vel += flow * uCurl * (0.3 + travel * 1.9 + uDispersion * 3.0) * uDelta;

  // 3 — pointer repulsion, inverse square with a soft core
  vec3 d = pos - uPointer;
  float dd = dot(d, d) + 0.35;
  vel += normalize(d + 1e-5) * (uBurst * 4.5 / dd) * uDelta;

  vel *= exp(-uDamping * uDelta);

  // Hard clamp — a single NaN or runaway particle ruins the whole frame.
  float sp = length(vel);
  if (sp > 12.0) vel = vel / sp * 12.0;

  gl_FragColor = vec4(vel, 1.0);
}
`
