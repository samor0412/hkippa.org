import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { AxiosError, AxiosHeaders, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { createSingleFlight, sanitizeSyncError } from '@/app/api/sync_external_form/syncHelpers'

describe('createSingleFlight', () => {
  it('shares a single execution across concurrent callers and resets after completion', async () => {
    let callCount = 0
    let release!: () => void
    const fn = createSingleFlight(async () => {
      callCount += 1
      await new Promise<void>((resolve) => {
        release = resolve
      })
    })

    const p1 = fn()
    const p2 = fn()
    const p3 = fn()
    assert.equal(callCount, 1)

    release()
    await Promise.all([p1, p2, p3])

    const p4 = fn()
    assert.equal(callCount, 2)
    release()
    await p4
  })

  it('resets after a rejection so subsequent callers can retry', async () => {
    let callCount = 0
    const fn = createSingleFlight(async () => {
      callCount += 1
      if (callCount === 1) {
        throw new Error('transient error')
      }
    })

    await assert.rejects(() => fn(), /transient error/)
    assert.equal(callCount, 1)

    await fn()
    assert.equal(callCount, 2)
  })
})

describe('sanitizeSyncError', () => {
  it('redacts config/url/apiKey and preserves HTTP 429 status', () => {
    const config: InternalAxiosRequestConfig = {
      headers: new AxiosHeaders(),
      url: '/form/263412071976459/submissions?apiKey=SECRET_TEST_KEY&limit=1000',
    }
    const response: AxiosResponse = {
      data: { error: 'rate limit' },
      status: 429,
      statusText: 'Too Many Requests',
      headers: {},
      config,
    }
    const err = new AxiosError(
      'Request failed with status code 429',
      'ERR_BAD_REQUEST',
      config,
      { secret: 'SECRET_TEST_KEY' },
      response
    )

    const sanitized = sanitizeSyncError(err)
    assert.equal(sanitized.httpStatus, 429)
    assert.deepEqual(sanitized.body, {
      error: {
        message: 'Request failed with status code 429',
        code: 'ERR_BAD_REQUEST',
        status: 429,
      },
    })

    const serialized = JSON.stringify(sanitized)
    assert.equal(serialized.includes('SECRET_TEST_KEY'), false)
    assert.equal(serialized.includes('config'), false)
    assert.equal(serialized.includes('apiKey'), false)
  })

  it('returns HTTP 500 for non-429 AxiosError and generic Error', () => {
    const config: InternalAxiosRequestConfig = {
      headers: new AxiosHeaders(),
      url: '/form/1/submissions?apiKey=SECRET_TEST_KEY',
    }
    const response: AxiosResponse = {
      data: {},
      status: 503,
      statusText: 'Service Unavailable',
      headers: {},
      config,
    }
    const axios503 = new AxiosError(
      'Service Unavailable',
      'ERR_BAD_RESPONSE',
      config,
      undefined,
      response
    )

    const r1 = sanitizeSyncError(axios503)
    assert.equal(r1.httpStatus, 500)
    assert.equal(r1.body.error.status, 503)
    assert.equal(JSON.stringify(r1).includes('SECRET_TEST_KEY'), false)

    const r2 = sanitizeSyncError(new Error('Redis connection refused'))
    assert.equal(r2.httpStatus, 500)
    assert.deepEqual(r2.body, {
      error: {
        message: 'Redis connection refused',
        code: undefined,
        status: undefined,
      },
    })
  })
})
