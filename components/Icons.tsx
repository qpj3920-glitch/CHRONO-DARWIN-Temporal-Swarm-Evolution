type IconProps = { size?: number; className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function ArrowRight({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M2.5 8h11M9.5 4l4 4-4 4" />
    </svg>
  );
}

export function ArrowDown({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M8 2.5v11M4 9.5l4 4 4-4" />
    </svg>
  );
}

export function PlayIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <path d="M4.5 2.8 13 8l-8.5 5.2V2.8Z" fill="currentColor" />
    </svg>
  );
}

export function PauseIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <rect x="3.5" y="2.5" width="3" height="11" fill="currentColor" />
      <rect x="9.5" y="2.5" width="3" height="11" fill="currentColor" />
    </svg>
  );
}

export function RewindIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M6 3.5 2.5 6.5 6 9.5" />
      <path d="M2.8 6.5h5.1a4 4 0 1 1-3.4 6.1" />
    </svg>
  );
}

export function LockIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <rect x="3.5" y="7" width="9" height="6.5" rx="0.8" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2M8 9.8v1.4" />
    </svg>
  );
}

export function CheckIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M2.8 8.6 6.3 12l6.9-8" />
    </svg>
  );
}

export function AlertIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M8 2 14.5 13.5h-13L8 2Z" />
      <path d="M8 6.2v3.4M8 11.6v.2" />
    </svg>
  );
}

export function SpinnerIcon({ size = 14, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
      style={{ animation: "spin 900ms linear infinite" }}
    >
      <circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.6" />
      <path d="M8 2.2A5.8 5.8 0 0 1 13.8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BeaconIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className={className} {...base}>
      <circle cx="10" cy="10" r="1.6" fill="currentColor" stroke="none" />
      <path d="M6.4 6.4a5 5 0 0 0 0 7.2M13.6 6.4a5 5 0 0 1 0 7.2M3.8 3.8a8.6 8.6 0 0 0 0 12.4M16.2 3.8a8.6 8.6 0 0 1 0 12.4" />
    </svg>
  );
}

export function BrandMark({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect x="0.5" y="0.5" width="31" height="31" rx="4" fill="rgba(8,11,16,0.6)" stroke="rgba(108,240,194,0.35)" />
      <path d="M8 8h6v3H11v10h3v3H8V8Z" fill="#6CF0C2" />
      <path d="M24 8h-6v3h3v10h-3v3h6V8Z" fill="#9AEAFF" />
      <circle cx="16" cy="16" r="2.4" fill="#FFB703" />
    </svg>
  );
}

export function GridIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <rect x="2.5" y="2.5" width="4.5" height="4.5" />
      <rect x="9" y="2.5" width="4.5" height="4.5" />
      <rect x="2.5" y="9" width="4.5" height="4.5" />
      <rect x="9" y="9" width="4.5" height="4.5" />
    </svg>
  );
}

export function TimelineIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M2.5 4.5h11M2.5 8h7M2.5 11.5h9" />
      <circle cx="12.5" cy="8" r="1.4" />
    </svg>
  );
}

export function SignalIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M2.5 12.5V10M6 12.5V7.5M9.5 12.5V5M13 12.5V2.5" />
    </svg>
  );
}

export function SkullIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} {...base}>
      <path d="M8 2.2c2.9 0 4.8 2 4.8 4.6 0 1.7-.8 2.6-1.5 3.4-.5.5-.6 1-.6 1.7H5.3c0-.7-.1-1.2-.6-1.7C4 9.4 3.2 8.5 3.2 6.8c0-2.6 1.9-4.6 4.8-4.6Z" />
      <path d="M6 12h4M6.5 14h3" />
      <path d="M6.3 7.2h.1M9.6 7.2h.1" strokeWidth="2" />
    </svg>
  );
}
