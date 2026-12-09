import { afterEach, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  AxiosError,
  AxiosHeaders,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios'
import { jotformAxiosInstance } from '@/infra/jotform'

const makeResponse = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
  headers: Record<string, string> = {}
): AxiosResponse => ({
  data,
  status,
  statusText: String(status),
  headers,
  config,
})

const makeHttpError = (
  config: InternalAxiosRequestConfig,
  status: number,
  headers: Record<string, string> = {},
  code = 'ERR_BAD_REQUEST'
): AxiosError => {
  const response = makeResponse(config, status, { error: status }, headers)
  return new AxiosError(`HTTP ${status}`, code, config, undefined, response)
}

describe('jotformAxiosInstance retry interceptor', () => {
  const originalAdapter = jotformAxiosInstance.defaults.adapter
  const originalSetTimeout = global.setTimeout
  const originalWarn = console.warn
  let recordedDelays: number[] = []
  let warnLogs: string[] = []

  beforeEach(() => {
    recordedDelays = []
    warnLogs = []
    global.setTimeout = ((
      fn: (...args: unknown[]) => void,
      ms?: number,
      ...args: unknown[]
    ) => {
      recordedDelays.push(ms ?? 0)
      fn(...args)
      return 0 as unknown as NodeJS.Timeout
    }) as typeof global.setTimeout

    console.warn = (...args: unknown[]) => {
      warnLogs.push(
        args
          .map((item) => (typeof item === 'string' ? item : JSON.stringify(item)))
          .join(' ')
      )
    }
  })

  afterEach(() => {
    jotformAxiosInstance.defaults.adapter = originalAdapter
    global.setTimeout = originalSetTimeout
    console.warn = originalWarn
  })

  it('retries HTTP 429 with exponential backoff (1000ms, 2000ms) and resolves', async () => {
    let attempts = 0
    jotformAxiosInstance.defaults.adapter = async (config) => {
      attempts += 1
      if (attempts < 3) {
        throw makeHttpError(config, 429)
      }
      return makeResponse(config, 200, { content: ['ok'] })
    }

    const res = await jotformAxiosInstance.get(
      '/form/123/submissions?apiKey=TEST_SECRET_KEY&limit=1000'
    )
    assert.equal(res.status, 200)
    assert.deepEqual(res.data, { content: ['ok'] })
    assert.equal(attempts, 3)
    assert.deepEqual(recordedDelays, [1000, 2000])
  })

  it('honors numeric retry-after header and caps large delays at 10000ms', async () => {
    let attempts = 0
    jotformAxiosInstance.defaults.adapter = async (config) => {
      attempts += 1
      if (attempts === 1) {
        throw makeHttpError(config, 429, { 'retry-after': '3' })
      }
      if (attempts === 2) {
        throw makeHttpError(config, 429, { 'retry-after': '60' })
      }
      return makeResponse(config, 200, { content: [] })
    }

    const res = await jotformAxiosInstance.get('/form/123/submissions')
    assert.equal(res.status, 200)
    assert.equal(attempts, 3)
    assert.deepEqual(recordedDelays, [3000, 10000])
  })

  it('rejects after 3 retries (4 total attempts) on persistent 429', async () => {
    let attempts = 0
    jotformAxiosInstance.defaults.adapter = async (config) => {
      attempts += 1
      throw makeHttpError(config, 429)
    }

    await assert.rejects(
      () => jotformAxiosInstance.get('/form/123/submissions'),
      (err: unknown) => err instanceof AxiosError && err.response?.status === 429
    )
    assert.equal(attempts, 4)
    assert.deepEqual(recordedDelays, [1000, 2000, 4000])
  })

  it('retries HTTP 503 and ECONNABORTED errors', async () => {
    let attempts = 0
    jotformAxiosInstance.defaults.adapter = async (config) => {
      attempts += 1
      if (attempts === 1) {
        throw makeHttpError(config, 503, {}, 'ERR_BAD_RESPONSE')
      }
      if (attempts === 2) {
        throw new AxiosError(
          'timeout',
          'ECONNABORTED',
          config ?? { headers: new AxiosHeaders() }
        )
      }
      return makeResponse(config, 200, { ok: true })
    }

    const res = await jotformAxiosInstance.get('/form/123/submissions')
    assert.equal(res.status, 200)
    assert.equal(attempts, 3)
    assert.deepEqual(recordedDelays, [1000, 2000])
  })

  it('does not retry HTTP 400 or 401 client errors', async () => {
    for (const status of [400, 401]) {
      let attempts = 0
      recordedDelays = []
      jotformAxiosInstance.defaults.adapter = async (config) => {
        attempts += 1
        throw makeHttpError(config, status)
      }

      await assert.rejects(
        () => jotformAxiosInstance.get('/form/123/submissions'),
        (err: unknown) =>
          err instanceof AxiosError && err.response?.status === status
      )
      assert.equal(attempts, 1)
      assert.deepEqual(recordedDelays, [])
    }
  })

  it('never logs the apiKey query string in console.warn retry logs', async () => {
    let attempts = 0
    const secret = 'SUPER_SECRET_JOTFORM_KEY_12345'
    jotformAxiosInstance.defaults.adapter = async (config) => {
      attempts += 1
      if (attempts === 1) {
        throw makeHttpError(config, 429)
      }
      return makeResponse(config, 200, { ok: true })
    }

    await jotformAxiosInstance.get(
      `/form/123/submissions?apiKey=${secret}&limit=1000`
    )
    assert.equal(warnLogs.length, 1)
    assert.equal(warnLogs[0].includes(secret), false)
    assert.equal(warnLogs[0].includes('apiKey'), false)
  })
})
