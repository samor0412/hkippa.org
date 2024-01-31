import axios from 'axios'

export const strapiAxiosInstance = axios.create({
  baseURL: process.env.STRAPI_URL,
  timeout: 1000,
  headers: {
    Authorization: `bearer ${process.env.STRAPI_ACCESS_TOKEN}`,
  },
})
