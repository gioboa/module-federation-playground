uniform float uTurn;
varying vec2 vUv;
varying vec3 vNormal;

// Candy stripes that wind around the drum as it plays.
void main() {
  float stripe = step(0.5, fract(vUv.x * 9.0 + vUv.y * 1.6 - uTurn));
  float edge = step(0.94, vUv.y) + step(vUv.y, 0.06);
  vec3 color = mix(vec3(1.0, 0.86, 0.92), vec3(0.93, 0.16, 0.42), stripe);
  color = mix(color, vec3(1.0, 0.72, 0.16), min(edge, 1.0));
  float light = dot(normalize(vNormal), normalize(vec3(-0.4, 0.7, 0.6)));
  color *= light > 0.45 ? 1.0 : light > 0.05 ? 0.82 : 0.6;
  gl_FragColor = vec4(color, 1.0);
}
