#version 300 es
precision highp float;

uniform float uTime;
uniform float uLevel;
uniform vec4 uSeen; // how visible the title and the three credits are
uniform sampler2D uWords;
in vec2 vAt; // 0 to 2.39, 0 to 1 from the bottom
out vec4 color;

const vec3 SKY = vec3(0.89, 0.937, 0.925);
const vec3 HAZE = vec3(0.76, 0.87, 0.86);
const vec3 DEEP = vec3(0.02, 0.17, 0.2);
const vec3 SHALLOW = vec3(0.16, 0.55, 0.56);
const vec3 MOON = vec3(0.93, 0.36, 0.16);

float wave(float x, float layer) {
  return sin(x * (2.3 + layer * 0.7) + uTime * (0.5 + layer * 0.13) + layer * 2.1) * 0.022
       + sin(x * (5.9 - layer * 0.6) - uTime * (0.8 + layer * 0.1) + layer) * 0.009;
}

/** Words are in four bands of the texture: the title takes the upper half. */
float word(vec2 at, int which) {
  vec2 uv = vec2(at.x / 2.39, 0.0);
  float ink;
  if (which == 0) {
    uv.y = 0.5 + (at.y - 0.5) * 0.72 + 0.25;
    ink = (uv.y > 0.5 && uv.y < 1.0) ? texture(uWords, uv).r : 0.0;
  } else {
    float band = float(3 - which) * 0.1667;
    float local = (at.y - 0.62) * 0.9 + 0.0833;
    ink = (local > 0.0 && local < 0.1667) ? texture(uWords, vec2(uv.x + 0.17, band + local)).r : 0.0;
  }
  return ink;
}

float words(vec2 at) {
  return word(at, 0) * uSeen.x + word(at, 1) * uSeen.y + word(at, 2) * uSeen.z + word(at, 3) * uSeen.w;
}
