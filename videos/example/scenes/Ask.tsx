import React from 'react';
import {Camera, clamp01, MONO, mix, RevealText, stackOf, Tick, useScene, Window} from '../../../kit';
import {copy} from '../copy';

const W = 1240;
const H = 640;
const FIRST = 1.35;
const EVERY = 0.62;

/** A terminal where the questions arrive and get answered. */
export const Ask: React.FC = () => {
  const s = useScene();
  const {theme} = s;
  const typed = Math.floor(clamp01((s.t - 0.55) / 0.55) * copy.ask.command.length);

  return (
    <>
      <Camera
        from={{x: W / 2, y: s.pick(330, 340), w: s.pick(2300, 1500), rx: 14, ry: s.pick(-20, -14), rz: -2, dy: s.pick(110, 120)}}
        keys={[
          {at: 0, dur: 1, to: {w: s.pick(1780, 1360), rx: 8, ry: s.pick(-11, -7), rz: -1}},
          {at: 1.2, dur: 3, to: {w: s.pick(1640, 1300), rx: 3, ry: s.pick(-4, -3), rz: 0}},
        ]}
      >
        <Window width={W} height={H} kind="terminal" title="Claude Code">
          <div style={{position: 'absolute', left: 48, top: 36, fontSize: 32, display: 'flex', alignItems: 'center'}}>
            <span style={{color: theme.accent, marginRight: 20}}>&gt;</span>
            {copy.ask.command.slice(0, typed)}
            <span style={{width: 16, height: 36, marginLeft: 4, background: '#e8e8ea', opacity: s.t < FIRST ? 0.85 : 0}} />
          </div>
          {copy.ask.questions.map(({q, a}, i) => {
            const at = FIRST + i * EVERY;
            const p = s.spring(at);
            const done = s.ease(at + 0.45, 0.35);
            return (
              <div
                key={q}
                style={{
                  position: 'absolute',
                  left: 48,
                  right: 48,
                  top: 118 + i * 124,
                  height: 102,
                  boxSizing: 'border-box',
                  padding: '0 30px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 28,
                  background: '#18181b',
                  border: `2px solid ${done > 0 && done < 1 ? theme.accent : '#2d2d31'}`,
                  opacity: clamp01(p * 1.4),
                  transform: `translateY(${(1 - p) * 40}px)`,
                  fontFamily: stackOf(theme.fonts.body),
                }}
              >
                <Tick p={done} size={40} />
                <div style={{fontSize: 30, color: '#a1a1aa', width: 390}}>{q}</div>
                <div style={{fontSize: 34, color: '#fafafa', fontWeight: 600, fontFamily: a.includes('.mp4') ? MONO : undefined, opacity: s.ease(at + 0.3, 0.3), transform: `translateX(${mix(24, 0, s.ease(at + 0.3, 0.4))}px)`}}>{a}</div>
              </div>
            );
          })}
        </Window>
      </Camera>
      <div style={{position: 'absolute', left: 0, right: 0, top: s.pick(96, 330), display: 'flex', justifyContent: 'center'}}>
        <RevealText text={copy.ask.headline} at={0.3} size={s.pick(88, 104)} maxWidth={s.pick(1600, 860)} />
      </div>
    </>
  );
};
