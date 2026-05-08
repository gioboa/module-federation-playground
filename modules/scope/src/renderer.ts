import fragment from "./scope.glsl";

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }`;

export interface Frame {
  wave: Uint8Array;
  spectrum: Uint8Array;
  level: number;
  flash: number;
  folds: number;
}

/** Returns undefined when WebGL 2 is unavailable. */
export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Scope shader failed to link");
  }
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  const texture = () => {
    const created = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, created);
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
      gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
    }
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
    }
    return created;
  };

  const sound = texture();
  let targets: { texture: WebGLTexture; buffer: WebGLFramebuffer }[] = [];
  let width = 0;
  let height = 0;

  function resize() {
    for (const target of targets) {
      gl!.deleteTexture(target.texture);
      gl!.deleteFramebuffer(target.buffer);
    }
    ({ width, height } = canvas);
    targets = [0, 1].map(() => {
      const created = texture();
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, width, height, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
      const buffer = gl!.createFramebuffer();
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, buffer);
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, created, 0);
      return { texture: created, buffer };
    });
  }

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    size: at("size"), time: at("time"), level: at("level"), flash: at("flash"), folds: at("folds"),
  };
  gl.uniform1i(at("wave"), 0);
  gl.uniform1i(at("previous"), 1);

  return {
    draw(frame: Frame) {
      if (canvas.width !== width || canvas.height !== height) resize();
      const bins = frame.wave.length;
      const pixels = new Uint8Array(bins * 2);
      pixels.set(frame.wave);
      pixels.set(frame.spectrum.subarray(0, bins), bins);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sound);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, bins, 2, 0, gl.RED, gl.UNSIGNED_BYTE, pixels);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, targets[0].texture);

      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniforms.size, width, height);
      gl.uniform1f(uniforms.time, performance.now() / 1000);
      gl.uniform1f(uniforms.level, frame.level);
      gl.uniform1f(uniforms.flash, frame.flash);
      gl.uniform1f(uniforms.folds, frame.folds);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1].buffer);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets[1].buffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      targets.reverse();
    },
    // Browsers cap live contexts, so free this one when the unit is removed.
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
