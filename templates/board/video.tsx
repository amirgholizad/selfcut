import React from 'react';
import {Appear, Button, Card, Center, defineVideo, Label, Logo, mix, RevealText, Rule, stackOf, Tick, useScene} from '../../kit';

/** A design guide on one page. `selfcut design --check` renders it on both backgrounds. */
const Board: React.FC = () => {
  const s = useScene();
  const {theme, colors} = s;
  const swatches: [string, string][] = [
    ['Accent', theme.accent],
    ['Background', colors.background],
    ['Surface', colors.surface],
    ['Text', colors.text],
    ['Muted', colors.muted],
  ];
  return (
    <Center gap={64}>
      <div style={{display: 'flex', width: 1640, alignItems: 'center', justifyContent: 'space-between'}}>
        <Logo height={96} at={0.1} />
        <Label text={`${s.mode} background`} size={26} color={colors.muted} />
      </div>
      <div style={{width: 1640, display: 'flex', flexDirection: 'column', gap: 26}}>
        <RevealText text={theme.name} at={0.2} size={150} align="left" drift={0} />
        <Rule width={420} at={0.6} />
        <RevealText text={`${theme.fonts.heading.family} for headlines, ${theme.fonts.body.family} for everything else.`} at={0.5} size={42} font="body" align="left" drift={0} color={colors.muted} />
      </div>
      <div style={{width: 1640, display: 'flex', gap: 22}}>
        {swatches.map(([name, hex], i) => {
          const p = s.spring(0.5 + i * 0.08);
          return (
            <div key={name} style={{flex: 1, opacity: p, transform: `translateY(${mix(30, 0, p)}px)`}}>
              <div style={{height: 150, background: hex, borderRadius: theme.radius.brand, border: `2px solid ${colors.border}`}} />
              <div style={{marginTop: 14, fontFamily: stackOf(theme.fonts.body), fontWeight: theme.fonts.body.weight, fontSize: 24, color: colors.text}}>{name}</div>
              <div style={{fontFamily: stackOf(theme.fonts.body), fontWeight: theme.fonts.body.weight, fontSize: 22, color: colors.muted}}>{hex}</div>
            </div>
          );
        })}
      </div>
      <div style={{width: 1640, display: 'flex', gap: 28, alignItems: 'center'}}>
        <Appear at={0.8}>
          <Button text="Get started" size={34} />
        </Appear>
        <Appear at={0.9}>
          <Button text="Learn more" size={34} primary={false} />
        </Appear>
        <Appear at={1} style={{flex: 1}}>
          <Card pad={28} hot={1} style={{fontSize: 30, display: 'flex', alignItems: 'center', gap: 18}}>
            <Tick p={1} size={38} />
            Cards, ticks and highlights use the accent
          </Card>
        </Appear>
      </div>
    </Center>
  );
};

export default defineVideo({
  scenes: [
    {id: 'dark', component: Board, dur: 4, mode: 'dark'},
    {id: 'light', component: Board, dur: 4, mode: 'light', enter: {type: 'cut'}},
  ],
});
