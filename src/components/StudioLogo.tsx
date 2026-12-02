import { useId } from 'react';

interface StudioLogoProps {
  size?: number;
  className?: string;
}

export function StudioLogo({ size = 32, className = '' }: StudioLogoProps) {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const mainGradId = `vellum-grad-${safeId}`;
  const innerGradId = `vellum-inner-${safeId}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={mainGradId}
          x1="4"
          y1="4"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1F4E43" />
          <stop offset="52%" stopColor="#358877" />
          <stop offset="100%" stopColor="#CF8E3E" />
        </linearGradient>
        <linearGradient
          id={innerGradId}
          x1="10"
          y1="12"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4FA892" />
          <stop offset="100%" stopColor="#D99B4E" />
        </linearGradient>
      </defs>

      <rect
        x="3.5"
        y="3.5"
        width="33"
        height="33"
        rx="10"
        fill={`url(#${mainGradId})`}
        fillOpacity="0.1"
        stroke={`url(#${mainGradId})`}
        strokeWidth="2"
      />
      <path
        d="M12.5 13.5L20 26.5L27.5 13.5"
        stroke={`url(#${mainGradId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 13.5L20 19.8L23.5 13.5"
        stroke={`url(#${innerGradId})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
