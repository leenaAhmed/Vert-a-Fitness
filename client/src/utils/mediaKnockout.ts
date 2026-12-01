import { decompressFrames, parseGIF } from 'gifuct-js'

/**
 * The exercise media has a white background baked in. To show it on black we
 * flood-fill from the image border: only white pixels *connected to the edge*
 * become transparent, so white highlights inside the figure stay intact.
 * Pixels on the figure's outline that are light (anti-aliasing toward white)
 * are faded so they don't leave a bright halo on black.
 */

export interface MediaFrame {
  image: ImageData
  delay: number // ms
}

export interface ProcessedMedia {
  width: number
  height: number
  frames: MediaFrame[]
}

// A pixel counts as background if its darkest channel is at least this light.
// GIFs have a pure white palette background; JPEG thumbnails have compression noise.
const BG_THRESHOLD = { gif: 242, image: 226 }
// Outline pixels lighter than this are partially faded toward transparent.
const FRINGE_START = 170

function knockOut(img: ImageData, threshold: number) {
  const { width: w, height: h, data } = img
  const n = w * h
  const removed = new Uint8Array(n)
  const queue = new Int32Array(n)
  let head = 0
  let tail = 0

  const isBg = (p: number) => {
    const i = p * 4
    return data[i + 3] === 0 || Math.min(data[i], data[i + 1], data[i + 2]) >= threshold
  }
  const seed = (p: number) => {
    if (!removed[p] && isBg(p)) {
      removed[p] = 1
      queue[tail++] = p
    }
  }

  for (let x = 0; x < w; x++) {
    seed(x)
    seed((h - 1) * w + x)
  }
  for (let y = 0; y < h; y++) {
    seed(y * w)
    seed(y * w + w - 1)
  }
  while (head < tail) {
    const p = queue[head++]
    const x = p % w
    if (x > 0) seed(p - 1)
    if (x < w - 1) seed(p + 1)
    if (p >= w) seed(p - w)
    if (p < n - w) seed(p + w)
  }

  for (let p = 0; p < n; p++) {
    const i = p * 4
    if (removed[p]) {
      data[i + 3] = 0
      continue
    }
    const x = p % w
    const touchesBg =
      (x > 0 && removed[p - 1]) ||
      (x < w - 1 && removed[p + 1]) ||
      (p >= w && removed[p - w]) ||
      (p < n - w && removed[p + w])
    if (touchesBg) {
      const light = Math.min(data[i], data[i + 1], data[i + 2])
      if (light > FRINGE_START) {
        data[i + 3] = Math.round(data[i + 3] * ((255 - light) / (255 - FRINGE_START)))
      }
    }
  }
  return img
}

async function processImage(url: string): Promise<ProcessedMedia> {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.decoding = 'async'
  img.src = url
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0)
  const data = knockOut(ctx.getImageData(0, 0, canvas.width, canvas.height), BG_THRESHOLD.image)
  return { width: canvas.width, height: canvas.height, frames: [{ image: data, delay: 0 }] }
}

async function processGif(url: string): Promise<ProcessedMedia> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Media ${res.status}`)
  const gif = parseGIF(await res.arrayBuffer())
  const parsed = decompressFrames(gif, true)
  const { width, height } = gif.lsd

  // Composite each frame onto the full canvas, honouring GIF disposal methods.
  const screen = new Uint8ClampedArray(width * height * 4)
  const frames: MediaFrame[] = []
  let restore: Uint8ClampedArray | null = null

  for (const frame of parsed) {
    const { top, left, width: fw, height: fh } = frame.dims
    if (frame.disposalType === 3) restore = screen.slice()

    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const src = (y * fw + x) * 4
        if (frame.patch[src + 3] === 0) continue
        const sx = left + x
        const sy = top + y
        if (sx >= width || sy >= height) continue
        const dst = (sy * width + sx) * 4
        screen[dst] = frame.patch[src]
        screen[dst + 1] = frame.patch[src + 1]
        screen[dst + 2] = frame.patch[src + 2]
        screen[dst + 3] = 255
      }
    }

    const image = knockOut(new ImageData(screen.slice(), width, height), BG_THRESHOLD.gif)
    frames.push({ image, delay: Math.max(frame.delay || 100, 20) })

    if (frame.disposalType === 2) {
      for (let y = top; y < Math.min(top + fh, height); y++) {
        screen.fill(0, (y * width + left) * 4, (y * width + Math.min(left + fw, width)) * 4)
      }
    } else if (frame.disposalType === 3 && restore) {
      screen.set(restore)
    }
  }
  return { width, height, frames }
}

// Small cache so moving between screens doesn't re-process the same media.
const MAX_CACHED = 60
const cache = new Map<string, Promise<ProcessedMedia>>()

export function loadMedia(url: string): Promise<ProcessedMedia> {
  const hit = cache.get(url)
  if (hit) {
    cache.delete(url)
    cache.set(url, hit) // mark as recently used
    return hit
  }
  const job = (url.toLowerCase().endsWith('.gif') ? processGif(url) : processImage(url)).catch((err) => {
    cache.delete(url)
    throw err
  })
  cache.set(url, job)
  if (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value!)
  return job
}
