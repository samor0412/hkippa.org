import { createClient, RedisClientType } from 'redis'

let redisClient: RedisClientType

const getRedisClient = async () => {
  if (redisClient) {
    return redisClient
  }

  redisClient = createClient(
    process.env.REDIS_URL
      ? {
          url: process.env.REDIS_URL,
          // Below config is for the issue mentioned in https://github.com/redis/node-redis/issues/2205
          disableOfflineQueue: false,
          pingInterval: 5 * 60 * 1000,
        }
      : {}
  )

  redisClient.on('error', (error) =>
    console.error(`Redis Client Error : ${error}`)
  )

  console.log('Redis Connecting...')

  await redisClient.connect()

  console.log('Redis Connected')

  return redisClient
}

export { getRedisClient }
