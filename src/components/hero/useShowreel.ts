import { useEffect, useRef, useState, type RefObject } from 'react'
import { heroScroll } from '../../hooks/heroScroll'

const SCROLL_MS = 2600
const easeInOutCubic = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)

/** Playback of the hero film: plays while the hero is on screen unless the visitor paused it. */
export function useShowreel(
  heroRef: RefObject<HTMLElement | null>,
  reelRef: RefObject<HTMLVideoElement | null>,
  still: boolean,
) {
  const [paused, setPaused] = useState(true)
  const [muted, setMuted] = useState(true)
  /** The visitor (or reduced motion) wants the film paused. */
  const held = useRef(false)

  // Browsers may refuse to start a video (low-power mode); the poster stays up and Play is offered.
  const play = () => void reelRef.current!.play().catch(() => {})

  useEffect(() => {
    const reel = reelRef.current!
    held.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    reel.muted = true // React leaves the attribute out of server HTML
    let visible = false
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) reel.pause()
      else if (!held.current) play()
    })
    // The film is by far the largest file: it waits until the page itself has loaded.
    const begin = () => io.observe(heroRef.current!)
    if (document.readyState === 'complete') begin()
    else window.addEventListener('load', begin, { once: true })
    // Second chance after a refused autoplay: the first touch counts as permission.
    const unlock = () => {
      if (visible && !held.current && reel.paused) play()
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    return () => {
      window.removeEventListener('load', begin)
      io.disconnect()
      window.removeEventListener('pointerdown', unlock)
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- refs are stable; `play` only reads one
  }, [])

  const togglePlay = () => {
    const reel = reelRef.current!
    held.current = !reel.paused
    if (held.current) reel.pause()
    else play()
  }

  const toggleSound = () => {
    const reel = reelRef.current!
    reel.muted = !reel.muted
    setMuted(reel.muted)
    held.current = false
    play()
  }

  /** Plays the film and scrolls the camera into it. Any wheel or touch hands control back. */
  const show = () => {
    held.current = false
    play()
    if (still) return
    const camera = heroScroll(heroRef.current!)
    const from = window.scrollY
    const to = camera.start + (camera.end - camera.start) * 0.9
    const start = performance.now()
    const takeover = new AbortController()
    for (const type of ['wheel', 'touchstart']) {
      window.addEventListener(type, () => takeover.abort(), { signal: takeover.signal, passive: true })
    }
    const step = (now: number) => {
      if (takeover.signal.aborted) return
      const k = Math.min(1, (now - start) / SCROLL_MS)
      window.scrollTo(0, from + (to - from) * easeInOutCubic(k))
      if (k < 1) requestAnimationFrame(step)
      else takeover.abort()
    }
    requestAnimationFrame(step)
  }

  const events = { onPlay: () => setPaused(false), onPause: () => setPaused(true) }
  return { paused, muted, togglePlay, toggleSound, show, events }
}
