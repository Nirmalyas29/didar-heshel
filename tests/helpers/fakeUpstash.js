import { createServer } from 'node:http'

/**
 * Minimal in-process imitation of Upstash's REST API (single command,
 * /pipeline and /multi-exec) — enough to exercise the real @upstash/redis
 * client over HTTP without network access or real credentials.
 * It does NOT prove behaviour of the real Upstash service.
 */
export async function startFakeUpstash({ token = 'test-token' } = {}) {
  const data = new Map() // key -> { value, expiresAt }
  const commands = [] // log of executed commands, for assertions

  const live = (key) => {
    const entry = data.get(key)
    if (entry?.expiresAt && entry.expiresAt <= Date.now()) data.delete(key)
    return data.get(key)
  }

  function run([name, ...args]) {
    const cmd = String(name).toUpperCase()
    commands.push([cmd, ...args])
    switch (cmd) {
      case 'PING':
        return 'PONG'
      case 'GET':
        return live(args[0])?.value ?? null
      case 'SET': {
        const [key, value, ...opts] = args
        const exIndex = opts.findIndex((o) => String(o).toUpperCase() === 'EX')
        data.set(key, {
          value: String(value),
          expiresAt: exIndex >= 0 ? Date.now() + Number(opts[exIndex + 1]) * 1000 : null,
        })
        return 'OK'
      }
      case 'DEL':
        return args.filter((key) => data.delete(key)).length
      case 'INCR': {
        const entry = live(args[0])
        const next = Number(entry?.value ?? 0) + 1
        data.set(args[0], { value: String(next), expiresAt: entry?.expiresAt ?? null })
        return next
      }
      case 'EXPIRE': {
        const [key, seconds, option] = args
        const entry = live(key)
        if (!entry) return 0
        if (String(option).toUpperCase() === 'NX' && entry.expiresAt) return 0
        entry.expiresAt = Date.now() + Number(seconds) * 1000
        return 1
      }
      case 'TTL': {
        const entry = live(args[0])
        if (!entry) return -2
        return entry.expiresAt ? Math.ceil((entry.expiresAt - Date.now()) / 1000) : -1
      }
      default:
        throw new Error(`ERR unknown command '${name}'`)
    }
  }

  // The client asks for base64-encoded string results by default.
  const encode = (request, value) =>
    request.headers['upstash-encoding'] === 'base64' && typeof value === 'string'
      ? Buffer.from(value).toString('base64')
      : value

  const server = createServer((request, response) => {
    let raw = ''
    request.on('data', (chunk) => (raw += chunk))
    request.on('end', () => {
      const send = (status, body) => {
        response.writeHead(status, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify(body))
      }

      if (request.headers.authorization !== `Bearer ${token}`) {
        return send(401, { error: 'Unauthorized' })
      }

      try {
        const body = JSON.parse(raw)
        if (request.url === '/pipeline' || request.url === '/multi-exec') {
          return send(
            200,
            body.map((command) => {
              try {
                return { result: encode(request, run(command)) }
              } catch (error) {
                return { error: error.message }
              }
            }),
          )
        }
        return send(200, { result: encode(request, run(body)) })
      } catch (error) {
        return send(400, { error: error.message })
      }
    })
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()

  return {
    url: `http://127.0.0.1:${port}`,
    token,
    data,
    commands,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

/** Point the app's Redis env vars at a fake (or any) server; returns a restore function. */
export function setRedisEnv({ url, token }) {
  const previous = {
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  }
  const apply = (name, value) => (value === undefined ? delete process.env[name] : (process.env[name] = value))
  apply('UPSTASH_REDIS_REST_URL', url)
  apply('UPSTASH_REDIS_REST_TOKEN', token)
  return () => {
    apply('UPSTASH_REDIS_REST_URL', previous.url)
    apply('UPSTASH_REDIS_REST_TOKEN', previous.token)
  }
}

/** Mimics the `res` helpers Vercel adds to Node functions. */
export function createRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) {
      res.headers[name.toLowerCase()] = value
      return res
    },
    status(code) {
      res.statusCode = code
      return res
    },
    json(payload) {
      res.body = payload
      return res
    },
    end(payload) {
      res.body = payload
      return res
    },
  }
  return res
}
