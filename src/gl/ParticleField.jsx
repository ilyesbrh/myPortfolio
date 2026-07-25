import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GPUComputationRenderer } from 'three/examples/jsm/misc/GPUComputationRenderer.js'

import { positionShader, velocityShader } from './glsl/gpgpu'
import { particleVert, particleFrag } from './glsl/particles'
import { buildShapes, toDataTexture, SHAPE_COUNT } from './shapes'
import { frame, useStore } from '../store/useStore'

const COLOR_A = new THREE.Color('#7c5cff')
const COLOR_B = new THREE.Color('#64e2ff')
const COLOR_C = new THREE.Color('#ffd9a0')

/**
 * A GPGPU particle system: position and velocity live in floating-point render
 * targets and ping-pong every frame, so the CPU never touches 360k particles.
 * Scroll drives which of five shapes the cloud is pulled toward.
 */
export function ParticleField({ count, opacity = 1 }) {
  const gl = useThree((s) => s.gl)
  const setReady = useStore((s) => s.setReady)
  const reducedMotion = useStore((s) => s.reducedMotion)

  const pointsRef = useRef()
  const revealRef = useRef(0)
  const morphRef = useRef(0)
  const targetIndexRef = useRef(-1)
  const pointerVec = useRef(new THREE.Vector3(0, 0, 0))

  // ── Setup ────────────────────────────────────────────────────────────────
  const rig = useMemo(() => {
    const size = Math.round(Math.sqrt(count))
    const total = size * size

    const shapes = buildShapes(total)
    const targets = shapes.map((s) => toDataTexture(s, size, size))

    const gpu = new GPUComputationRenderer(size, size, gl)
    // Plenty of mobile GPUs expose WebGL2 without float-renderable targets.
    // Half float still carries positions at this scale and keeps the FBO valid.
    if (!gl.extensions.has('EXT_color_buffer_float')) gpu.setDataType(THREE.HalfFloatType)

    // Seed positions from the first shape so frame 1 already looks intentional.
    const dtPosition = gpu.createTexture()
    const dtVelocity = gpu.createTexture()
    dtPosition.image.data.set(shapes[0])
    dtVelocity.image.data.fill(0)

    const velVar = gpu.addVariable('textureVelocity', velocityShader, dtVelocity)
    const posVar = gpu.addVariable('texturePosition', positionShader, dtPosition)
    gpu.setVariableDependencies(velVar, [posVar, velVar])
    gpu.setVariableDependencies(posVar, [posVar, velVar])

    Object.assign(velVar.material.uniforms, {
      uDelta: { value: 0.016 },
      uTime: { value: 0 },
      uMix: { value: 0 },
      uCurl: { value: 0.55 },
      uAttraction: { value: 3.2 },
      uDamping: { value: 3.4 },
      uBurst: { value: 0 },
      uDispersion: { value: 0 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uTargetA: { value: targets[0] },
      uTargetB: { value: targets[1] },
    })
    velVar.material.uniforms.uDelta.value = 0.016
    posVar.material.uniforms.uDelta = velVar.material.uniforms.uDelta

    posVar.wrapS = posVar.wrapT = THREE.ClampToEdgeWrapping
    velVar.wrapS = velVar.wrapT = THREE.ClampToEdgeWrapping

    const error = gpu.init()

    // Geometry is just a lookup table into the compute textures.
    const geometry = new THREE.BufferGeometry()
    const refs = new Float32Array(total * 2)
    const dummy = new Float32Array(total * 3)
    for (let i = 0; i < total; i++) {
      refs[i * 2 + 0] = (i % size) / size + 0.5 / size
      refs[i * 2 + 1] = Math.floor(i / size) / size + 0.5 / size
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(dummy, 3))
    geometry.setAttribute('aRef', new THREE.BufferAttribute(refs, 2))
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30)

    const material = new THREE.ShaderMaterial({
      vertexShader: particleVert,
      fragmentShader: particleFrag,
      uniforms: {
        uPosTex: { value: null },
        uVelTex: { value: null },
        uSize: { value: 42 },
        uPixelRatio: { value: 1 }, // synced per frame — DPR is adaptive

        uTime: { value: 0 },
        uReveal: { value: 0 },
        uOpacity: { value: opacity },
        uColorA: { value: COLOR_A },
        uColorB: { value: COLOR_B },
        uColorC: { value: COLOR_C },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    })

    return { gpu, posVar, velVar, targets, geometry, material, size, error }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, gl])

  useEffect(() => {
    if (rig.error) console.warn('[ParticleField] GPGPU unavailable:', rig.error)
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [rig, setReady])

  useEffect(() => {
    return () => {
      // gpu.dispose() frees the render targets and seed textures but not the
      // compute materials — those have to go by hand.
      rig.gpu.dispose()
      rig.velVar.material.dispose()
      rig.posVar.material.dispose()
      rig.geometry.dispose()
      rig.material.dispose()
      rig.targets.forEach((t) => t.dispose())
    }
  }, [rig])

  useEffect(() => {
    rig.material.uniforms.uOpacity.value = opacity
  }, [rig, opacity])

  // ── Per-frame ────────────────────────────────────────────────────────────
  useFrame((state, rawDelta) => {
    if (rig.error) return

    const delta = Math.min(rawDelta, 1 / 30)
    const time = state.clock.elapsedTime
    const vu = rig.velVar.material.uniforms

    // Scroll → morph position along the shape chain, critically damped.
    const wanted = THREE.MathUtils.clamp(frame.scroll, 0, 1) * (SHAPE_COUNT - 1)
    morphRef.current = THREE.MathUtils.damp(morphRef.current, wanted, 4.5, delta)
    frame.morph = morphRef.current

    const idx = Math.min(Math.floor(morphRef.current), SHAPE_COUNT - 2)
    const fract = morphRef.current - idx
    if (idx !== targetIndexRef.current) {
      targetIndexRef.current = idx
      vu.uTargetA.value = rig.targets[idx]
      vu.uTargetB.value = rig.targets[idx + 1]
    }
    vu.uMix.value = THREE.MathUtils.smoothstep(fract, 0.12, 0.88)

    // Mid-transition the cloud loosens up, then re-tightens — reads as breathing.
    const inFlight = Math.sin(Math.PI * THREE.MathUtils.clamp(fract, 0, 1))
    vu.uDispersion.value = inFlight * 0.55
    vu.uAttraction.value = 3.2 - inFlight * 1.1
    vu.uCurl.value = reducedMotion ? 0.15 : 0.5 + Math.abs(frame.scrollVelocity) * 0.02

    // Pointer lives on the z=0 plane, eased so flicks feel weighty.
    const p = pointerVec.current
    p.x = THREE.MathUtils.damp(p.x, frame.pointer.x * 5.0, 6, delta)
    p.y = THREE.MathUtils.damp(p.y, frame.pointer.y * 3.2, 6, delta)
    vu.uPointer.value.copy(p)
    vu.uBurst.value = THREE.MathUtils.damp(vu.uBurst.value, reducedMotion ? 0 : 1, 3, delta)

    vu.uTime.value = time
    vu.uDelta.value = delta

    rig.gpu.compute()

    const mu = rig.material.uniforms
    mu.uPosTex.value = rig.gpu.getCurrentRenderTarget(rig.posVar).texture
    mu.uVelTex.value = rig.gpu.getCurrentRenderTarget(rig.velVar).texture
    mu.uTime.value = time
    // gl_PointSize is in device pixels, so it has to track the adaptive DPR —
    // otherwise points fatten up exactly when we're shedding load.
    mu.uPixelRatio.value = state.gl.getPixelRatio()
    revealRef.current = THREE.MathUtils.damp(revealRef.current, 1, 1.15, delta)
    mu.uReveal.value = revealRef.current

    // Slow idle rotation + a nudge from the pointer for parallax.
    const g = pointsRef.current
    if (g) {
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, frame.pointer.x * 0.22 + time * 0.035, 3, delta)
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -frame.pointer.y * 0.16, 3, delta)
    }
  })

  if (rig.error) return <FallbackField count={count} opacity={opacity} />

  return <points ref={pointsRef} geometry={rig.geometry} material={rig.material} frustumCulled={false} />
}

/** No float render targets → a static, CPU-placed cloud that still looks alive. */
function FallbackField({ count, opacity }) {
  const ref = useRef()
  const geometry = useMemo(() => {
    const n = Math.min(count, 40000)
    const shape = buildShapes(n)[0]
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = shape[i * 4]
      pos[i * 3 + 1] = shape[i * 4 + 1]
      pos[i * 3 + 2] = shape[i * 4 + 2]
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [count])

  useFrame((state, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.08
  })

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.02}
        color={COLOR_A}
        transparent
        opacity={opacity * 0.9}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
