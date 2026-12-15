let webgl: boolean | null = null;

/** Whether this browser can make a WebGL 2 context; checked once. */
export function hasWebGL() {
  if (webgl === null) {
    try {
      webgl = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
