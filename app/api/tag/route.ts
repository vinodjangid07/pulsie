import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { FirebaseAdminConfigError } from "@/lib/firebase/admin";
import { requireAuthenticatedUid, UnauthorizedError } from "@/lib/firebase/auth-server";
import {
  deleteOwnerTag,
  getTagByOwnerUid,
  upsertOwnerTag,
} from "@/lib/firebase/tags-repo";
import { tagInputSchema } from "@/lib/validation/tag";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

function jsonNoStore(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

function handleError(error: unknown) {
  if (error instanceof UnauthorizedError) {
    return jsonNoStore({ error: error.message }, 401);
  }
  if (error instanceof FirebaseAdminConfigError) {
    return jsonNoStore({ error: error.message }, 500);
  }
  console.error("[/api/tag] Unexpected error:", error);
  return jsonNoStore({ error: "An unexpected server error occurred." }, 500);
}

export async function GET(req: NextRequest) {
  try {
    const uid = await requireAuthenticatedUid(req);
    const tag = await getTagByOwnerUid(uid);
    return jsonNoStore({ tag }, 200);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const uid = await requireAuthenticatedUid(req);

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return jsonNoStore({ error: "Invalid JSON payload." }, 400);
    }

    const parsed = tagInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonNoStore(
        {
          error: "Validation failed.",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        400
      );
    }

    const tag = await upsertOwnerTag(uid, parsed.data);
    revalidatePath(`/t/${tag.shortId}`);
    return jsonNoStore({ tag }, 200);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const uid = await requireAuthenticatedUid(req);
    const deletedShortId = await deleteOwnerTag(uid);
    if (deletedShortId) {
      revalidatePath(`/t/${deletedShortId}`);
    }
    return jsonNoStore({ deleted: Boolean(deletedShortId) }, 200);
  } catch (error) {
    return handleError(error);
  }
}
