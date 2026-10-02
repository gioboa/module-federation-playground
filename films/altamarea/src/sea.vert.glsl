#version 300 es
in vec2 aAt;
out vec2 vAt;

void main() {
  vAt = (aAt * 0.5 + 0.5) * vec2(2.39, 1.0);
  gl_Position = vec4(aAt, 0.0, 1.0);
}
