import React from 'react';
import {Button, Camera, Logo, mix, RevealText, Rule, stackOf, useScene, Window} from '../../../kit';
import {copy} from '../copy';

const W = 1240;
const H = 700;

/** The design guide builds itself, then the camera settles on the colours. */
export const Design: React.FC = () => {
  const s = useScene();
  const {theme} = s;
  const body = stackOf(theme.fonts.body);
  const colors: [string, string][] = [
    ['Accent', theme.accent],
    ['Dark', theme.dark.background],
    ['Light', theme.light.background],
    ['Muted', theme.dark.muted],
  ];
  const swap = 2.35;

  return (
    <>
      <Camera
        from={{x: 600, y: 330, w: s.pick(1500, 1250), rx: 12, ry: 18, rz: 1.5, dy: s.pick(150, 130)}}
        keys={[
          {at: 0, dur: 1.2, to: {w: s.pick(1860, 1420), rx: 7, ry: 9, rz: 0.6}},
          {at: 1.6, dur: 2.2, to: {w: s.pick(1700, 1330), rx: 3, ry: 3, rz: 0}},
        ]}
      >
        <Window width={W} height={H} title="designs/your-brand" bar="dark" rim={0.6}>
          <div style={{position: 'absolute', left: 60, top: 54}}>
            <Logo height={120} at={0.5} mark />
          </div>
          <div style={{position: 'absolute', left: 60, top: 232, fontFamily: stackOf(theme.fonts.heading), fontWeight: 600, fontSize: 168, lineHeight: 1, letterSpacing: '-0.03em', opacity: s.ease(0.7, 0.5), transform: `translateY(${mix(30, 0, s.ease(0.7, 0.6))}px)`}}>
            Aa
          </div>
          <div style={{position: 'absolute', left: 300, top: 292, fontFamily: body, fontSize: 32, color: '#6b6b6b', lineHeight: 1.4, opacity: s.ease(0.85, 0.5)}}>
            {theme.fonts.heading.family}
            <br />
            Headlines, 550
          </div>
          <div style={{position: 'absolute', left: 60, top: 450}}>
            <Rule width={470} at={1} />
          </div>
          <div style={{position: 'absolute', left: 60, top: 520}}>
            <div style={{opacity: s.ease(1.1, 0.4), transform: `scale(${mix(0.8, 1, s.pop(1.1))})`, transformOrigin: 'left center'}}>
              <Button text="Get started" size={36} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 640, top: 54, width: 540, height: 590, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20}}>
            {colors.map(([name, hex], i) => {
              const p = s.spring(0.6 + i * 0.12);
              return (
                <div key={name} style={{background: hex, border: '1px solid rgba(0,0,0,0.12)', opacity: p, transform: `scale(${mix(0.86, 1, p)})`, display: 'flex', alignItems: 'flex-end', padding: 22, fontFamily: body, fontSize: 26, fontWeight: 600, color: name === 'Dark' ? '#fafafa' : '#0e0e0e'}}>
                  {name}
                </div>
              );
            })}
          </div>
        </Window>
      </Camera>
      <div style={{position: 'absolute', left: 0, right: 0, top: s.pick(84, 330), display: 'flex', justifyContent: 'center'}}>
        <RevealText text={copy.design.headline} at={0.45} out={swap - 0.3} size={s.pick(92, 104)} maxWidth={s.pick(1600, 860)} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: s.pick(84, 330), display: 'flex', justifyContent: 'center'}}>
        <RevealText text={copy.design.second} at={swap} size={s.pick(92, 104)} maxWidth={s.pick(1600, 860)} accent={copy.design.accent} />
      </div>
    </>
  );
};
