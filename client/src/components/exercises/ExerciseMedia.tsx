import { useEffect, useRef, useState } from 'react'
import { loadMedia } from '../../utils/mediaKnockout'

interface Props {
  src: string
  alt: string
  className?: string
}

/**
 * An exercise image or animated GIF drawn on a black background, with the
 * white background removed (see utils/mediaKnockout). Loads when it scrolls
 * into view and only animates while visible.
 */
export default function ExerciseMedia({ src, alt, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '200px',
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [failed])

  useEffect(() => {
    if (!visible) return
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false
    let raf = 0

    loadMedia(src)
      .then((media) => {
        if (cancelled) return
        canvas.width = media.width
        canvas.height = media.height
        const ctx = canvas.getContext('2d')!
        let index = 0
        ctx.putImageData(media.frames[0].image, 0, 0)
        if (media.frames.length < 2) return

        let last = performance.now()
        const tick = (now: number) => {
          if (now - last >= media.frames[index].delay) {
            last = now
            index = (index + 1) % media.frames.length
            ctx.putImageData(media.frames[index].image, 0, 0)
          }
          raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      })
      .catch(() => !cancelled && setFailed(true))

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
    }
  }, [src, visible])

  // If processing fails (e.g. the image host blocks it), show the original.
  if (failed) return <img className={className} src={src} alt={alt} loading="lazy" />

  return <canvas ref={canvasRef} className={className} role="img" aria-label={alt} width={180} height={180} />
}
