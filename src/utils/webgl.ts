type MakeCanvas = () => { getContext: (kind: string) => unknown };

/** True when the browser will give us a WebGL context (WebGL 2, or WebGL 1 as a fallback). */
export function canUseWebGL(makeCanvas: MakeCanvas): boolean {
  try {
    const canvas = makeCanvas();
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
