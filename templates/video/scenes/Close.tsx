import React from 'react';
import {Appear, Button, Center, Label, Logo, Rule, useScene} from '../../../kit';
import {copy} from '../copy';

export const Close: React.FC = () => {
  const s = useScene();
  return (
    <Center gap={48}>
      <Logo height={s.pick(170, 190)} at={0.4} />
      <Rule width={s.pick(520, 480)} at={0.8} />
      <Appear at={1.1} bounce>
        <Button text={copy.close.cta} />
      </Appear>
      <Appear at={1.4}>
        <Label text={copy.close.url} size={38} color={s.colors.muted} />
      </Appear>
    </Center>
  );
};
