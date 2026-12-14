import Link from "next/link";

interface PulsieLogoProps {
  href?: string;
  inverted?: boolean;
}

export function PulsieLogo({ href = "/", inverted = false }: PulsieLogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-10 items-center gap-3"
      aria-label="Pulsie home"
    >
      <span
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
          inverted ? "bg-[#F7F7F5]" : "bg-[#0E0E0E]"
        }`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 13H6.5L9 5L12.5 19L15.5 9.5L17.5 13H22"
            stroke="#D61F1F"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-base font-semibold tracking-[-0.02em]">
        Pulsie
      </span>
    </Link>
  );
}
