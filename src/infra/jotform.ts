import axios, { AxiosError } from 'axios'

export const strapiAxiosInstance = axios.create({
  baseURL: process.env.STRAPI_URL,
  timeout: 1000,
  headers: {
    Authorization: `bearer ${process.env.STRAPI_ACCESS_TOKEN}`,
  },
})

export const jotformAxiosInstance = axios.create({
  baseURL: `https://api.jotform.com`,
  timeout: 10000,
})

export const axioErrorHandling = (error: AxiosError): never => {
  const err = new Error(`
  Error code: ${error.code}
  Error message: ${error.message}
  `)
  throw err
}
