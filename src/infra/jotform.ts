import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  __retryCount?: number
}

const MAX_JOTFORM_RETRIES = 3
const BASE_RETRY_DELAY_MS = 1000
const MAX_RETRY_AFTER_MS = 10000

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

export const strapiAxiosInstance = axios.create({
  baseURL: process.env.STRAPI_URL,
  timeout: 1000,
  headers: {
    Authorization: `bearer ${process.env.STRAPI_ACCESS_TOKEN}`,
  },
})

export const jotformAxiosInstance = axios.create({
  baseURL: `https://api.jotform.com`,
  timeout: 30000,
})

jotformAxiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableRequestConfig | undefined
    if (!config) {
      return Promise.reject(error)
    }

    const status = error.response?.status
    const isRetryableStatus =
      status === 429 ||
      (typeof status === 'number' && status >= 500 && status < 600)
    const isNetworkOrTimeout = !error.response || error.code === 'ECONNABORTED'
    const retryCount = config.__retryCount ?? 0

    if (
      (!isRetryableStatus && !isNetworkOrTimeout) ||
      retryCount >= MAX_JOTFORM_RETRIES
    ) {
      return Promise.reject(error)
    }

    config.__retryCount = retryCount + 1

    const retryAfterHeader = error.response?.headers?.['retry-after']
    const retryAfterSeconds = Number(retryAfterHeader)
    const delayMs =
      !Number.isNaN(retryAfterSeconds) && retryAfterSeconds > 0
        ? Math.min(retryAfterSeconds * 1000, MAX_RETRY_AFTER_MS)
        : BASE_RETRY_DELAY_MS * Math.pow(2, config.__retryCount - 1)

    console.warn('[Jotform] retrying request', {
      status: status ?? error.code,
      retryCount: config.__retryCount,
      delayMs,
    })

    await sleep(delayMs)
    return jotformAxiosInstance(config)
  }
)

export const axioErrorHandling = (error: AxiosError): never => {
  const err = new Error(`
  Error code: ${error.code}
  Error message: ${error.message}
  `)
  throw err
}
