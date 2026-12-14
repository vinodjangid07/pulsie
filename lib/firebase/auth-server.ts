import type { NextRequest } from "next/server";
import { getAdminAuth } from "@/lib/firebase/admin";

export class UnauthorizedError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export async function requireAuthenticatedUid(req: NextRequest): Promise<string> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing Bearer token.");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new UnauthorizedError("Empty Bearer token.");
  }

  // Initialize Admin SDK first so missing credentials return 500 instead of 401.
  const adminAuth = getAdminAuth();

  try {
    const decoded = await adminAuth.verifyIdToken(token, true);
    return decoded.uid;
  } catch (err) {
    console.error("[auth-server] verifyIdToken failed:", err);
    throw new UnauthorizedError("Invalid or expired session token.");
  }
}
