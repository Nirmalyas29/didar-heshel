/*
 * Turns a picked photo into a small WebP cropped to the shape of its slot.
 * It all happens in the browser, so the server never handles the large original.
 *
 * Two converters are downloaded from jsDelivr only when a file needs them (versions pinned):
 *   - HEIC/HEIF (iPhone photos) in browsers that cannot open them
 *   - WebP encoding in browsers whose canvas cannot write it (Safari)
 */
const HEIC_SCRIPT = 'https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js'
const WEBP_ENCODER = 'https://cdn.jsdelivr.net/npm/@jsquash/webp@1.5.0/codec/enc/webp_enc.js'

const TARGET_BYTES = 150 * 1024
const MAX_INPUT_BYTES = 40 * 1024 * 1024
const QUALITIES = [82, 72, 62, 52]

function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image() // applies the camera's rotation (EXIF) by itself
    img.onload = () => resolve({ img, release: () => URL.revokeObjectURL(url) })
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This browser cannot open that file. Use JPG, PNG, WebP, GIF, BMP, AVIF, SVG or HEIC.'))
    }
    img.src = url
  })
}

let heicReady
function loadHeic() {
  heicReady ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = HEIC_SCRIPT
    script.onload = () => resolve(window.HeicTo)
    script.onerror = () => {
      heicReady = undefined
      script.remove()
      reject(new Error('The HEIC converter could not be downloaded. Check the connection and try again.'))
    }
    document.head.append(script)
  })
  return heicReady
}

async function open(file) {
  try {
    return await loadImage(file)
  } catch (error) {
    if (!/\.(heic|heif)$/i.test(file.name) && !/hei[cf]/i.test(file.type)) throw error
    const convert = await loadHeic()
    return loadImage(await convert({ blob: file, type: 'image/jpeg', quality: 0.92 }))
  }
}

let encoderReady
async function encodeWithWasm(canvas, quality) {
  encoderReady ??= import(/* @vite-ignore */ WEBP_ENCODER)
    .then(({ default: factory }) => factory({ noInitialRun: true }))
    .catch(() => {
      encoderReady = undefined
      throw new Error('The WebP converter could not be downloaded. Check the connection and try again.')
    })
  const encoder = await encoderReady
  const { data, width, height } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
  // libwebp's defaults; the encoder needs every one of them.
  const bytes = encoder.encode(data, width, height, {
    quality, target_size: 0, target_PSNR: 0, method: 4, sns_strength: 50, filter_strength: 60, filter_sharpness: 0,
    filter_type: 1, partitions: 0, segments: 4, pass: 1, show_compressed: 0, preprocessing: 0, autofilter: 0,
    partition_limit: 0, alpha_compression: 1, alpha_filtering: 1, alpha_quality: 100, lossless: 0, exact: 0,
    image_hint: 0, emulate_jpeg_size: 0, thread_level: 0, low_memory: 0, near_lossless: 100, use_delta_palette: 0,
    use_sharp_yuv: 0,
  })
  if (!bytes) throw new Error('That photo could not be converted.')
  return new Blob([bytes], { type: 'image/webp' })
}

async function encode(canvas, quality) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality / 100))
  // A browser that cannot write WebP silently hands back a PNG instead.
  return blob?.type === 'image/webp' ? blob : encodeWithWasm(canvas, quality)
}

/** @returns {Promise<{ blob: Blob, width: number, height: number }>} centre-cropped to width:height, never enlarged. */
export async function imageToWebp(file, [width, height]) {
  if (file.size > MAX_INPUT_BYTES) throw new Error('That file is larger than 40 MB.')
  const { img, release } = await open(file)
  try {
    // An SVG may not declare a size of its own.
    const sourceWidth = img.naturalWidth || width
    const sourceHeight = img.naturalHeight || height
    const ratio = width / height
    const cropWidth = Math.min(sourceWidth, sourceHeight * ratio)
    const cropHeight = cropWidth / ratio
    const canvas = document.createElement('canvas')

    for (let outWidth = Math.max(1, Math.round(Math.min(width, cropWidth))); ; outWidth = Math.round(outWidth * 0.8)) {
      canvas.width = outWidth
      canvas.height = Math.max(1, Math.round(outWidth / ratio))
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      context.drawImage(img, (sourceWidth - cropWidth) / 2, (sourceHeight - cropHeight) / 2, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height)
      for (const quality of QUALITIES) {
        const blob = await encode(canvas, quality)
        if (blob.size <= TARGET_BYTES || (quality === QUALITIES.at(-1) && outWidth <= 320)) {
          return { blob, width: canvas.width, height: canvas.height }
        }
      }
    }
  } finally {
    release()
  }
}
