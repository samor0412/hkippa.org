/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    STRAPI_WEB_URL: process.env.STRAPI_WEB_URL,
    STRAPI_ACCESS_TOKEN: process.env.STRAPI_ACCESS_TOKEN,
  },
}

module.exports = nextConfig
