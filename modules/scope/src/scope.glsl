#version 300 es
precision highp float;

uniform sampler2D wave;     // row 0: waveform, row 1: spectrum
uniform sampler2D previous; // last frame, for the feedback trails
uniform vec2 size;
uniform float time;
uniform float level;
uniform float flash;
uniform float folds;
out vec4 color;

vec3 ink(float t) {
  return 0.55 + 0.45 * cos(6.2832 * (t + vec3(0.02, 0.28, 0.62)));
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / min(size.x, size.y);
  float radius = length(p);
  float angle = atan(p.y, p.x) + time * 0.08;

  // Fold the circle so the waveform repeats as mirrored petals.
  float sector = 6.2832 / folds;
  float fold = abs(mod(angle, sector) - sector * 0.5) / (sector * 0.5);
  float sound = texture(wave, vec2(fold * 0.8, 0.25)).r * 2.0 - 1.0;
  float bass = texture(wave, vec2(0.02, 0.75)).r;
  float band = texture(wave, vec2(radius * 0.35, 0.75)).r;

  float ring = 0.42 + bass * 0.22 + sound * 0.55;
  float line = 0.012 / (abs(radius - ring) + 0.008);
  float inner = 0.006 / (abs(radius - ring * 0.5) + 0.008);
  vec3 light = ink(time * 0.05 + radius * 0.4) * line + ink(time * 0.05 + 0.4) * inner;
  light += ink(fold + time * 0.03) * band * band * 0.12;
  light *= 0.12 + min(1.0, level * 5.0);
  light += flash * 0.35 * smoothstep(0.5, 0.0, radius) * ink(time * 0.1);

  // Zoom and turn the previous frame to pull the trails into a tunnel.
  vec2 q = uv - 0.5;
  float turn = 0.012 + bass * 0.02;
  q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * q * (0.975 - flash * 0.02);
  vec3 trail = texture(previous, q + 0.5).rgb;
  color = vec4(max(light, trail * 0.935 - 0.004), 1.0);
}
