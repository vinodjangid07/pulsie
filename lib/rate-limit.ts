import { createHash } from "node:crypto";

export const SCAN_COOLDOWN_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 5000;

const scanCooldownMap = new Map<string, number>();

export function getScanRateLimitKey(ip: string, shortId: string): string {
  return createHash("sha256")
    .update(`${ip || "unknown"}:${shortId}`)
    .digest("hex");
}

export function resolveTrustedClientIp(reqHeaders: Headers): string {
  // Prefer platform-set headers over client-controlled X-Forwarded-For values.
  const nfIp = reqHeaders.get("x-nf-client-connection-ip")?.trim();
  if (nfIp) return nfIp;

  const cfIp = reqHeaders.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const realIp = reqHeaders.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFor = reqHeaders.get("x-forwarded-for");
  if (forwardedFor) {
    const parts = forwardedFor
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }

  return "unknown";
}

export function shouldRecordScan(ip: string, shortId: string): boolean {
  const now = Date.now();
  const key = getScanRateLimitKey(ip, shortId);
  const lastSeen = scanCooldownMap.get(key);

  if (lastSeen !== undefined && now - lastSeen < SCAN_COOLDOWN_MS) {
    return false;
  }

  if (scanCooldownMap.size >= MAX_CACHE_ENTRIES) {
    for (const [entryKey, timestamp] of scanCooldownMap.entries()) {
      if (now - timestamp >= SCAN_COOLDOWN_MS) {
        scanCooldownMap.delete(entryKey);
      }
    }
    if (scanCooldownMap.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = scanCooldownMap.keys().next().value;
      if (oldestKey) {
        scanCooldownMap.delete(oldestKey);
      }
    }
  }

  scanCooldownMap.set(key, now);
  return true;
}
