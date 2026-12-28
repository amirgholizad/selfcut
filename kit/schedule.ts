/**
 * Timeline maths, kept free of React so it can be unit-tested.
 *
 * Scenes are listed in order with a duration. Each one overlaps the scene
 * before it by the length of its `enter` transition, so there can never be a
 * gap (a flash of empty background) between two scenes.
 */

export type TransitionType = 'cut' | 'blur' | 'whip' | 'push' | 'sweep';
export type Transition = {type: TransitionType; dur?: number};

export type Schedulable = {id: string; dur: number; enter?: Transition};
export type Placed<T> = T & {start: number; end: number; enterType: TransitionType; enterDur: number; exitType: TransitionType; exitDur: number};

/** Natural transition lengths in seconds, before the design's pace is applied. */
export const TRANSITION_SECONDS: Record<TransitionType, number> = {cut: 0, blur: 0.5, whip: 0.45, push: 0.5, sweep: 0.8};

export const schedule = <T extends Schedulable>(
  scenes: T[],
  defaults: {transition: TransitionType; pace: number},
): Placed<T>[] => {
  if (!scenes.length) throw new Error('A video needs at least one scene.');
  const ids = new Set<string>();
  const enters = scenes.map((s, i) => {
    if (ids.has(s.id)) throw new Error(`Two scenes are both called "${s.id}". Scene ids must be unique.`);
    ids.add(s.id);
    if (!(s.dur > 0)) throw new Error(`Scene "${s.id}" needs a dur in seconds greater than 0.`);
    if (i === 0) return {type: 'cut' as TransitionType, dur: 0};
    const type = s.enter?.type ?? defaults.transition;
    const dur = type === 'cut' ? 0 : (s.enter?.dur ?? TRANSITION_SECONDS[type] * defaults.pace);
    return {type, dur};
  });

  const out: Placed<T>[] = [];
  let start = 0;
  scenes.forEach((s, i) => {
    const enter = enters[i];
    const exit = enters[i + 1] ?? {type: 'cut' as TransitionType, dur: 0};
    if (enter.dur + exit.dur > s.dur + 1e-9) {
      throw new Error(
        `Scene "${s.id}" lasts ${s.dur}s, but its transitions in and out take ${round(enter.dur + exit.dur)}s. ` +
          'Make the scene longer or the transitions shorter.',
      );
    }
    if (i > 0) start = out[i - 1].end - enter.dur;
    out.push({...s, start: round(start), end: round(start + s.dur), enterType: enter.type, enterDur: enter.dur, exitType: exit.type, exitDur: exit.dur});
  });
  return out;
};

export const totalSeconds = (placed: {end: number}[]) => placed[placed.length - 1].end;

/** Seconds a line needs on screen to be read once, comfortably. */
export const readingSeconds = (text: string) => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return round(0.5 + words * 0.27);
};

const round = (n: number) => Math.round(n * 1000) / 1000;
