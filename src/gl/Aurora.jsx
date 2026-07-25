import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { simplex3d, fbm, colorUtils } from './glsl/common'
import { frame } from '../store/useStore'

const vert = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  // Fullscreen NDC triangle-ish quad, pinned to the far plane.
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`

const frag = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uScroll;
uniform float uIntensity;
uniform vec2  uResolution;
uniform vec2  uPointer;

varying vec2 vUv;

${simplex3d}
${fbm}
${colorUtils}

/** Deterministic star field — hashed cells, no texture. */
float stars(vec2 uv, float density, float twinkle){
  vec2 g = uv * density;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453);
  if (h < 0.955) return 0.0;
  float d = length(f - (vec2(fract(h * 91.7), fract(h * 47.3)) - 0.5) * 0.6);
  float s = smoothstep(0.09, 0.0, d);
  return s * (0.45 + 0.55 * sin(uTime * (1.0 + h * 3.0) + h * 30.0)) * twinkle;
}

void main(){
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);

  float t = uTime * 0.04;
  vec3 q = vec3(p * 1.35, t) + vec3(uPointer * 0.12, 0.0);

  // Domain-warped fbm: the warp is what turns noise into "aurora".
  float w1 = fbm(q * 0.9, 5, 2.05, 0.52);
  float w2 = fbm(q * 1.7 + w1 * 1.1 + vec3(3.2, 1.7, 0.0), 4, 2.1, 0.5);
  float band = fbm(q * 0.6 + w2 * 0.9 - vec3(0.0, uScroll * 1.6, 0.0), 3, 2.0, 0.55);

  float veil = smoothstep(-0.35, 0.85, band + w2 * 0.4);

  // Hue drifts with scroll so each section reads as its own weather.
  float hue = fract(0.70 + uScroll * 0.30 + w2 * 0.07);
  vec3 aurora = hsv2rgb(vec3(hue, 0.62, 1.0)) * pow(veil, 2.6) * 0.36;
  aurora += hsv2rgb(vec3(fract(hue + 0.13), 0.75, 1.0)) * pow(max(w1, 0.0), 3.5) * 0.22;

  // Deep base: near-black with a cool lift toward the bottom.
  vec3 base = mix(vec3(0.016, 0.019, 0.031), vec3(0.035, 0.028, 0.062), uv.y);

  vec3 col = base + aurora * uIntensity;
  col += vec3(0.75, 0.82, 1.0) * stars(uv * vec2(uResolution.x / uResolution.y, 1.0), 42.0, 0.55) * 0.5;

  // Radial vignette that also darkens behind the reading column.
  float vig = smoothstep(1.25, 0.28, length(p * vec2(1.0, 1.15)));
  col *= 0.42 + 0.58 * vig;

  // Dither before the 8-bit write — otherwise these gradients band badly.
  col += (dither(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`

export function Aurora({ intensity = 1 }) {
  const ref = useRef()
  const size = useThree((s) => s.size)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uIntensity: { value: intensity },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uScroll.value = THREE.MathUtils.damp(uniforms.uScroll.value, frame.scroll, 5, delta)
    uniforms.uIntensity.value = intensity
    uniforms.uResolution.value.set(size.width, size.height)
    uniforms.uPointer.value.set(frame.pointer.x, frame.pointer.y)
  })

  return (
    <mesh ref={ref} frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
