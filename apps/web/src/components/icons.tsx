import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  strokeWidth?: number;
};

const baseProps = (size: number, strokeWidth: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
});

export function SearchIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <circle cx="11" cy="11" r="7.5" />
      <path d="m20.5 20.5-4.1-4.1" />
    </svg>
  );
}

export function CloseIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function SearchEmptyIcon({
  size = 40,
  strokeWidth = 1.35,
  ...props
}: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <circle cx="11" cy="11" r="7.5" />
      <path d="m20.5 20.5-4.1-4.1M8.5 8.5l5 5m0-5-5 5" />
    </svg>
  );
}

export function SpinnerIcon({ size = 20, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <path d="M12 3a9 9 0 1 1-9 9" />
    </svg>
  );
}

export function SunIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

export function MoonIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <path d="M20.35 14.35A8.5 8.5 0 0 1 9.65 3.65a8.5 8.5 0 1 0 10.7 10.7Z" />
    </svg>
  );
}

export function RssIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <path d="M4.5 4.5a15 15 0 0 1 15 15M4.5 11.5a8 8 0 0 1 8 8" />
      <circle cx="5.5" cy="18.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ClockIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.75" />
    </svg>
  );
}

export function InfoIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 16v-4.5M12 8.25h.01" />
    </svg>
  );
}

export function BoardIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <rect x="3.5" y="4.5" width="5" height="15" rx="1.5" />
      <rect x="11" y="4.5" width="9.5" height="6.25" rx="1.5" />
      <rect x="11" y="13.25" width="9.5" height="6.25" rx="1.5" />
    </svg>
  );
}

export function ExternalLinkIcon({
  size = 18,
  strokeWidth = 1.75,
  ...props
}: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <path d="M14 4.5h5.5V10M10.5 13.5 19.5 4.5" />
      <path d="M19.5 14v3.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2H10" />
    </svg>
  );
}

export function CopyIcon({ size = 16, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4.5a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2H13a2 2 0 0 1 2 2V5" />
    </svg>
  );
}

export function CheckIcon({ size = 16, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function AdvertorialIcon({
  size = 15,
  strokeWidth = 1.85,
  ...props
}: IconProps) {
  return (
    <svg {...baseProps(size, strokeWidth)} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8.2v4.3M12 15.6h.01" />
    </svg>
  );
}

export function GitHubIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 .297C5.37.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.043-1.61-4.043-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.73.083-.73 1.205.085 1.838 1.237 1.838 1.237 1.07 1.835 2.807 1.305 3.492.998.108-.776.42-1.305.763-1.605-2.665-.305-5.467-1.335-5.467-5.93 0-1.31.47-2.382 1.235-3.222-.124-.303-.535-1.523.117-3.176 0 0 1.008-.322 3.3 1.23a11.51 11.51 0 0 1 3-.404c1.02.005 2.047.138 3 .404 2.29-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.873.12 3.176.77.84 1.232 1.912 1.232 3.222 0 4.607-2.807 5.62-5.48 5.917.43.372.823 1.102.823 2.222 0 1.606-.015 2.9-.015 3.293 0 .32.216.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}
