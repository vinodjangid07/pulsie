import Link from "next/link";
import { create as createQr } from "qrcode";
import { SketchUnderline } from "@/components/brand/SketchUnderline";
import { VitalPulseStrip } from "@/components/brand/VitalPulseStrip";
import { HeroQrSpecimen } from "@/components/home/HeroQrSpecimen";
import { TelemetryStage } from "@/components/home/TelemetryStage";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { FloodAnchor, FloodLink } from "@/components/ui/FloodAction";

const HERO_QR = createQr("https://pulsie.app", { errorCorrectionLevel: "H" });
const HERO_QR_SIZE = HERO_QR.modules.size;
const HERO_QR_BITS = Array.from(HERO_QR.modules.data, (v) => (v ? "1" : "0")).join("");

const CAPABILITIES = [
  {
    num: "01",
    title: "Permanent short link",
    copy: "Your printed sticker stores only a 7-character link. Update medications, allergies, or emergency contacts from any device and every existing sticker stays current.",
  },
  {
    num: "02",
    title: "Speaks the scanner’s language",
    copy: "Blood group, allergies, and conditions are saved as standardized picklist codes, so responders read your card in their phone’s native language.",
  },
  {
    num: "03",
    title: "Helmet, phone, wallet & lock screen",
    copy: "Print razor-sharp stickers with 30% scratch-recovery QR codes, or export a custom 1170 × 2532 lock-screen wallpaper positioned cleanly below the clock.",
  },
  {
    num: "04",
    title: "Visibility control & instant deletion",
    copy: "Hide sensitive conditions anytime with minimal visibility mode, or erase every record permanently in one click so the tag stops resolving immediately.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Fill your clinical profile",
    copy: "Select your blood group, severe allergies (or add custom ones), medical conditions, blood-thinner warning, and up to two emergency contacts.",
  },
  {
    num: "02",
    title: "Print stickers or save lock screen",
    copy: "Print exact-size helmet (35 mm), phone case (45 mm), and ISO wallet cards, or download your lock-screen wallpaper PNG.",
  },
  {
    num: "03",
    title: "Scan without login, update anytime",
    copy: "Responders open the triage screen in one scan with no app required. Edit details or delete your data permanently whenever you need.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#0E0E0E]">
      <SiteHeader currentPath="/" />

      <main id="main" tabIndex={-1} className="flex-1">
        <section className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-8 sm:px-8 sm:pt-10 lg:px-12 lg:min-h-[calc(100svh-88px)] flex flex-col justify-between gap-10">
          <div className="my-auto grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              <h1 className="text-[clamp(2.65rem,5.4vw,5.25rem)] font-medium tracking-[-0.045em] leading-[0.95] text-[#0E0E0E] lg:-ml-[0.03em]">
                One tiny QR sticker that speaks when you{" "}
                <SketchUnderline>can’t.</SketchUnderline>
              </h1>

              <p className="max-w-[46ch] text-base sm:text-lg leading-[1.58] text-[#575752]">
                Built for bike riders, severe allergies, elderly parents, and kids. Stick it on a helmet, phone case, or wallet card so responders scan without an app and read critical medical details in their own language.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <FloodLink
                  href="/dashboard"
                  variant="dark"
                  magnetic="0.18"
                  className="min-h-12 px-7 text-sm font-semibold whitespace-nowrap"
                >
                  Create Your SOS Tag
                </FloodLink>
                <FloodAnchor
                  href="#how-it-works"
                  variant="light"
                  className="min-h-12 px-7 text-sm font-semibold whitespace-nowrap"
                >
                  See How It Works
                </FloodAnchor>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-[230px] sm:w-[296px] lg:w-[336px] xl:w-[368px]">
                <HeroQrSpecimen bits={HERO_QR_BITS} size={HERO_QR_SIZE} />
              </div>
            </div>
          </div>

          <VitalPulseStrip />
        </section>

        <TelemetryStage />

        <section className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2
                data-reveal="up"
                className="text-3xl font-medium tracking-[-0.03em] leading-[1.06] sm:text-4xl"
              >
                Built for roadside emergencies and everyday gear.
              </h2>
              <p className="max-w-md text-base leading-[1.6] text-[#575752]">
                Designed to load fast on weak mobile networks and stay readable in direct sunlight, rain, or low light.
              </p>
            </div>

            <div className="lg:col-span-6 lg:col-start-7 grid gap-x-12 gap-y-12 sm:grid-cols-2">
              {CAPABILITIES.map((item) => (
                <article
                  key={item.num}
                  data-reveal="up"
                  className="space-y-2.5"
                >
                  <p className="text-xs font-semibold text-[#575752] tabular">
                    {item.num}
                  </p>
                  <h3 className="text-xl font-medium tracking-[-0.02em] text-[#0E0E0E]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                    {item.copy}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="w-full bg-white py-20 sm:py-28"
        >
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-14">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl space-y-2.5">
                <h2 className="text-3xl font-medium tracking-[-0.03em] leading-[1.06] sm:text-4xl">
                  Set up in three minutes.
                </h2>
                <p className="text-base leading-[1.6] text-[#575752]">
                  No hardware subscription and no app download required for responders.
                </p>
              </div>
              <FloodLink
                href="/dashboard"
                variant="dark"
                className="min-h-12 px-7 text-sm font-semibold self-start sm:self-auto"
              >
                Create Your SOS Tag
              </FloodLink>
            </div>

            <div className="grid gap-12 md:grid-cols-3 lg:gap-16">
              {STEPS.map((step) => (
                <div key={step.num} className="space-y-3">
                  <p className="text-xs font-semibold text-[#575752] tabular">
                    {step.num}
                  </p>
                  <h3 className="text-xl font-medium tracking-[-0.02em] text-[#0E0E0E]">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                    {step.copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="grid gap-12 md:grid-cols-2 lg:gap-20">
            <div className="space-y-3">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-[#0E0E0E]">
                Collect only what a responder needs
              </h2>
              <p className="max-w-[52ch] text-sm sm:text-base leading-[1.6] text-[#575752]">
                Anyone who finds and scans your sticker can view active fields. Never enter home addresses, Aadhaar/SSN, or government ID numbers.
              </p>
              <div className="pt-1">
                <Link
                  href="/privacy"
                  className="inline-flex min-h-10 items-center text-sm font-semibold"
                >
                  <span className="inline-link">Read privacy commitments</span>
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-[#0E0E0E]">
                Not a medical device or official ID
              </h2>
              <p className="max-w-[52ch] text-sm sm:text-base leading-[1.6] text-[#575752]">
                Pulsie is an informational aid and does not replace an official medical ID or alert bracelet. First responders may not scan QR tags in every situation.
              </p>
              <div className="pt-1">
                <Link
                  href="/safety"
                  className="inline-flex min-h-10 items-center text-sm font-semibold"
                >
                  <span className="inline-link">Read safety disclosures</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
