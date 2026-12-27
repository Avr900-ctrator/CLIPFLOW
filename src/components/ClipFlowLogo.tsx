interface Props {
  size?: number;
  className?: string;
}

export default function ClipFlowLogo({ size = 32, className = '' }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="clipflow-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7C3AED" />
            <stop offset="1" stopColor="#06B6D4" />
          </linearGradient>
          <filter id="clipflow-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#clipflow-glow)">
          <path
            d="M10 18 L27 32 L10 46"
            stroke="url(#clipflow-g)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.7"
          />
          <path
            d="M54 18 L37 32 L54 46"
            stroke="url(#clipflow-g)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.7"
          />
          <path d="M26 20 L45 32 L26 44 Z" fill="url(#clipflow-g)" />
        </g>
      </svg>
      <span
        className="font-display font-extrabold tracking-tight text-text"
        style={{ fontSize: size * 0.52, letterSpacing: '-0.02em' }}
      >
        ClipFlow
      </span>
    </span>
  );
}
