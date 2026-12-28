const seen = new Set<string>();

/**
 * Reports a problem the renderer can see but a type checker can't (text that
 * runs off the frame, a line that leaves too fast to read). The command line
 * collects these and lists them as `warnings` in its RESULT line.
 */
export const warn = (message: string) => {
  if (seen.has(message)) return;
  seen.add(message);
  console.warn(`[selfcut] ${message}`);
};
