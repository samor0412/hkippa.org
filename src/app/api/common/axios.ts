import axios from 'axios'

export const striapiAxiosInstance = axios.create({
  baseURL: process.env.STRIAPI_URL,
  timeout: 1000,
  headers: {
    Authorization: `bearer ${process.env.STRIAPI_ACCESS_TOKEN}`,
  },
})
