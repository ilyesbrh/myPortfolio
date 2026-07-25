import { colorUtils } from './common'

export const particleVert = /* glsl */ `
uniform sampler2D uPosTex;
uniform sampler2D uVelTex;
uniform float uSize;
uniform float uPixelRatio;
uniform float uTime;
uniform float uReveal;

attribute vec2 aRef;

varying float vSpeed;
varying float vSeed;
varying float vDepth;

void main(){
  vec4 posData = texture2D(uPosTex, aRef);
  vec3 vel = texture2D(uVelTex, aRef).xyz;

  vSeed = posData.w;
  vSpeed = length(vel);

  // Intro: particles fly in from a far shell.
  vec3 pos = mix(normalize(posData.xyz + 1e-4) * 26.0, posData.xyz, uReveal);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  vDepth = -mv.z;

  float twinkle = 0.72 + 0.28 * sin(uTime * 1.7 + vSeed * 42.0);
  float sizeBySpeed = 1.0 + clamp(vSpeed, 0.0, 4.0) * 0.28;

  gl_PointSize = uSize * uPixelRatio * twinkle * sizeBySpeed * (1.0 / max(vDepth, 0.1));
  gl_PointSize = clamp(gl_PointSize, 0.6, 40.0);
}
`

export const particleFrag = /* glsl */ `
precision highp float;

uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uOpacity;
uniform float uTime;

varying float vSpeed;
varying float vSeed;
varying float vDepth;

${colorUtils}

void main(){
  // Soft radial falloff with a hot core — cheap fake of a defocused point light.
  vec2 c = gl_PointCoord - 0.5;
  float r2 = dot(c, c);
  if (r2 > 0.25) discard;

  float d = sqrt(r2) * 2.0;
  float halo = pow(1.0 - d, 2.2);
  float core = pow(1.0 - d, 9.0);
  float alpha = halo * 0.55 + core * 0.9;

  // Hue: seed sets the base, speed pushes toward the hot accent.
  vec3 base = mix(uColorA, uColorB, smoothstep(0.0, 1.0, vSeed));
  float heat = smoothstep(0.15, 2.6, vSpeed);
  vec3 col = mix(base, uColorC, heat * 0.85);
  col += core * heat * 0.8;

  // Depth fade keeps the far side of the cloud from muddying the near side.
  float fog = smoothstep(16.0, 3.0, vDepth);

  gl_FragColor = vec4(tonemap(col * (0.75 + heat * 1.1)), alpha * uOpacity * fog);
}
`
