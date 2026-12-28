import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {alpha} from './anim';
import {Mode, useTheme} from './theme';

/**
 * The design's background, drawn once behind every scene by the timeline so it
 * carries on through transitions. Never static: the light breathes slowly.
 */
export const Background: React.FC<{mode: Mode; glow?: number}> = ({mode, glow = 1}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const theme = useTheme();
  const base = theme[mode].background;
  const k = theme.background.strength * glow;
  const breathe = 1 + Math.sin(t * 0.8) * 0.04;
  const sway = Math.sin(t * 0.5) * 2.5;
  const a = (o: number) => alpha(theme.accent, Math.min(1, o * k));

  const layers: string[] = [];
  let size: string | undefined;
  if (theme.background.style === 'glow') {
    if (mode === 'dark') {
      layers.push(
        `radial-gradient(ellipse ${54 * breathe}% ${32 * breathe}% at ${50 + sway * 0.6}% 108%, ${a(0.8)}, ${a(0.42)} 42%, transparent 76%)`,
        `radial-gradient(ellipse ${94 * breathe}% ${70 * breathe}% at ${50 + sway}% 122%, ${a(0.5)}, ${a(0.2)} 42%, transparent 78%)`,
      );
    } else {
      layers.push(
        `radial-gradient(ellipse 46% 42% at ${8 + sway}% 106%, ${a(0.2)}, ${a(0.07)} 48%, transparent 72%)`,
        `radial-gradient(ellipse 40% 38% at ${94 - sway}% 108%, ${a(0.16)}, transparent 70%)`,
      );
    }
  } else if (theme.background.style === 'mesh') {
    const o = mode === 'dark' ? 0.34 : 0.18;
    layers.push(
      `radial-gradient(circle at ${18 + sway * 2}% ${22 - sway}%, ${a(o)}, transparent 42%)`,
      `radial-gradient(circle at ${84 - sway}% ${74 + sway * 2}%, ${a(o * 0.8)}, transparent 46%)`,
      `radial-gradient(circle at ${60 + sway}% ${8 + sway}%, ${a(o * 0.4)}, transparent 40%)`,
    );
  } else if (theme.background.style === 'grid') {
    const line = alpha(theme[mode].text, Math.min(1, 0.055 * k));
    layers.push(`linear-gradient(${line} 1px, transparent 1px)`, `linear-gradient(90deg, ${line} 1px, transparent 1px)`);
    size = '80px 80px';
  }

  return (
    <AbsoluteFill style={{backgroundColor: base}}>
      {layers.length ? <AbsoluteFill style={{backgroundImage: layers.join(', '), backgroundSize: size}} /> : null}
      {theme.background.style === 'grid' ? (
        <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 70% at 50% 50%, transparent 30%, ${base})`}} />
      ) : null}
    </AbsoluteFill>
  );
};
