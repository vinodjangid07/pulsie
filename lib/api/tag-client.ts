import type { User } from "firebase/auth";
import type { TagInput, TagProfile } from "@/lib/types/tag";

export interface ApiValidationIssue {
  path: string;
  message: string;
}

export class ApiClientError extends Error {
  status: number;
  issues?: ApiValidationIssue[];

  constructor(message: string, status: number, issues?: ApiValidationIssue[]) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.issues = issues;
  }
}

async function authorizedFetch(
  user: User,
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const execute = async (forceRefresh: boolean) => {
    const token = await user.getIdToken(forceRefresh);
    const headers = new Headers(init?.headers);
    headers.set("Authorization", `Bearer ${token}`);
    if (init?.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(input, { ...init, headers });
  };

  const firstRes = await execute(false);
  if (firstRes.status === 401) {
    return execute(true);
  }
  return firstRes;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    issues?: ApiValidationIssue[];
  } & T;

  if (!res.ok) {
    throw new ApiClientError(
      data.error ?? "Request failed.",
      res.status,
      data.issues
    );
  }

  return data;
}

export async function fetchOwnerTag(user: User): Promise<TagProfile | null> {
  const res = await authorizedFetch(user, "/api/tag", { method: "GET" });
  const data = await parseJsonOrThrow<{ tag: TagProfile | null }>(res);
  return data.tag;
}

export async function saveOwnerTag(
  user: User,
  payload: TagInput
): Promise<TagProfile> {
  const res = await authorizedFetch(user, "/api/tag", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ tag: TagProfile }>(res);
  return data.tag;
}

export async function removeOwnerTag(user: User): Promise<boolean> {
  const res = await authorizedFetch(user, "/api/tag", { method: "DELETE" });
  const data = await parseJsonOrThrow<{ deleted: boolean }>(res);
  return data.deleted;
}
