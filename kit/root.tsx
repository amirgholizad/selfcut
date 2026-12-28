import React from 'react';
import {Composition} from 'remotion';
import {Theme, ThemeProvider} from './theme';
import {durationOf, Timeline, VideoDef} from './timeline';

export type RootEntry = {
  slug: string;
  design: string;
  theme: Theme;
  video: VideoDef;
  fps: number;
  formats: {id: string; width: number; height: number}[];
};

/** Registers one composition per video and format, e.g. "example-16x9". Called from generated entry files. */
export const makeRoot = (entries: RootEntry[]): React.FC => {
  const list = entries.flatMap((e) => {
    const Video: React.FC = () => (
      <ThemeProvider theme={e.theme} design={e.design}>
        <Timeline video={e.video} slug={e.slug} />
      </ThemeProvider>
    );
    const frames = Math.round(durationOf(e.video, e.theme) * e.fps);
    return e.formats.map((f) => ({...f, key: `${e.slug}-${f.id}`, Video, frames, fps: e.fps}));
  });
  return () => (
    <>
      {list.map((c) => (
        <Composition key={c.key} id={c.key} component={c.Video} durationInFrames={c.frames} fps={c.fps} width={c.width} height={c.height} />
      ))}
    </>
  );
};
