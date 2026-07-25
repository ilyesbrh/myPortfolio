import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveEvents, PerformanceMonitor } from '@react-three/drei'

import { Aurora } from './Aurora'
import { ParticleField } from './ParticleField'
import { Rings } from './Rings'
import { CameraRig } from './CameraRig'
import { Effects } from './Effects'
import { useStore } from '../store/useStore'

/**
 * One persistent canvas, fixed behind the whole document. Sections never mount
 * or unmount 3D content — scroll only moves a value, which is why the
 * experience stays at 60fps through the entire page.
 */
export function Experience({ quality }) {
  const reducedMotion = useStore((s) => s.reducedMotion)
  const [dpr, setDpr] = useState(quality.dpr[1])

  // useState only reads its initialiser once, so re-sync when the tier probe
  // lands after this component has already mounted.
  useEffect(() => setDpr(quality.dpr[1]), [quality])

  return (
    <div className="canvas-layer" aria-hidden="true">
      <Canvas
        dpr={dpr}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
          preserveDrawingBuffer: false,
        }}
        camera={{ position: [0, 0, 7.6], fov: 45, near: 0.1, far: 120 }}
        onCreated={({ gl }) => {
          // No renderer tone mapping on purpose: EffectComposer forces
          // NoToneMapping anyway, so the filmic curve lives in the particle
          // fragment shader (see glsl/common.js `tonemap`).
          gl.setClearColor('#05060a', 1)
        }}
      >
        {/* Drop DPR before dropping particles — resolution is the cheapest knob. */}
        <PerformanceMonitor
          bounds={(refreshrate) => (refreshrate > 90 ? [50, 90] : [48, 60])}
          onDecline={() => setDpr((d) => Math.max(quality.dpr[0], +(d - 0.25).toFixed(2)))}
          onIncline={() => setDpr((d) => Math.min(quality.dpr[1], +(d + 0.25).toFixed(2)))}
        />
        <AdaptiveEvents />

        <Suspense fallback={null}>
          <Aurora intensity={quality.aurora} />
          <ParticleField count={quality.particles} />
          {quality.bloom ? <Rings /> : null}
          <CameraRig />
          <Effects quality={quality} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  )
}
