import { createClient } from 'redis';

const redisClient = createClient(process.env.REDIS_URL ? {
    url: process.env.REDIS_URL,
    // Below config is for the issue mentioned in https://github.com/redis/node-redis/issues/2205
    disableOfflineQueue: true
} : {});

redisClient.on("error", (error) => console.error(`Redis Client Error : ${error}`));

redisClient.connect().then(() => console.log("Redis Connected"));

export { redisClient };
