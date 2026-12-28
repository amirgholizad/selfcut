import React from 'react';
import {alpha, clamp01, Label, mix, OUT, RevealText, SMOOTH, useScene} from '../../../kit';
import {copy} from '../copy';

/** One frame changes shape: landscape, square, vertical. */
export const Render: React.FC = () => {
  const s = useScene();
  const {theme} = s;
  const size = s.pick(
    [
      [800, 450],
      [450, 450],
      [300, 533],
    ],
    [
      [860, 484],
      [620, 620],
      [430, 764],
    ],
  );
  const steps = [0.95, 1.75];
  const a = s.ease(steps[0], 0.45, SMOOTH);
  const b = s.ease(steps[1], 0.45, SMOOTH);
  const w = mix(mix(size[0][0], size[1][0], a), size[2][0], b);
  const h = mix(mix(size[0][1], size[1][1], a), size[2][1], b);
  const now = b > 0.5 ? 2 : a > 0.5 ? 1 : 0;
  const p = s.spring(0.1);
  const y = s.pick(s.H * 0.61, s.H * 0.57);

  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: s.pick(110, 330), display: 'flex', justifyContent: 'center'}}>
        <RevealText text={copy.render.headline} at={0.25} size={s.pick(96, 104)} maxWidth={s.pick(1600, 860)} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: s.cx - w / 2,
          top: y - h / 2,
          width: w,
          height: h,
          boxSizing: 'border-box',
          border: `4px solid ${theme.accent}`,
          background: alpha(theme.accent, 0.08),
          boxShadow: `0 0 80px ${alpha(theme.accent, 0.35)}`,
          opacity: clamp01(p * 1.5),
          transform: `scale(${mix(0.8, 1, p)})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {copy.render.shapes.map((label, i) => {
          const from = i === 0 ? 0 : steps[i - 1] + 0.2;
          const inP = s.ease(from, 0.3, OUT);
          return now === i ? (
            <div key={label} style={{opacity: inP, transform: `scale(${mix(0.8, 1, inP)})`}}>
              <Label text={label} size={s.pick(88, 104)} font="heading" />
            </div>
          ) : null;
        })}
      </div>
    </>
  );
};
