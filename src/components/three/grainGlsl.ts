// GLSL shared by the grain scenes (the brand packs and the seed tray).

export const grainColorGlsl = /* glsl */ `
vec3 grainColor(vec3 a, vec3 b, vec3 c, vec4 s) {
  vec3 base = mix(a, b, s.y);
  base = mix(base, c, step(0.86, s.z) * 0.75);
  return base * (0.9 + s.x * 0.2);
}
`;

export const rotAxisGlsl = /* glsl */ `
mat3 rotAxis(vec3 axis, float a) {
  float s = sin(a);
  float c = cos(a);
  float oc = 1.0 - c;
  return mat3(
    oc * axis.x * axis.x + c,          oc * axis.x * axis.y + axis.z * s, oc * axis.z * axis.x - axis.y * s,
    oc * axis.x * axis.y - axis.z * s, oc * axis.y * axis.y + c,          oc * axis.y * axis.z + axis.x * s,
    oc * axis.z * axis.x + axis.y * s, oc * axis.y * axis.z - axis.x * s, oc * axis.z * axis.z + c
  );
}
`;

/** Soft daylight for small, rounded grains: wrap diffuse, sky/ground fill, a little sheen. */
export const grainFragmentShader = /* glsl */ `
uniform vec3 uLightDir;
uniform vec3 uSky;
uniform vec3 uGround;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vBase;
varying float vAo;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uLightDir);

  float wrap = clamp((dot(N, L) + 0.45) / 1.45, 0.0, 1.0);
  vec3 hemi = mix(uGround, uSky, N.y * 0.5 + 0.5);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.16;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.1;

  vec3 col = vBase * (hemi * 0.55 + wrap * 0.75) * vAo;
  col += vec3(spec) + rim * uSky;

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/** Soft round contact shadow drawn on a plane, instead of a shadow-map pass. */
export const blobShadowVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const blobShadowFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.0, 1.0, d));
  a = pow(a, 1.6) * uOpacity;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}
`;
