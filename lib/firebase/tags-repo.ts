import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { generateShortId, isValidShortId } from "@/lib/id";
import {
  getScanRateLimitKey,
  SCAN_COOLDOWN_MS,
  shouldRecordScan,
} from "@/lib/rate-limit";
import type { TagInput, TagProfile } from "@/lib/types/tag";

const TAGS_COLLECTION = "tags";
const USERS_COLLECTION = "users";
const RATE_LIMITS_COLLECTION = "rateLimits";

interface UserPointerDoc {
  shortId: string;
  updatedAt: string;
}

export async function getTagByOwnerUid(uid: string): Promise<TagProfile | null> {
  const db = getAdminDb();
  const userSnap = await db.collection(USERS_COLLECTION).doc(uid).get();
  if (!userSnap.exists) {
    return null;
  }

  const pointer = userSnap.data() as UserPointerDoc | undefined;
  if (!pointer?.shortId || !isValidShortId(pointer.shortId)) {
    return null;
  }

  const tagSnap = await db.collection(TAGS_COLLECTION).doc(pointer.shortId).get();
  if (!tagSnap.exists) {
    return null;
  }

  return tagSnap.data() as TagProfile;
}

export async function getTagByShortId(shortId: string): Promise<TagProfile | null> {
  if (!isValidShortId(shortId)) {
    return null;
  }
  const db = getAdminDb();
  const snap = await db.collection(TAGS_COLLECTION).doc(shortId).get();
  if (!snap.exists) {
    return null;
  }
  return snap.data() as TagProfile;
}

export async function upsertOwnerTag(uid: string, input: TagInput): Promise<TagProfile> {
  const db = getAdminDb();
  const userRef = db.collection(USERS_COLLECTION).doc(uid);

  return db.runTransaction(async (tx) => {
    const now = new Date().toISOString();
    const userSnap = await tx.get(userRef);

    if (userSnap.exists) {
      const pointer = userSnap.data() as UserPointerDoc;
      const tagRef = db.collection(TAGS_COLLECTION).doc(pointer.shortId);
      const tagSnap = await tx.get(tagRef);

      if (tagSnap.exists) {
        const existing = tagSnap.data() as TagProfile;
        const updated: TagProfile = {
          ...existing,
          ...input,
          updatedAt: now,
        };
        tx.set(tagRef, updated);
        tx.set(userRef, { shortId: existing.shortId, updatedAt: now });
        return updated;
      }
    }

    let shortId = generateShortId();
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidateRef = db.collection(TAGS_COLLECTION).doc(shortId);
      const candidateSnap = await tx.get(candidateRef);
      if (!candidateSnap.exists) {
        break;
      }
      shortId = generateShortId();
      if (attempt === 4) {
        throw new Error("Failed to allocate a unique short ID. Please retry.");
      }
    }

    const created: TagProfile = {
      shortId,
      ownerUid: uid,
      ...input,
      createdAt: now,
      updatedAt: now,
      scanCount: 0,
      lastScannedAt: null,
    };

    const newTagRef = db.collection(TAGS_COLLECTION).doc(shortId);
    tx.set(newTagRef, created);
    tx.set(userRef, { shortId, updatedAt: now });

    return created;
  });
}

export async function deleteOwnerTag(uid: string): Promise<string | null> {
  const db = getAdminDb();
  const userRef = db.collection(USERS_COLLECTION).doc(uid);

  return db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) {
      return null;
    }

    const pointer = userSnap.data() as UserPointerDoc;
    if (pointer?.shortId) {
      const tagRef = db.collection(TAGS_COLLECTION).doc(pointer.shortId);
      tx.delete(tagRef);
    }
    tx.delete(userRef);
    return pointer?.shortId ?? null;
  });
}

export async function recordTagScanIfAllowed(
  shortId: string,
  ip: string
): Promise<boolean> {
  if (!isValidShortId(shortId)) return false;
  if (!shouldRecordScan(ip, shortId)) return false;

  const db = getAdminDb();
  const key = getScanRateLimitKey(ip, shortId);
  const limitRef = db.collection(RATE_LIMITS_COLLECTION).doc(key);
  const tagRef = db.collection(TAGS_COLLECTION).doc(shortId);

  return db.runTransaction(async (tx) => {
    const now = Date.now();
    const [limitSnap, tagSnap] = await Promise.all([
      tx.get(limitRef),
      tx.get(tagRef),
    ]);

    if (!tagSnap.exists) {
      return false;
    }

    const limitData = limitSnap.data() as { expiresAtMs?: number } | undefined;
    if (
      typeof limitData?.expiresAtMs === "number" &&
      limitData.expiresAtMs > now
    ) {
      return false;
    }

    const expiresAtMs = now + SCAN_COOLDOWN_MS;
    tx.set(limitRef, {
      expiresAtMs,
      expireAt: Timestamp.fromMillis(expiresAtMs),
    });

    tx.update(tagRef, {
      scanCount: FieldValue.increment(1),
      lastScannedAt: new Date(now).toISOString(),
    });

    return true;
  });
}
