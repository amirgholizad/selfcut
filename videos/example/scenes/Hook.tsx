import React from 'react';
import {Button, Card, Center, clamp01, mix, RevealText, Rule, stackOf, useScene} from '../../../kit';
import {copy} from '../copy';

/** Pieces of a design drift at different depths around the opening line. */
export const Hook: React.FC = () => {
  const s = useScene();
  const {theme, colors} = s;
  const heading = stackOf(theme.fonts.heading);

  // [x, y] from the centre, scale, blur
  const spots = s.pick(
    [
      [-650, -300, 1, 1],
      [640, -330, 0.8, 5],
      [-600, 330, 0.85, 4],
      [630, 300, 1.05, 0],
    ],
    [
      [-250, -640, 0.95, 1],
      [260, -430, 0.75, 5],
      [-250, 470, 0.8, 4],
      [220, 690, 1, 0],
    ],
  );
  const pieces = [
    <Card key="type" pad={28} style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
      <span style={{fontFamily: heading, fontSize: 110, fontWeight: 600, lineHeight: 1}}>Aa</span>
      <span style={{fontSize: 30, color: colors.muted}}>{theme.fonts.heading.family}</span>
    </Card>,
    <div key="swatches" style={{display: 'flex'}}>
      {[theme.accent, colors.text, colors.muted, colors.surface].map((c) => (
        <div key={c} style={{width: 90, height: 150, background: c, border: `1px solid ${colors.border}`}} />
      ))}
    </div>,
    <Card key="track" width={430} pad={26} style={{display: 'flex', flexDirection: 'column', gap: 16}}>
      {[0.9, 0.55, 0.7].map((w, i) => (
        <div key={w} style={{height: 20, width: `${w * 100}%`, marginLeft: i * 34, background: i === 1 ? theme.accent : colors.border}} />
      ))}
    </Card>,
    <div key="button" style={{display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start'}}>
      <Button text="Get started" size={38} />
      <Rule width={250} at={0.9} />
    </div>,
  ];

  const drift = clamp01(s.t / s.dur);
  return (
    <>
      {pieces.map((piece, i) => {
        const [x, y, scale, blur] = spots[i];
        const p = s.spring(0.1 + i * 0.12, {stiffness: 60});
        const spread = mix(0.7, 1, p) * mix(1, 1.06, drift);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.cx + x * spread,
              top: s.cy + y * spread,
              transform: `translate(-50%, -50%) scale(${scale * mix(0.8, 1.06, p * 0.7 + drift * 0.3)})`,
              opacity: clamp01(p * 1.4) * mix(1, 0.62, blur / 5),
              filter: `blur(${blur + (1 - p) * 12}px)`,
            }}
          >
            {piece}
          </div>
        );
      })}
      <Center>
        <RevealText text={copy.hook.headline} at={0.45} size={s.pick(150, 136)} accent={copy.hook.accent} shadow />
      </Center>
    </>
  );
};
