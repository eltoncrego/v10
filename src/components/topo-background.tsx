import { useEffect, useRef } from "react";

const vertexSource = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform float pixelRatio;
uniform vec3 color;
uniform float plateau;
out vec4 outColor;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1) * 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float terrain(vec3 p) {
  return noise(p) * 0.65 + noise(p * 2.1 + 7.3) * 0.25 + noise(p * 4.3 + 3.1) * 0.1;
}

float contour(float v, float width) {
  return 1.0 - min(abs(fract(v - 0.5) - 0.5) / (max(fwidth(v), 1e-4) * width), 1.0);
}

float dots(float spacing) {
  vec2 p = gl_FragCoord.xy / pixelRatio;
  return 1.0 - smoothstep(0.6, 1.1, length(mod(p, spacing) - spacing * 0.5));
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(resolution.x, resolution.y);
  float v = terrain(vec3(uv * 3.0, time)) * 16.0;

  // Flatten the terrain under the text column into a mesa; its contours bunch up at the cliff edge instead of crossing the copy.
  vec2 css = gl_FragCoord.xy / pixelRatio;
  float edge = (noise(vec3(css / 90.0, time)) - 0.5) * 72.0;
  float fromCenter = abs(css.x - resolution.x / pixelRatio * 0.5) + edge;
  float onPlateau = 1.0 - smoothstep(plateau, plateau + 96.0, fromCenter);
  // 8.25 sits between the solid (whole) and dotted (half) contour heights, so the mesa top draws no lines.
  v = mix(v, 8.25, onPlateau);
  float minor = contour(v, 1.0) * 0.058;
  float index = contour(v / 4.0, 1.0) * 0.115;
  float supplementary = contour(v + 0.5, 4.0) * dots(5.0) * 0.2;
  float alpha = max(max(minor, index), supplementary);
  outColor = vec4(color * alpha, alpha);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export function TopoBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext("webgl2");
    if (!gl) return;

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const resolution = gl.getUniformLocation(program, "resolution");
    const time = gl.getUniformLocation(program, "time");
    const color = gl.getUniformLocation(program, "color");
    const pixelRatio = gl.getUniformLocation(program, "pixelRatio");
    const plateau = gl.getUniformLocation(program, "plateau");

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const darkMode = matchMedia("(prefers-color-scheme: dark)");
    let frame = 0;

    const draw = (ms: number) => {
      gl.uniform1f(time, ms * 0.00003);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(pixelRatio, dpr);
      gl.uniform1f(plateau, canvas.parentElement!.clientWidth / 2 + 16);
      if (reducedMotion.matches) draw(0);
    };

    const syncColor = () => {
      const [r, g, b] = getComputedStyle(canvas).color.match(/\d+/g)!.map((c) => Number(c) / 255);
      gl.uniform3f(color, r, g, b);
      if (reducedMotion.matches) draw(0);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };

    syncColor();
    restart();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    darkMode.addEventListener("change", syncColor);
    reducedMotion.addEventListener("change", restart);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      darkMode.removeEventListener("change", syncColor);
      reducedMotion.removeEventListener("change", restart);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 size-full text-foreground"
    />
  );
}
