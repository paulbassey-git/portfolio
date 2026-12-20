/**
 * WebGL renderer for the project slider: a line-for-line port of the Framer
 * "Scroll3DSlider" component (three.js) used on paulbassey's Framer site,
 * with the "distortion" preset.
 *
 * Units are Framer's world units: a slide is 1–1.5 units tall, 1.5x as wide,
 * 0.05 apart. The camera is a 45° perspective camera 5 units away, looking at
 * a canvas whose aspect is 1028 × 1037; only the middle 567px band shows.
 *
 * Each slide is a 32 × 16 grid. Every vertex within 2 units of the centre of
 * the screen is pushed along z by sin(l·π/2)^1.5 · strength, where
 * l = 1 − distance / 2. Positive strength bulges toward the camera, negative
 * dents away; the slider sets it from speed and direction.
 */

export type GLSlide = { w: number; h: number; src: string };

/** Camera, as in Framer: fov 45°, 5 units away. */
export const CAMERA_Z = 5;
const TAN_HALF_FOV = Math.tan((45 / 2) * (Math.PI / 180));
/** Framer's component box, px. Only the middle VISIBLE_H band is on screen. */
export const FRAME_W = 1028;
export const FRAME_H = 1037;
export const VISIBLE_H = 567;
const COLS = 32;
const ROWS = 16;

/** Pixels per world unit for a stage of this width. */
export function unitPx(stageWidth: number) {
  const virtualH = (stageWidth * FRAME_H) / FRAME_W;
  return virtualH / (2 * TAN_HALF_FOV * CAMERA_Z);
}

const VERT = `
attribute vec2 aUv;
uniform vec2 uStage;     // visible stage size, px
uniform float uUnit;     // px per world unit
uniform vec2 uSize;      // slide size, units
uniform float uPos;      // slide centre x, units
uniform float uStrength; // distortionStrength * signed intensity
varying vec2 vUv;

void main() {
  float o = (aUv.x - 0.5) * uSize.x;
  float s = (0.5 - aUv.y) * uSize.y;
  float x = uPos + o;
  float c = sqrt(x * x + s * s);
  float l = max(0.0, 1.0 - c / 2.0);
  float z = pow(sin(l * 1.5707963), 1.5) * uStrength;
  float f = ${CAMERA_Z.toFixed(1)} / (${CAMERA_Z.toFixed(1)} - z);
  vec2 px = vec2(x, s) * uUnit * f;
  gl_Position = vec4(px.x / (uStage.x * 0.5), px.y / (uStage.y * 0.5), -z * 0.1, 1.0);
  vUv = aUv;
}`;

// Framer's fragment shader (cover-fit), but fading in from transparent rather
// than a dark placeholder, so nothing flashes while a cover loads.
const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uPlaneAspect;
uniform vec2 uImageAspect;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  vec2 uv = vUv;
  float planeRatio = uPlaneAspect.x / uPlaneAspect.y;
  float imageRatio = uImageAspect.x / uImageAspect.y;
  if (planeRatio > imageRatio) {
    float scale = imageRatio / planeRatio;
    uv.y = uv.y * scale + (1.0 - scale) * 0.5;
  } else {
    float scale = planeRatio / imageRatio;
    uv.x = uv.x * scale + (1.0 - scale) * 0.5;
  }
  vec4 texColor = texture2D(uTex, uv);
  gl_FragColor = texColor * uOpacity; // premultiplied alpha
}`;

export class SliderGL {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private count: number;
  private tex: WebGLTexture[] = [];
  private aspect: [number, number][] = [];
  private loaded: boolean[] = [];
  private u: Record<string, WebGLUniformLocation | null> = {};
  private disposed = false;

  static create(canvas: HTMLCanvasElement, slides: GLSlide[]) {
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    try {
      return new SliderGL(gl, slides);
    } catch (err) {
      console.warn("Slider: WebGL unavailable, showing flat slides.", err);
      return null;
    }
  }

  private constructor(gl: WebGLRenderingContext, private slides: GLSlide[]) {
    this.gl = gl;
    this.prog = link(gl, VERT, FRAG);
    gl.useProgram(this.prog);
    for (const n of ["uStage", "uUnit", "uSize", "uPos", "uStrength", "uTex", "uPlaneAspect", "uImageAspect", "uOpacity"]) {
      this.u[n] = gl.getUniformLocation(this.prog, n);
    }
    const verts: number[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const u0 = c / COLS, u1 = (c + 1) / COLS, v0 = r / ROWS, v1 = (r + 1) / ROWS;
        verts.push(u0, v0, u1, v0, u0, v1, u0, v1, u1, v0, u1, v1);
      }
    }
    this.count = verts.length / 2;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.prog, "aUv");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(this.u.uTex, 0);

    slides.forEach((s, i) => {
      this.tex[i] = gl.createTexture()!;
      this.aspect[i] = [1, 1];
      this.loaded[i] = false;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (this.disposed) return;
        this.upload(i, img, img.naturalWidth, img.naturalHeight);
      };
      img.src = s.src;
    });
  }

  private upload(i: number, src: TexImageSource, w: number, h: number) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex[i]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.aspect[i] = [w, h];
    this.loaded[i] = true;
  }

  /** True once every cover has loaded, so all cards can appear together. */
  get ready() {
    return this.loaded.every(Boolean);
  }

  /**
   * Draw one frame. `pos` is each slide's centre x in units (already wrapped),
   * `strength` the signed z push, `dt` seconds since the last frame.
   */
  render(width: number, height: number, pos: number[], strength: number, dt: number, visibleWithin: number) {
    const gl = this.gl;
    const canvas = gl.canvas as HTMLCanvasElement;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.round(width * dpr), ch = Math.round(height * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(this.u.uStage, width, height);
    gl.uniform1f(this.u.uUnit, unitPx(width));
    gl.uniform1f(this.u.uStrength, strength);
    this.slides.forEach((s, i) => {
      if (Math.abs(pos[i]) >= visibleWithin) return;
      gl.uniform2f(this.u.uSize, s.w, s.h);
      gl.uniform1f(this.u.uPos, pos[i]);
      gl.uniform2f(this.u.uPlaneAspect, s.w, s.h);
      gl.uniform2f(this.u.uImageAspect, this.aspect[i][0], this.aspect[i][1]);
      gl.uniform1f(this.u.uOpacity, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[i]);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    });
  }

  dispose() {
    // Free GPU memory but keep the context: React may mount again on this canvas.
    this.disposed = true;
    for (const t of this.tex) this.gl.deleteTexture(t);
    this.gl.deleteProgram(this.prog);
  }
}

function link(gl: WebGLRenderingContext, vs: string, fs: string) {
  const make = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    return sh;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, make(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
  return p;
}
