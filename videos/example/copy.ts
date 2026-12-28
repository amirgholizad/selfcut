/** Every word on screen, in one place. Use "\n" to force a line break. */
export const copy = {
  hook: {headline: 'Describe it.\nWatch it move.', accent: ['move.']},
  ask: {
    headline: 'Claude asks. You answer.',
    command: '/make-video',
    questions: [
      {q: 'What is it for?', a: 'Launching our new app'},
      {q: 'What should it say?', a: 'Three features, one line each'},
      {q: 'Any video you like?', a: 'that-ad-i-love.mp4'},
      {q: 'Where will it run?', a: 'YouTube and Reels'},
    ],
  },
  design: {headline: 'Set your design once.', second: 'It sticks for every video.', accent: ['every']},
  code: {
    headline: 'Every frame is code.',
    second: 'No AI-generated footage.',
    lines: [
      '<Center>',
      '  <RevealText',
      '    text="Hello."',
      '    at={0.2}',
      '    size={130}',
      '  />',
      '  <Rule at={0.8} />',
      '</Center>',
    ],
    preview: 'Hello.',
  },
  render: {headline: 'Rendered on your machine.', shapes: ['16:9', '1:1', '9:16']},
  close: {line: 'Open source. Runs locally.', url: 'github.com/amirgholizad/selfcut'},
};
