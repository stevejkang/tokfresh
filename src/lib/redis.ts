import { Redis } from "@upstash/redis";

// Without these (e.g. local dev with no .env), every command retries before
// failing and stalls the request for seconds, so callers should skip Redis.
export const isRedisConfigured = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
);

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});
