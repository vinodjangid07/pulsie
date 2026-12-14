import Link from "next/link";
import { RESPONDER_DICTIONARIES } from "@/lib/i18n/dictionaries";

const EN = RESPONDER_DICTIONARIES.en.ui;

export default function TagNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F7F5] text-[#0E0E0E] p-4">
      <main id="main" tabIndex={-1} className="w-full max-w-md rounded-2xl bg-white p-7 space-y-4">
        <div className="inline-flex h-8 px-3 items-center justify-center rounded-lg bg-[#D61F1F] text-white text-xs font-bold tabular">
          SOS 404
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{EN.tagNotFoundTitle}</h1>
        <p className="text-sm leading-relaxed text-[#575752]">{EN.tagNotFoundBody}</p>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#0E0E0E] px-6 text-sm font-semibold text-white hover:bg-[#262624]"
        >
          Go to Pulsie Home
        </Link>
      </main>
    </div>
  );
}
