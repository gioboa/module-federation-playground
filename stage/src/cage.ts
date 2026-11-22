import { type Touch } from "@vetro/court";
import {
  AdditiveBlending, BoxGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Vector4,
} from "three";

const HITS = 4;

const vertex = /* glsl */ `
  varying vec3 world;
  varying vec2 local;
  varying vec3 normalWay;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    world = place.xyz;
    local = uv;
    normalWay = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * place;
  }
`;

const glass = /* glsl */ `
  uniform vec4 hits[${HITS}]; // where, and how long ago
  uniform float shown;
  varying vec3 world;
  varying vec2 local;
  varying vec3 normalWay;
  void main() {
    // Whatever stands between the camera and the match steps back.
    float away = (0.1 + 0.9 * smoothstep(8.0, 19.0, distance(world, cameraPosition)));
    vec3 look = normalize(world - cameraPosition);
    float grazing = 1.0 - abs(dot(look, normalWay));
    vec3 mirrored = reflect(look, normalWay);
    // A few long lamps, seen in the glass.
    float lamps = smoothstep(0.86, 1.0, sin(mirrored.x * 7.0 + mirrored.y * 5.0 + mirrored.z * 3.0));
    float light = 0.035 + 0.2 * pow(grazing, 4.0) + lamps * 0.05;
    vec2 edge = min(local, 1.0 - local) / fwidth(local);
    light += (1.0 - smoothstep(0.6, 1.8, min(edge.x, edge.y))) * 0.42;
    for (int i = 0; i < ${HITS}; i++) {
      float age = hits[i].w;
      if (age < 0.0 || age > 1.2) continue;
      float far = distance(world, hits[i].xyz);
      float front = age * 5.5;
      float rings = sin((far - front) * 16.0) * 0.5 + 0.5;
      light += rings * smoothstep(1.3, 0.0, abs(far - front)) * pow(1.0 - age / 1.2, 2.0) * 0.6;
      light += smoothstep(0.35, 0.0, far) * pow(1.0 - age / 1.2, 3.0);
    }
    float rise = smoothstep(0.0, 0.08, shown * 1.1 - local.y);
    gl_FragColor = vec4(vec3(light * rise * away), 1.0);
  }
`;

const wire = /* glsl */ `
  uniform float cell;
  uniform float strength;
  uniform float shown;
  uniform vec2 size;
  varying vec2 local;
  varying vec3 world;
  void main() {
    vec2 at = local * size / cell;
    vec2 soft = fwidth(at);
    vec2 off = abs(fract(at - 0.5) - 0.5);
    vec2 line = 1.0 - smoothstep(vec2(0.04), vec2(0.04) + soft, off);
    float drawn = max(line.x, line.y);
    // Too far away to see single wires: a veil instead of a flicker.
    float veil = mix(drawn, 0.22, smoothstep(0.25, 0.8, max(soft.x, soft.y)));
    float rise = smoothstep(0.0, 0.08, shown * 1.1 - local.y);
    gl_FragColor = vec4(vec3(1.0), veil * strength * rise * (0.1 + 0.9 * smoothstep(8.0, 19.0, distance(world, cameraPosition))));
    #include <colorspace_fragment>
  }
`;
