import { create } from 'zustand'

/**
 * Global bridge between the DOM layer and the WebGL layer.
 *
 * Rule of thumb: anything read every frame (scroll, pointer) lives in a plain
 * mutable object (`frame`) so it never triggers a React re-render. Anything
 * that changes state discretely (loaded, section, cursor mode) goes in zustand.
 */

// Per-frame mutable state — read directly inside useFrame, never subscribed to.
export const frame = {
  scroll: 0, // 0..1 across the whole page
  scrollVelocity: 0,
  pointer: { x: 0, y: 0 }, // normalised -1..1
  pointerSmooth: { x: 0, y: 0 },
  morph: 0, // 0..(N-1) float — which shape the particles hold
  burst: 0, // 0..1 impulse, decays
}

export const useStore = create((set) => ({
  ready: false, // WebGL assets compiled
  entered: false, // user dismissed the loader
  progress: 0,
  section: 'hero',
  cursor: 'default', // 'default' | 'view' | 'drag' | 'text'
  activeProject: null,
  quality: null, // 'low' | 'mid' | 'high' — null until the device probe runs
  reducedMotion: false,

  setReady: (ready) => set({ ready }),
  setEntered: (entered) => set({ entered }),
  setProgress: (progress) => set({ progress }),
  setSection: (section) => set({ section }),
  setCursor: (cursor) => set({ cursor }),
  setActiveProject: (activeProject) => set({ activeProject }),
  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}))
