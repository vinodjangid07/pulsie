import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type FloodVariant = "dark" | "light" | "paper";

const VARIANT_CLASSES: Record<FloodVariant, string> = {
  dark: "btn-flood--dark",
  light: "btn-flood--light",
  paper: "btn-flood--paper",
};

interface FloodLinkProps extends Omit<ComponentPropsWithoutRef<typeof Link>, "className"> {
  variant?: FloodVariant;
  magnetic?: string;
  className?: string;
  children: ReactNode;
}

export function FloodLink({
  variant = "dark",
  magnetic,
  className = "",
  children,
  ...props
}: FloodLinkProps) {
  return (
    <Link
      {...props}
      data-fill=""
      data-magnetic={magnetic}
      className={`btn-flood ${VARIANT_CLASSES[variant]} inline-flex items-center justify-center rounded-full ${className}`}
    >
      <span className="btn-flood__base">{children}</span>
      <span className="btn-flood__fill" aria-hidden="true">
        {children}
      </span>
    </Link>
  );
}

interface FloodAnchorProps extends ComponentPropsWithoutRef<"a"> {
  variant?: FloodVariant;
  magnetic?: string;
  children: ReactNode;
}

export function FloodAnchor({
  variant = "light",
  magnetic,
  className = "",
  children,
  ...props
}: FloodAnchorProps) {
  return (
    <a
      {...props}
      data-fill=""
      data-magnetic={magnetic}
      className={`btn-flood ${VARIANT_CLASSES[variant]} inline-flex items-center justify-center rounded-full ${className}`}
    >
      <span className="btn-flood__base">{children}</span>
      <span className="btn-flood__fill" aria-hidden="true">
        {children}
      </span>
    </a>
  );
}

interface FloodButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: FloodVariant;
  magnetic?: string;
  children: ReactNode;
}

export function FloodButton({
  variant = "dark",
  magnetic,
  className = "",
  children,
  ...props
}: FloodButtonProps) {
  return (
    <button
      {...props}
      data-fill=""
      data-magnetic={magnetic}
      className={`btn-flood ${VARIANT_CLASSES[variant]} inline-flex items-center justify-center rounded-full cursor-pointer ${className}`}
    >
      <span className="btn-flood__base">{children}</span>
      <span className="btn-flood__fill" aria-hidden="true">
        {children}
      </span>
    </button>
  );
}
