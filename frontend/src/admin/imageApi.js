import { env } from '@/config/env'
import { apiClient } from '@/services'

const REFERENCE = /\/api\/images\?id=([a-f0-9]{32})/g

/** Every uploaded-photo id mentioned anywhere inside a piece of content. */
export function imageIds(content) {
  const found = new Set()
  JSON.stringify(content ?? null).replace(REFERENCE, (_, id) => {
    found.add(id)
    return ''
  })
  return found
}

const toBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(new Error('That photo could not be read.'))
    reader.readAsDataURL(blob)
  })

/** Sends a converted WebP to the server and reports progress (0-100). Resolves with the photo's URL. */
export async function uploadImage(blob, onProgress) {
  const data = await toBase64(blob)
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', `${env.apiBaseUrl}/images`)
    request.withCredentials = true
    request.timeout = 60_000
    request.setRequestHeader('Content-Type', 'application/json')
    request.setRequestHeader('Accept', 'application/json')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100))
    }
    request.onload = () => {
      let body = null
      try {
        body = JSON.parse(request.responseText)
      } catch {
        // not JSON: handled below
      }
      if (request.status >= 200 && request.status < 300 && body?.url) return resolve(body.url)
      reject(Object.assign(new Error(body?.message ?? 'The photo could not be uploaded.'), { status: request.status }))
    }
    request.onerror = () => reject(new Error('Network error. Check the connection and try again.'))
    request.ontimeout = () => reject(new Error('The upload took too long. Check the connection and try again.'))
    request.send(JSON.stringify({ data }))
  })
}

/** Asks the server to delete photos nobody uses any more. It keeps any that saved content still shows. */
export const deleteImages = (ids) => Promise.allSettled([...ids].map((id) => apiClient.delete('/images', { params: { id } })))
