import { Suspense } from "react";
import type { Metadata } from "next";
import Script from "next/script";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { MotionEngine } from "@/components/motion/MotionEngine";
import { switzer } from "@/app/fonts";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://pulsie.vinodjangid.site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pulsie SOS Tag | Emergency Medical QR Sticker",
    template: "%s | Pulsie SOS Tag",
  },
  description:
    "A compact QR tag for your helmet, phone case, or wallet that shows responders your blood group, allergies, and contacts in their own language.",
  keywords: [
    "emergency QR tag",
    "medical ID QR sticker",
    "helmet SOS sticker",
    "ICE emergency card",
    "blood group QR",
    "Pulsie SOS Tag",
  ],
  authors: [{ name: "Vinod Jangid", url: "https://github.com/vinodjangid07" }],
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    url: siteUrl,
    locale: "en_US",
    siteName: "Pulsie SOS Tag",
    title: "Pulsie SOS Tag | Emergency Medical QR Sticker",
    description:
      "Update anytime without reprinting. Auto-translated medical codes and one-tap emergency contacts.",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pulsie SOS Tag",
    description: "A tiny QR sticker that speaks for you when you can't.",
    images: ["/og.png"],
  },
};

const flagsScript = `document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${switzer.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Script id="motion-flags" strategy="beforeInteractive">
          {flagsScript}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div id="curtain" aria-hidden="true">
          <div className="curtain__panel" />
        </div>
        <AuthProvider>{children}</AuthProvider>
        <Suspense fallback={null}>
          <MotionEngine />
        </Suspense>
      </body>
    </html>
  );
}
