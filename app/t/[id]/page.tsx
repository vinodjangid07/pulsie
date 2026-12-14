import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { after, connection } from "next/server";
import { ResponderCard } from "@/components/responder/ResponderCard";
import {
  getTagByShortId,
  recordTagScanIfAllowed,
} from "@/lib/firebase/tags-repo";
import { detectLocale } from "@/lib/i18n/detect";
import { isValidShortId } from "@/lib/id";
import { resolveTrustedClientIp } from "@/lib/rate-limit";
import { toPublicTagProjection } from "@/lib/validation/tag";

export const metadata: Metadata = {
  title: "Emergency SOS Profile",
  description: "Emergency medical profile, severe allergies, and responder contacts.",
  robots: {
    index: false,
    follow: false,
  },
};

interface ScanPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
}

async function ScanContent({ params, searchParams }: ScanPageProps) {
  await connection();
  const reqHeaders = await headers();
  const { id } = await params;
  const { lang } = await searchParams;

  if (!isValidShortId(id)) {
    notFound();
  }

  const tag = await getTagByShortId(id);
  if (!tag) {
    notFound();
  }

  const acceptLanguage = reqHeaders.get("accept-language");
  const initialLocale = detectLocale(acceptLanguage, lang);
  const clientIp = resolveTrustedClientIp(reqHeaders);

  after(async () => {
    try {
      await recordTagScanIfAllowed(id, clientIp);
    } catch (err) {
      console.error("[/t/[id]] Failed to record scan:", err);
    }
  });

  const publicTag = toPublicTagProjection(tag);
  return <ResponderCard tag={publicTag} initialLocale={initialLocale} />;
}

export default function ScanPage(props: ScanPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F7F5] p-5">
          <div className="mx-auto max-w-xl space-y-4 pt-6">
            <div className="h-28 rounded-2xl bg-white animate-pulse" />
            <div className="h-24 rounded-2xl bg-[#ECECE8] animate-pulse" />
            <div className="h-44 rounded-2xl bg-white animate-pulse" />
          </div>
        </div>
      }
    >
      <ScanContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
