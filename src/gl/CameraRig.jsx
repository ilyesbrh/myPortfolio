import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { frame } from '../store/useStore'
import { SHAPE_COUNT } from './shapes'

/** One keyframe per section. The rig lerps along this list using frame.morph. */
const KEYS = [
  { pos: [0.0, 0.0, 7.6], look: [0, 0, 0], fov: 45 },
  { pos: [2.4, 0.9, 6.0], look: [0, 0, 0], fov: 47 },
  { pos: [0.0, 4.6, 6.4], look: [0, -0.4, 0], fov: 52 },
  { pos: [-2.0, 2.4, 6.2], look: [0, 0.1, 0], fov: 48 },
  { pos: [0.0, 0.0, 6.4], look: [0, 0, 0], fov: 42 },
]

const MOBILE_PULLBACK = 2.6

const a = new THREE.Vector3()
const b = new THREE.Vector3()
const target = new THREE.Vector3()
const lookA = new THREE.Vector3()
const lookB = new THREE.Vector3()
const lookTarget = new THREE.Vector3()
const smoothedLook = new THREE.Vector3()

export function CameraRig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const started = useRef(false)

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30)

    const t = THREE.MathUtils.clamp(frame.morph, 0, SHAPE_COUNT - 1)
    const i = Math.min(Math.floor(t), KEYS.length - 2)
    const f = THREE.MathUtils.smoothstep(t - i, 0, 1)

    a.fromArray(KEYS[i].pos)
    b.fromArray(KEYS[i + 1].pos)
    target.lerpVectors(a, b, f)

    lookA.fromArray(KEYS[i].look)
    lookB.fromArray(KEYS[i + 1].look)
    lookTarget.lerpVectors(lookA, lookB, f)

    // Portrait viewports need the whole cloud in frame, so pull back and widen.
    const aspect = size.width / Math.max(size.height, 1)
    const portrait = THREE.MathUtils.clamp((1.1 - aspect) / 0.7, 0, 1)
    target.z += portrait * MOBILE_PULLBACK
    target.x *= 1 - portrait * 0.55

    // Pointer parallax — small, or it fights the scroll choreography.
    target.x += frame.pointer.x * 0.45
    target.y += frame.pointer.y * 0.3

    const ease = started.current ? 3.2 : 0.9
    started.current = true

    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x, ease, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y, ease, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.z, ease, delta)

    smoothedLook.x = THREE.MathUtils.damp(smoothedLook.x, lookTarget.x, 3.2, delta)
    smoothedLook.y = THREE.MathUtils.damp(smoothedLook.y, lookTarget.y, 3.2, delta)
    smoothedLook.z = THREE.MathUtils.damp(smoothedLook.z, lookTarget.z, 3.2, delta)
    camera.lookAt(smoothedLook)

    const fov = THREE.MathUtils.lerp(KEYS[i].fov, KEYS[i + 1].fov, f) + portrait * 12
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = THREE.MathUtils.damp(camera.fov, fov, 3, delta)
      camera.updateProjectionMatrix()
    }
  })

  return null
}
