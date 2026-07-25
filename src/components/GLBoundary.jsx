import { Component } from 'react'
import { useStore } from '../store/useStore'

/**
 * The WebGL layer is decorative. If the chunk fails to load, the context is
 * refused, or a shader won't compile, we drop the canvas, release the loader,
 * and fall back to a static CSS backdrop — the content stays readable.
 */
export class GLBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('[GLBoundary] WebGL layer disabled:', error)
    useStore.getState().setReady(true)
    document.documentElement.classList.add('no-webgl')
  }

  render() {
    if (this.state.failed) return <div className="canvas-fallback" aria-hidden="true" />
    return this.props.children
  }
}
