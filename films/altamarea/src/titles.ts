import { ease, font, type Print, pulse, span, type Titles } from "@controcampo/projector";
import michroma from "@fontsource/michroma/files/michroma-latin-400-normal.woff2?url";
import fragment from "./sea.frag.glsl?raw";
import vertex from "./sea.vert.glsl?raw";
import { sheet } from "./words.ts";

const FAMILY = "Marea Michroma";

export const titles: Titles = {
  seconds: 24,
  prepare: () => font(FAMILY, michroma),
  print,
};

/** Low water at the start and at the end, high water in between. */
const level = (time: number) => {
  const up = ease.both(span(time, 1, 18.5));
  const down = ease.both(span(time, 19.5, 24));
  return 0.1 + (up - down) * 1.02;
};

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "The sea did not compile");
  return program;
}

function print(canvas: HTMLCanvasElement): Print {
  const gl = canvas.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return calm(canvas);
  const program = compile(gl);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "aAt");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet(FAMILY));
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [uTime, uLevel, uSeen] = [uniform("uTime"), uniform("uLevel"), uniform("uSeen")];

  return {
    draw(time) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uLevel, level(time));
      gl.uniform4f(uSeen, pulse(time, 7.4, 22.4, 1.2), pulse(time, 0.6, 2.8), pulse(time, 2.8, 5), pulse(time, 5, 7.2));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** Without WebGL the sea is flat, but the tide still comes. */
function calm(canvas: HTMLCanvasElement): Print {
  const pen = canvas.getContext("2d")!;
  return {
    draw(time) {
      const { width, height } = canvas;
      pen.fillStyle = "#e3efec";
      pen.fillRect(0, 0, width, height);
      pen.fillStyle = "#0b3a42";
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.font = `400 ${width * 0.085}px "${FAMILY}", sans-serif`;
      pen.fillText("ALTA MAREA", width / 2, height / 2);
      pen.globalAlpha = 0.85;
      pen.fillStyle = "#1c7277";
      pen.fillRect(0, height * (1 - level(time)), width, height);
      pen.globalAlpha = 1;
    },
    dispose() {},
  };
}
