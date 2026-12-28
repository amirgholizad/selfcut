import React from 'react';

/** Small stroke icons on a 24px grid. Paths from Lucide (ISC licence), except Sparkle. */
export type IconProps = {size?: number; color?: string; stroke?: number; style?: React.CSSProperties};

const Svg: React.FC<IconProps & {children: React.ReactNode}> = ({size = 24, color = 'currentColor', stroke = 2, style, children}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{display: 'block', flexShrink: 0, ...style}}
  >
    {children}
  </svg>
);

export const IconCheck: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Svg>
);
export const IconArrowRight: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </Svg>
);
export const IconLock: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <rect width="18" height="11" x="3" y="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Svg>
);
export const IconPlus: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </Svg>
);
export const Sparkle: React.FC<IconProps> = ({size = 24, color = 'currentColor', style}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flexShrink: 0, ...style}}>
    <path d="M12 1.5c.5 4.9 2.2 8.6 9.6 10.5-7.4 1.9-9.1 5.6-9.6 10.5-.5-4.9-2.2-8.6-9.6-10.5C9.8 10.1 11.5 6.4 12 1.5Z" fill={color} />
  </svg>
);
