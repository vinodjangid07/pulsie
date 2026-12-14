import Link from "next/link";
import { PulsieLogo } from "@/components/brand/PulsieLogo";

interface SiteFooterProps {
  maxWidthClass?: string;
}

export function SiteFooter({
  maxWidthClass = "w-full max-w-[1440px] px-5 sm:px-8 lg:px-12",
}: SiteFooterProps) {
  return (
    <footer className="border-t border-[rgba(14,14,14,0.12)] bg-[#EFEFEA] text-[#0E0E0E]">
      <div className={`mx-auto ${maxWidthClass} py-12 sm:py-16`}>
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-6 space-y-4">
            <PulsieLogo />
            <p className="max-w-sm text-sm leading-relaxed text-[#575752]">
              A compact emergency medical QR tag system for bike riders, families, and travelers. Informational aid only; not a certified medical device.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold text-[#0E0E0E]">Product</p>
            <ul className="space-y-1 text-sm text-[#575752]">
              <li>
                <Link
                  href="/dashboard"
                  className="nav-draw min-h-9 inline-flex items-center hover:text-[#0E0E0E]"
                >
                  Owner Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/print"
                  className="nav-draw min-h-9 inline-flex items-center hover:text-[#0E0E0E]"
                >
                  Print Kit &amp; Wallpaper
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold text-[#0E0E0E]">Trust &amp; Safety</p>
            <ul className="space-y-1 text-sm text-[#575752]">
              <li>
                <Link
                  href="/privacy"
                  className="nav-draw min-h-9 inline-flex items-center hover:text-[#0E0E0E]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/safety"
                  className="nav-draw min-h-9 inline-flex items-center hover:text-[#0E0E0E]"
                >
                  Safety Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[rgba(14,14,14,0.10)] pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#575752]">
          <span>Pulsie SOS Tag</span>
          <p>
            Designed &amp; built by{" "}
            <a
              href="https://github.com/vinodjangid07"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-link font-medium text-[#0E0E0E]"
            >
              Vinod Jangid
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
