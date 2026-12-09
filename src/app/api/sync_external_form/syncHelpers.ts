import axios from 'axios'

export interface SanitizedSyncError {
  body: {
    error: {
      message: string
      code?: string
      status?: number
    }
  }
  httpStatus: number
}

/**
 * Share a single in-flight async execution across concurrent callers and reset once settled.
 */
export const createSingleFlight = (fn: () => Promise<void>) => {
  let inFlight: Promise<void> | null = null
  return async (): Promise<void> => {
    if (!inFlight) {
      inFlight = fn().finally(() => {
        inFlight = null
      })
    }
    return inFlight
  }
}

/**
 * Strip Axios request config/query params (including JOTFORM_API) from logged and returned errors.
 */
export const sanitizeSyncError = (error: unknown): SanitizedSyncError => {
  const message = error instanceof Error ? error.message : 'Unknown sync error'
  const code = axios.isAxiosError(error) ? error.code : undefined
  const status = axios.isAxiosError(error) ? error.response?.status : undefined

  return {
    body: {
      error: {
        message,
        code,
        status,
      },
    },
    httpStatus: status === 429 ? 429 : 500,
  }
}
