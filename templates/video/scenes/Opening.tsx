import React from 'react';
import {Center, RevealText, useScene} from '../../../kit';
import {copy} from '../copy';

export const Opening: React.FC = () => {
  const s = useScene();
  return (
    <Center>
      <RevealText text={copy.opening.headline} at={0.2} size={s.pick(130, 128)} />
    </Center>
  );
};
