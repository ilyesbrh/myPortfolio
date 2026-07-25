import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { frame } from '../store/useStore'

/**
 * Three hair-thin gyroscopic rings. They give the particle cloud a sense of
 * enclosure and scale — without them the scene reads as flat sparkle.
 */
export function Rings() {
  const group = useRef()

  const rings = useMemo(
    () => [
      { r: 4.1, tilt: [Math.PI / 2.2, 0, 0.3], color: '#7c5cff', speed: 0.06 },
      { r: 4.9, tilt: [Math.PI / 1.7, 0.4, -0.2], color: '#64e2ff', speed: -0.042 },
      { r: 5.8, tilt: [Math.PI / 2.6, -0.6, 0.8], color: '#ff7ab6', speed: 0.028 },
    ],
    []
  )

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30)
    if (!group.current) return
    group.current.children.forEach((child, i) => {
      child.rotation.z += rings[i].speed * delta * 6
      child.material.opacity = THREE.MathUtils.damp(
        child.material.opacity,
        0.1 + 0.16 * Math.sin(state.clock.elapsedTime * 0.4 + i) ** 2 + frame.scroll * 0.1,
        3,
        delta
      )
    })
    group.current.rotation.y = state.clock.elapsedTime * 0.02 + frame.pointer.x * 0.1
  })

  return (
    <group ref={group}>
      {rings.map((ring, i) => (
        <mesh key={i} rotation={ring.tilt}>
          <torusGeometry args={[ring.r, 0.006, 3, 220]} />
          <meshBasicMaterial
            color={ring.color}
            transparent
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}
