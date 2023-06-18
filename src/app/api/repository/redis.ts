import { createClient } from 'redis';

const redisClient = createClient(process.env.REDIS_URL ? { socket: { host: process.env.REDIS_URL } } : {});

redisClient.on('error', err => console.log('Redis Client Error', err));

redisClient.connect();

redisClient.get('key');

export { redisClient };
