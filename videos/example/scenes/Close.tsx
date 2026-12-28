import React from 'react';
import {Appear, Button, Center, Label, Logo, mix, Rule, SMOOTH, useScene} from '../../../kit';
import {copy} from '../copy';

export const Close: React.FC = () => {
  const s = useScene();
  const push = mix(1, 1.04, s.ease(0, 4, SMOOTH));
  return (
    <Center gap={s.pick(46, 54)} style={{transform: `scale(${push})`}}>
      <Logo height={s.pick(180, 160)} at={0.35} />
      <Rule width={s.pick(620, 620)} at={0.9} />
      <Appear at={1.2}>
        <Label text={copy.close.line} size={s.pick(42, 46)} color={s.colors.muted} />
      </Appear>
      <Appear at={1.5} bounce>
        <Button text={copy.close.url} size={s.pick(42, 44)} />
      </Appear>
    </Center>
  );
};
