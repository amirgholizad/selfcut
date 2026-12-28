import React, {useId} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {alpha, clamp01, EXPO, IN, mix, OUT, ramp, SMOOTH} from './anim';
import {Background} from './background';
import {SceneContext} from './scene';
import {Placed, schedule, Schedulable, totalSeconds, Transition} from './schedule';
import {Mode, Theme, useTheme} from './theme';

export type SceneDef = Schedulable & {
  id: string;
  /** Draws the scene's content only. The timeline draws the background. */
  component: React.FC;
  /** Seconds, including the transitions in and out. */
  dur: number;
  /** How this scene arrives. Default: the design's transition. */
  enter?: Transition;
  /** Background palette. Default: the design's mode. */
  mode?: Mode;
  /** Background light, 0 to 1.5. Default 1. */
  glow?: number;
};

export type VideoDef = {scenes: SceneDef[]};
export const defineVideo = (v: VideoDef): VideoDef => v;

const placed = (video: VideoDef, theme: Theme) =>
  schedule(video.scenes, {transition: theme.motion.transition, pace: theme.motion.pace});

export const durationOf = (video: VideoDef, theme: Theme) => totalSeconds(placed(video, theme));

export const Timeline: React.FC<{video: VideoDef; slug: string}> = ({video, slug}) => {
  const theme = useTheme();
  const {fps, width, height} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const scenes = placed(video, theme);
  const frameOf = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{backgroundColor: theme[scenes[0].mode ?? theme.mode].background, overflow: 'hidden'}}>
      <Backdrop scenes={scenes} t={t} fallback={theme.mode} />
      {scenes.map((sc) => {
        const from = frameOf(sc.start);
        const Scene = sc.component;
        return (
          <Sequence key={sc.id} name={sc.id} from={from} durationInFrames={Math.max(1, frameOf(sc.end) - from)}>
            <SceneContext.Provider value={{id: sc.id, dur: sc.dur, mode: sc.mode ?? theme.mode, slug}}>
              <Guard id={sc.id}>
                <Layer scene={sc} W={width}>
                  <Scene />
                </Layer>
              </Guard>
            </SceneContext.Provider>
          </Sequence>
        );
      })}
      {scenes
        .filter((sc) => sc.enterType === 'sweep' && sc.enterDur > 0)
        .map((sc) => (
          <LightSweep key={sc.id} p={(t - sc.start) / sc.enterDur} W={width} H={height} flash={theme[sc.mode ?? theme.mode].background} />
        ))}
    </AbsoluteFill>
  );
};

/** Says which scene an error came from. */
class Guard extends React.Component<{id: string; children: React.ReactNode}, {error: unknown}> {
  state: {error: unknown} = {error: null};
  static getDerivedStateFromError(error: unknown) {
    return {error};
  }
  render() {
    const {error} = this.state;
    if (error) throw new Error(`Scene "${this.props.id}": ${error instanceof Error ? error.message : String(error)}`);
    return this.props.children;
  }
}

/** One continuous background that changes palette and brightness during transitions. */
const Backdrop: React.FC<{scenes: Placed<SceneDef>[]; t: number; fallback: Mode}> = ({scenes, t, fallback}) => {
  let i = 0;
  while (i + 1 < scenes.length && t >= scenes[i + 1].start) i += 1;
  const cur = scenes[i];
  const prev = scenes[i - 1];
  const curMode = cur.mode ?? fallback;
  const p =
    !prev || cur.enterDur === 0
      ? 1
      : cur.enterType === 'sweep'
        ? t >= cur.start + cur.enterDur / 2
          ? 1
          : 0
        : ramp(t, cur.start, cur.start + cur.enterDur, SMOOTH);
  const prevMode = prev?.mode ?? fallback;
  const glow = mix(prev?.glow ?? 1, cur.glow ?? 1, p);
  if (!prev || p >= 1 || prevMode === curMode) return <Background mode={curMode} glow={glow} />;
  return (
    <>
      <Background mode={prevMode} glow={prev.glow ?? 1} />
      <AbsoluteFill style={{opacity: p}}>
        <Background mode={curMode} glow={cur.glow ?? 1} />
      </AbsoluteFill>
    </>
  );
};

