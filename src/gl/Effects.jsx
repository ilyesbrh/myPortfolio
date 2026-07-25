import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer, Bloom, Noise, Vignette, SMAA } from '@react-three/postprocessing'
import { BlendFunction, ChromaticAberrationEffect } from 'postprocessing'
import { frame } from '../store/useStore'

/**
 * Effect stack, gated by quality tier. Chromatic aberration is driven by scroll
 * velocity so fast flicks smear slightly — the cheapest possible "speed" cue.
 *
 * The aberration effect is constructed by hand and mounted as a <primitive>
 * rather than via <ChromaticAberration ref={…}>: under React 19 `ref` arrives as
 * an ordinary prop, and the library's generic effect wrapper memoises on
 * JSON.stringify(props) — which throws on the ref's circular R3F instance.
 */
export function Effects({ quality, reducedMotion }) {
  const useChroma = quality.chroma && !reducedMotion
  const offset = useRef(new THREE.Vector2(0.0004, 0.00022))

  const chroma = useMemo(() => {
    if (!useChroma) return null
    return new ChromaticAberrationEffect({
      blendFunction: BlendFunction.NORMAL,
      offset: offset.current,
      radialModulation: true,
      modulationOffset: 0.35,
    })
  }, [useChroma])

  useEffect(() => () => chroma?.dispose?.(), [chroma])

  useFrame((_, rawDelta) => {
    if (!chroma) return
    const delta = Math.min(rawDelta, 1 / 30)
    const v = Math.min(Math.abs(frame.scrollVelocity) * 0.00035, 0.004)
    const next = THREE.MathUtils.damp(chroma.offset.x, 0.0004 + v, 8, delta)
    chroma.offset.set(next, next * 0.55)
  })

  if (!quality.bloom && !quality.grain) return null

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {quality.bloom ? (
        <Bloom
          intensity={reducedMotion ? 0.5 : 1.15}
          luminanceThreshold={0.16}
          luminanceSmoothing={0.35}
          mipmapBlur
          radius={0.72}
        />
      ) : null}

      {chroma ? <primitive object={chroma} dispose={null} /> : null}

      {quality.grain ? (
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.32} />
      ) : null}

      <Vignette offset={0.28} darkness={0.62} eskil={false} />

      {quality.chroma ? <SMAA /> : null}
    </EffectComposer>
  )
}
