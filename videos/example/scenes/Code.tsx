import React from 'react';
import {clamp01, MONO, RevealText, Rule, stackOf, useScene, Window} from '../../../kit';
import {copy} from '../copy';

/** Code on one side, the frame it draws on the other. */
export const Code: React.FC = () => {
  const s = useScene();
  const {theme, colors} = s;
  const {lines, preview} = copy.code;
  const start = 0.6;
  const perLine = 0.14;
  const cardIn = s.spring(0.15);
  const frameIn = s.spring(0.35);
  const play = start + lines.length * perLine + 0.1;
  const swap = 2.5;
  const w = s.pick(790, 900);
  const h = s.pick(470, 470);

  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: s.pick(110, 250), display: 'flex', justifyContent: 'center'}}>
        <RevealText text={copy.code.headline} at={0.3} out={swap - 0.3} size={s.pick(96, 104)} maxWidth={s.pick(1600, 860)} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: s.pick(110, 250), display: 'flex', justifyContent: 'center'}}>
        <RevealText text={copy.code.second} at={swap} size={s.pick(96, 104)} maxWidth={s.pick(1600, 860)} accent={['No']} />
      </div>

      <div style={{position: 'absolute', left: s.pick(130, 90), top: s.pick(360, 590), opacity: clamp01(cardIn * 1.5), transform: `translateX(${(1 - cardIn) * -80}px)`}}>
        <Window width={w} height={h} kind="terminal" title="scenes/Hello.tsx" rim={0.3}>
          <div style={{padding: '34px 40px', fontFamily: MONO, fontSize: 34, lineHeight: '50px', whiteSpace: 'pre'}}>
            {lines.map((line, i) => {
              const n = Math.floor(clamp01((s.t - start - i * perLine) / perLine) * line.length);
              return (
                <div key={i} style={{height: 50}}>
                  {colour(line.slice(0, n), theme.accent)}
                </div>
              );
            })}
          </div>
        </Window>
      </div>

      <div
        style={{
          position: 'absolute',
          left: s.pick(1000, 90),
          top: s.pick(360, 1160),
          width: w,
          height: s.pick(h + 46, 480),
          boxSizing: 'border-box',
          background: colors.surface,
          border: `2px solid ${colors.border}`,
          borderRadius: theme.radius.ui,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 30,
          opacity: clamp01(frameIn * 1.5),
          transform: `translateX(${(1 - frameIn) * 80}px)`,
          fontFamily: stackOf(theme.fonts.body),
        }}
      >
        <RevealText text={preview} at={play} size={150} speed={0.5} />
        <Rule width={360} at={play + 0.45} thickness={5} />
        <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${clamp01((s.t - play) / (s.dur - play)) * 100}%`, background: theme.accent}} />
      </div>
    </>
  );
};

/** Just enough syntax colour to read as code. */
const colour = (line: string, accent: string) =>
  line.split(/(<\/?[A-Za-z]+|\/?>|"[^"]*"?|\{[^}]*\}?)/).map((part, i) => {
    const c = /^<\/?[A-Za-z]/.test(part) || /^\/?>$/.test(part) ? accent : /^["{]/.test(part) ? '#f0b8a8' : '#d4d4d8';
    return (
      <span key={i} style={{color: c}}>
        {part}
      </span>
    );
  });
