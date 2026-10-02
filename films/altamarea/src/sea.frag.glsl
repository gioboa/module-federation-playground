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
