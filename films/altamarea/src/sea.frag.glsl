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

void main() {
  vec2 at = vAt;
  vec3 sky = mix(HAZE, SKY, smoothstep(0.0, 0.9, at.y));

  // The moon that pulls the water up, crossing the picture slowly.
  vec2 moon = vec2(1.62 - uTime * 0.018, 0.34 + uLevel * 0.42);
  float disc = smoothstep(0.202, 0.2, length(at - moon));
  vec3 above = mix(sky, MOON, disc);
  above = mix(above, DEEP, words(at));

  vec3 picture = above;
  for (int i = 0; i < 6; i++) {
    float layer = float(i);
    float surface = uLevel - layer * (0.028 + uLevel * 0.055) + wave(at.x, layer);
    float below = smoothstep(0.0, 0.003, surface - at.y);
    vec3 water = mix(SHALLOW, DEEP, layer / 5.0);
    float depth = surface - at.y;

    // Seen through water, the moon breaks into bands.
    float fade = 1.0 - layer * 0.17;
    float ripple = sin(at.y * 88.0 - uTime * 1.3 + sin(at.x * 7.0 + uTime) * 1.4);
    float mirrored = smoothstep(0.0, 0.02, 0.2 - abs(at.x - moon.x) - depth * 0.12) * step(0.15, ripple);
    water = mix(water, MOON, mirrored * 0.75 * fade);
    water += smoothstep(0.012, 0.0, depth) * 0.12;
    picture = mix(picture, water, below);
  }
  // The name goes under last, and stays readable all the way down.
  float under = uLevel + wave(at.x, 0.0) - at.y;
  vec2 bent = at + vec2(sin(at.y * 30.0 + uTime * 1.7) * 0.011, sin(at.x * 9.0 + uTime * 1.1) * 0.006);
  picture = mix(picture, SKY, step(0.0, under) * words(bent) * clamp(0.96 - under * 0.55, 0.0, 1.0));
  color = vec4(picture, 1.0);
}
