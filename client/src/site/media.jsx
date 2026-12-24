import { useEffect, useRef, useState } from 'react'

export function useNear(margin = '400px') {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNear(true)
        observer.disconnect()
      }
    }, { rootMargin: margin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [margin])
  return [ref, near]
}

/** Nothing is downloaded for a video until the visitor scrolls near it. */
export function LazyVideo({ video, poster, label, className }) {
  const [ref, near] = useNear()
  return (
    <video ref={ref} aria-label={label} controls playsInline className={className}
      poster={near && poster ? poster : undefined}
      preload={near && !poster ? 'metadata' : 'none'}
      src={near ? video : undefined} />
  )
}

/** Muted autoplay once in view, as on the original page. */
export function ExplainerVideo({ video, videoMobile, poster, posterMobile, label, className }) {
  const [ref, near] = useNear('0px')
  const [mobile, setMobile] = useState(null)
  useEffect(() => {
    if (!near) return
    const media = window.matchMedia('(width < 48rem)')
    const update = () => setMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [near])
  const source = mobile === null ? '' : mobile ? videoMobile || video : video
  useEffect(() => {
    if (!source) return undefined
    const element = ref.current
    const play = () => {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) element.play().catch(() => {})
    }
    let player
    let disposed = false
    const hls = /\.m3u8(?:[?#]|$)/i.test(source)
    if (hls && !element.canPlayType('application/vnd.apple.mpegurl')) {
      import('hls.js').then(({ default: Hls }) => {
        if (disposed || !Hls.isSupported()) return
        player = new Hls({ enableWorker: false })
        player.on(Hls.Events.MANIFEST_PARSED, play)
        player.loadSource(source)
        player.attachMedia(element)
      }).catch(() => {})
    } else {
      element.src = source
      play()
    }
    return () => {
      disposed = true
      player?.destroy()
      element.removeAttribute('src')
      element.load()
    }
  }, [source, ref])
  return (
    <video ref={ref} aria-label={label} controls muted loop playsInline preload="none" className={className}
      poster={mobile === null ? undefined : mobile ? posterMobile || poster : poster} />
  )
}

/** Decorative background as a real image, so it can load lazily. */
export function Backdrop({ src, className = '', eager = false }) {
  if (!src) return null
  return (
    <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async"
      className={`pointer-events-none absolute inset-0 -z-10 size-full ${className}`} />
  )
}

export function Photo({ src, alt = '', className = '', ...props }) {
  return src ? <img src={src} alt={alt} loading="lazy" decoding="async" className={className} {...props} /> : null
}