/** Moves a scene's content in at its start and out at its end. */
const Layer: React.FC<{scene: Placed<SceneDef>; W: number; children: React.ReactNode}> = ({scene, W, children}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const a = scene.enterDur > 0 ? clamp01(t / scene.enterDur) : 1;
  const b = scene.exitDur > 0 ? clamp01((t - (scene.dur - scene.exitDur)) / scene.exitDur) : 0;

  let x = 0;
  let scale = 1;
  let opacity = 1;
  let blur = 0;
  let streak = 0;

  if (a < 1) {
    if (scene.enterType === 'blur') {
      const p = ramp(a, 0.25, 1, OUT);
      opacity *= p;
      blur += (1 - p) * 14;
      scale *= mix(1.05, 1, p);
    } else if (scene.enterType === 'push') {
      const p = ramp(a, 0.25, 1, OUT);
      opacity *= p;
      blur += (1 - p) * 10;
      scale *= mix(0.78, 1, p);
    } else if (scene.enterType === 'whip') {
      const p = ramp(a, 0.3, 1, EXPO);
      x += (1 - p) * W * 0.85;
      streak += (1 - p) * 90;
      opacity *= ramp(a, 0.3, 0.5, OUT);
    } else if (scene.enterType === 'sweep') {
      opacity *= a >= 0.5 ? 1 : 0;
    }
  }
  if (b > 0) {
    if (scene.exitType === 'blur') {
      const p = ramp(b, 0, 0.75, IN);
      opacity *= 1 - p;
      blur += p * 22;
      scale *= mix(1, 0.92, p);
    } else if (scene.exitType === 'push') {
      const p = ramp(b, 0, 0.75, IN);
      opacity *= 1 - p;
      blur += p * 16;
      scale *= mix(1, 1.7, p);
    } else if (scene.exitType === 'whip') {
      const p = ramp(b, 0, 0.6, IN);
      x -= p * W * 0.95;
      streak += p * 90;
      opacity *= 1 - ramp(b, 0.45, 0.6, IN);
    } else if (scene.exitType === 'sweep') {
      opacity *= b >= 0.5 ? 0 : 1;
    }
  }

  const moving = x !== 0 || scale !== 1;
  const inner = (
    <AbsoluteFill
      style={{
        opacity,
        transform: moving ? `translateX(${x}px) scale(${scale})` : undefined,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
  return <Streak amount={streak}>{inner}</Streak>;
};

/** Horizontal motion blur, for whip pans. */
export const Streak: React.FC<{amount: number; children: React.ReactNode}> = ({amount, children}) => {
  const id = 'streak' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const on = amount > 0.2;
  return (
    <AbsoluteFill style={{filter: on ? `url(#${id})` : undefined}}>
      {on ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-60%" y="-20%" width="220%" height="140%">
            <feGaussianBlur stdDeviation={`${amount} 0`} />
          </filter>
        </svg>
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

/** Glowing light crosses the frame and hides a change of background. */
const LightSweep: React.FC<{p: number; W: number; H: number; flash: string}> = ({p, W, H, flash}) => {
  const {accent} = useTheme();
  if (p <= 0 || p >= 1) return null;
  const D = Math.max(W, H) * 1.25;
  const x = mix(-0.7, 1.1, p) * W;
  const y = mix(0.75, -0.2, p) * H;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: x - D * 0.3,
          top: y - D * 0.3,
          width: D,
          height: D,
          borderRadius: '50%',
          background: `radial-gradient(circle, #fff 0%, ${alpha(accent, 0.35)} 38%, ${alpha(accent, 0.55)} 52%, ${alpha(accent, 0)} 70%)`,
          filter: 'blur(40px)',
          opacity: Math.min(1, p * 4, (1 - p) * 4),
        }}
      />
      <AbsoluteFill style={{background: flash, opacity: clamp01(1 - (Math.abs(p - 0.5) - 0.06) / 0.24)}} />
    </AbsoluteFill>
  );
};
