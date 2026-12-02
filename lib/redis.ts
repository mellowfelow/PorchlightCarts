import { Redis } from '@upstash/redis';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Checks 5 common Upstash / Vercel Storage credential prefix variants automatically.
 * Falls back cleanly to a local server-side JSON store in /tmp when Redis env vars are pending,
 * so the Reply Portal and checkout work immediately in preview and local development.
 */
function resolveUpstashCredentials(): { url: string; token: string } | null {
  const candidates: Array<[string, string]> = [
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
    ['STORAGE_REST_API_URL', 'STORAGE_REST_API_TOKEN'],
    ['REDIS_REST_API_URL', 'REDIS_REST_API_TOKEN'],
    ['VERCEL_KV_REST_API_URL', 'VERCEL_KV_REST_API_TOKEN'],
  ];

  for (const [urlKey, tokenKey] of candidates) {
    const url = process.env[urlKey]?.trim();
    const token = process.env[tokenKey]?.trim();
    if (url && token) {
      return { url, token };
    }
  }
  return null;
}

let cachedRedis: Redis | null | undefined;

export function getRedisClient(): Redis | null {
  if (cachedRedis !== undefined) return cachedRedis;
  const creds = resolveUpstashCredentials();
  if (!creds) {
    cachedRedis = null;
    return null;
  }
  cachedRedis = new Redis({ url: creds.url, token: creds.token });
  return cachedRedis;
}

export function isRedisConfigured(): boolean {
  return resolveUpstashCredentials() !== null;
}

// Local fallback persistence for environments where Upstash Redis is not yet connected
const FALLBACK_FILE = path.join('/tmp', 'porchlight-carts-store.json');

interface FallbackStoreData {
  hashes: Record<string, Record<string, string>>;
  strings: Record<string, string>;
}

function readFallbackStore(): FallbackStoreData {
  try {
    if (fs.existsSync(FALLBACK_FILE)) {
      const raw = fs.readFileSync(FALLBACK_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<FallbackStoreData>;
      return {
        hashes: parsed.hashes || {},
        strings: parsed.strings || {},
      };
    }
  } catch {
    // Recover gracefully if temp file is unreadable
  }
  return { hashes: {}, strings: {} };
}

function writeFallbackStore(data: FallbackStoreData): void {
  try {
    const tmpFile = `${FALLBACK_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data), 'utf8');
    fs.renameSync(tmpFile, FALLBACK_FILE);
  } catch {
    // Ignore write failures on read-only filesystems
  }
}

export async function hashSet<T>(hashKey: string, field: string, value: T): Promise<void> {
  const serialized = JSON.stringify(value);
  const redis = getRedisClient();
  if (redis) {
    await redis.hset(hashKey, { [field]: serialized });
    return;
  }
  const store = readFallbackStore();
  if (!store.hashes[hashKey]) store.hashes[hashKey] = {};
  store.hashes[hashKey][field] = serialized;
  writeFallbackStore(store);
}

export async function hashGet<T>(hashKey: string, field: string): Promise<T | null> {
  const redis = getRedisClient();
  if (redis) {
    const val = await redis.hget<unknown>(hashKey, field);
    if (val === null || val === undefined) return null;
    if (typeof val === 'string') {
      try {
        return JSON.parse(val) as T;
      } catch {
        return null;
      }
    }
    return val as T;
  }
  const store = readFallbackStore();
  const raw = store.hashes[hashKey]?.[field];
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function hashGetAll<T>(hashKey: string): Promise<T[]> {
  const redis = getRedisClient();
  if (redis) {
    const map = await redis.hgetall<Record<string, unknown>>(hashKey);
    if (!map) return [];
    const results: T[] = [];
    for (const val of Object.values(map)) {
      if (typeof val === 'string') {
        try {
          results.push(JSON.parse(val) as T);
        } catch {
          // skip malformed
        }
      } else if (val && typeof val === 'object') {
        results.push(val as T);
      }
    }
    return results;
  }
  const store = readFallbackStore();
  const bucket = store.hashes[hashKey] || {};
  const results: T[] = [];
  for (const raw of Object.values(bucket)) {
    try {
      results.push(JSON.parse(raw) as T);
    } catch {
      // skip malformed
    }
  }
  return results;
}

export async function hashDelete(hashKey: string, field: string): Promise<boolean> {
  const redis = getRedisClient();
  if (redis) {
    const removed = await redis.hdel(hashKey, field);
    return removed > 0;
  }
  const store = readFallbackStore();
  if (store.hashes[hashKey] && field in store.hashes[hashKey]) {
    delete store.hashes[hashKey][field];
    writeFallbackStore(store);
    return true;
  }
  return false;
}

export async function kvGet(key: string): Promise<string | null> {
  const redis = getRedisClient();
  if (redis) {
    const val = await redis.get<string>(key);
    return val ?? null;
  }
  const store = readFallbackStore();
  return store.strings[key] ?? null;
}

export async function kvSet(key: string, value: string): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    await redis.set(key, value);
    return;
  }
  const store = readFallbackStore();
  store.strings[key] = value;
  writeFallbackStore(store);
}
