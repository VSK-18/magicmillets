"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { createRandom } from "./random";
import type { SceneProps } from "./types";

const CAMERA = { x: 0, y: 1.62, z: 6 };

// Shared by blades and seed heads, so a head always sits on its own stalk.
const bendGlsl = /* glsl */ `
uniform float uTime;
uniform vec3 uPointer;
uniform float uPointerAmt;

vec2 stalkBend(vec3 base, vec4 params, vec4 seed) {
  float yaw = seed.x * 6.2831;
  vec2 facing = vec2(cos(yaw), sin(yaw));
  vec2 windDir = normalize(vec2(0.85, -0.35));
  float gust = 0.2 * sin(uTime * 1.05 + dot(base.xz, vec2(0.32, 0.18)) + seed.y * 1.5)
             + 0.1 * sin(uTime * 2.6 + base.x * 1.3 - base.z * 0.6 + seed.y * 6.0);
  vec2 wind = windDir * (0.1 + gust) * (0.55 + 0.45 * params.w);
  vec2 away = base.xz - uPointer.xz;
  float d = length(away);
  float push = uPointerAmt * (1.0 - smoothstep(0.0, 1.5, d));
  return facing * params.z + wind + (away / max(d, 0.001)) * push * 0.95;
}
`;

const fogGlsl = /* glsl */ `
uniform vec3 uFog;
uniform vec2 uFogRange;
varying float vDepth;
vec3 applyFog(vec3 col) {
  float f = smoothstep(uFogRange.x, uFogRange.y, vDepth);
  return mix(col, uFog, f);
}
`;

const bladeVertex = /* glsl */ `
attribute vec3 aBase;
attribute vec4 aParams; // height, width, lean, kind (0 leaf, 1 stalk)
attribute vec4 aSeed;

varying float vU;
varying vec4 vSeed;
varying float vKind;
varying float vDepth;
varying float vFacing;

${bendGlsl}

void main() {
  float u = position.y;
  float h = aParams.x;
  float w = aParams.y * (1.0 - 0.85 * u);
  float yaw = aSeed.x * 6.2831;
  vec2 facing = vec2(cos(yaw), sin(yaw));
  vec2 side = vec2(-facing.y, facing.x);

  vec2 bend = stalkBend(aBase, aParams, aSeed);
  vec3 p;
  p.xz = aBase.xz + side * position.x * w + bend * u * u * h;
  p.y = h * u * (1.0 - 0.3 * dot(bend, bend) * u);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  vU = u;
  vSeed = aSeed;
  vKind = aParams.w;
  vec3 viewDir = normalize(cameraPosition - p);
  vFacing = abs(dot(normalize(vec3(facing.x, 0.0, facing.y)), viewDir));
  gl_Position = projectionMatrix * mv;
}
`;

const bladeFragment = /* glsl */ `
uniform vec3 uLeafBase;
uniform vec3 uLeafTip;
uniform vec3 uStalkTip;

varying float vU;
varying vec4 vSeed;
varying float vKind;
varying float vFacing;

${fogGlsl}

void main() {
  vec3 tip = mix(uLeafTip, uStalkTip, vKind);
  vec3 col = mix(uLeafBase, tip, smoothstep(0.0, 1.0, vU));
  col *= 0.82 + vSeed.z * 0.28;
  // Light passing through the blade near its tip.
  col += vec3(0.06, 0.05, 0.0) * smoothstep(0.4, 1.0, vU) * (1.0 - vFacing);
  col *= 0.72 + 0.28 * vU;
  gl_FragColor = vec4(applyFog(col), 1.0);
  #include <colorspace_fragment>
}
`;

const headVertex = /* glsl */ `
attribute vec3 aBase;
attribute vec4 aParams;
attribute vec4 aSeed;

uniform float uHeadLength;

varying vec3 vNormal;
varying float vT;
varying float vAngle;
varying vec4 vSeed;
varying float vDepth;

${bendGlsl}

void main() {
  float h = aParams.x;
  vec2 bend = stalkBend(aBase, aParams, aSeed);
  float b2 = dot(bend, bend);
  vec3 tip = vec3(aBase.x + bend.x * h, h * (1.0 - 0.3 * b2), aBase.z + bend.y * h);
  vec3 tangent = normalize(vec3(2.0 * bend.x * h, h * (1.0 - 0.6 * b2), 2.0 * bend.y * h));

  // The heavy head nods over in the direction the stalk leans.
  vec2 dirXZ = length(bend) > 0.001 ? normalize(bend) : vec2(1.0, 0.0);
  float droop = 0.22 + aSeed.w * 0.3;
  vec3 axis = normalize(tangent + vec3(dirXZ.x, -0.2, dirXZ.y) * droop);

  vec3 ref = abs(axis.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 bx = normalize(cross(ref, axis));
  vec3 bz = cross(axis, bx);

  float len = uHeadLength * (0.75 + aSeed.z * 0.5);
  float t = clamp(position.y / len + 0.5, 0.0, 1.0);
  float taper = mix(1.0, 0.45, t);
  vec3 local = bx * position.x * taper + axis * (t * len) + bz * position.z * taper;
  vec3 p = tip + local;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  vNormal = normalize(bx * position.x + bz * position.z + axis * 0.2);
  vT = t;
  vAngle = atan(position.z, position.x);
  vSeed = aSeed;
  gl_Position = projectionMatrix * mv;
}
`;

const headFragment = /* glsl */ `
uniform vec3 uHeadA;
uniform vec3 uHeadB;
uniform vec3 uLightDir;

varying vec3 vNormal;
varying float vT;
varying float vAngle;
varying vec4 vSeed;

${fogGlsl}

void main() {
  vec3 N = normalize(vNormal);
  vec3 base = mix(uHeadA, uHeadB, vSeed.y);
  // Rows of tiny seeds around the head.
  float bumps = sin(vT * 22.0 + vAngle * 2.0) * sin(vAngle * 5.0);
  base *= 0.93 + 0.08 * bumps;
  base *= mix(0.85, 1.08, vT);
  float light = clamp((dot(N, normalize(uLightDir)) + 0.5) / 1.5, 0.0, 1.0);
  vec3 col = base * (0.62 + 0.48 * light);
  gl_FragColor = vec4(applyFog(col), 1.0);
  #include <colorspace_fragment>
}
`;

const groundVertex = /* glsl */ `
varying float vDepth;
varying vec2 vXZ;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vXZ = world.xz;
  vec4 mv = viewMatrix * world;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const groundFragment = /* glsl */ `
uniform vec3 uSoil;
varying vec2 vXZ;
${fogGlsl}
void main() {
  float n = sin(vXZ.x * 1.7) * sin(vXZ.y * 2.3) * 0.5 + sin(vXZ.x * 5.1 + vXZ.y * 3.7) * 0.25;
  vec3 col = uSoil * (0.92 + 0.08 * n);
  gl_FragColor = vec4(applyFog(col), 1.0);
  #include <colorspace_fragment>
}
`;

const moteVertex = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime;
uniform float uPixelRatio;
varying float vAlpha;
void main() {
  vec3 p;
  p.x = mod(aSeed.x * 24.0 + uTime * (0.25 + aSeed.w * 0.25), 24.0) - 12.0;
  p.y = 0.4 + aSeed.y * 2.2 + sin(uTime * 0.7 + aSeed.z * 20.0) * 0.12;
  p.z = 4.0 - aSeed.z * 16.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (2.0 + aSeed.w * 3.0) * uPixelRatio * (6.0 / -mv.z);
  vAlpha = 0.35 + 0.4 * aSeed.y;
  gl_Position = projectionMatrix * mv;
}
`;

const moteFragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d) * vAlpha;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}
`;

function buildField(tier: SceneProps["tier"]) {
  const bladeCount = tier === "high" ? 9000 : 3600;
  const stalkShare = 0.42;
  const rand = createRandom(1959);
  const base = new Float32Array(bladeCount * 3);
  const params = new Float32Array(bladeCount * 4);
  const seed = new Float32Array(bladeCount * 4);
  const stalks: number[] = [];

  for (let i = 0; i < bladeCount; i++) {
    // Spread over the camera's wedge of ground, denser close up.
    const d = 3.2 + 34 * Math.pow(rand(), 1.25);
    const x = (rand() * 2 - 1) * (1.2 + d * 0.72);
    base.set([CAMERA.x + x, 0, CAMERA.z - d], i * 3);
    const stalk = rand() < stalkShare;
    if (stalk) stalks.push(i);
    params.set(
      stalk
        ? [1.05 + rand() * 0.55, 0.022 + rand() * 0.01, 0.05 + rand() * 0.12, 1]
        : [0.45 + rand() * 0.55, 0.05 + rand() * 0.035, 0.3 + rand() * 0.55, 0],
      i * 4,
    );
    seed.set([rand(), rand(), rand(), rand()], i * 4);
  }

  const bladeShape = new THREE.PlaneGeometry(1, 1, 1, 7);
  bladeShape.translate(0, 0.5, 0);
  const blades = new THREE.InstancedBufferGeometry();
  blades.index = bladeShape.index;
  blades.setAttribute("position", bladeShape.getAttribute("position"));
  blades.setAttribute("aBase", new THREE.InstancedBufferAttribute(base, 3));
  blades.setAttribute("aParams", new THREE.InstancedBufferAttribute(params, 4));
  blades.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
  blades.instanceCount = bladeCount;

  const hb = new Float32Array(stalks.length * 3);
  const hp = new Float32Array(stalks.length * 4);
  const hs = new Float32Array(stalks.length * 4);
  stalks.forEach((idx, j) => {
    hb.set(base.subarray(idx * 3, idx * 3 + 3), j * 3);
    hp.set(params.subarray(idx * 4, idx * 4 + 4), j * 4);
    hs.set(seed.subarray(idx * 4, idx * 4 + 4), j * 4);
  });
  const headShape = new THREE.CapsuleGeometry(0.024, 0.13, 3, 7);
  const heads = new THREE.InstancedBufferGeometry();
  heads.index = headShape.index;
  heads.setAttribute("position", headShape.getAttribute("position"));
  heads.setAttribute("aBase", new THREE.InstancedBufferAttribute(hb, 3));
  heads.setAttribute("aParams", new THREE.InstancedBufferAttribute(hp, 4));
  heads.setAttribute("aSeed", new THREE.InstancedBufferAttribute(hs, 4));
  heads.instanceCount = stalks.length;

  const moteCount = tier === "high" ? 160 : 70;
  const moteSeeds = new Float32Array(moteCount * 4);
  for (let m = 0; m < moteSeeds.length; m++) moteSeeds[m] = rand();
  const motes = new THREE.BufferGeometry();
  motes.setAttribute("position", new THREE.BufferAttribute(new Float32Array(moteCount * 3), 3));
  motes.setAttribute("aSeed", new THREE.BufferAttribute(moteSeeds, 4));

  return { blades, heads, motes };
}

function FieldScene({ reduced, tier, lookAtY }: Pick<SceneProps, "reduced" | "tier"> & { lookAtY: number }) {
  const blades = useRef<THREE.ShaderMaterial>(null);
  const heads = useRef<THREE.ShaderMaterial>(null);
  const motes = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef(new THREE.Vector3(0, 0, 99));
  const hovering = useRef(false);
  const pointerAmt = useRef(0);
  const time = useRef(3.2);

  const geometry = useMemo(() => buildField(tier), [tier]);

  const shared = useMemo(
    () => ({
      uTime: { value: 3.2 },
      uPointer: { value: new THREE.Vector3(0, 0, 99) },
      uPointerAmt: { value: 0 },
      uFog: { value: new THREE.Color("#f3e3c2") },
      uFogRange: { value: new THREE.Vector2(9, 36) },
    }),
    [],
  );

  const bladeUniforms = useMemo(
    () => ({
      ...shared,
      uLeafBase: { value: new THREE.Color("#4f6b35") },
      uLeafTip: { value: new THREE.Color("#a9b86c") },
      uStalkTip: { value: new THREE.Color("#c8b673") },
    }),
    [shared],
  );

  const headUniforms = useMemo(
    () => ({
      ...shared,
      uHeadLength: { value: 0.17 },
      uHeadA: { value: new THREE.Color("#c9a24c") },
      uHeadB: { value: new THREE.Color("#a89a52") },
      uLightDir: { value: new THREE.Vector3(-0.6, 0.8, 0.4) },
    }),
    [shared],
  );

  const groundUniforms = useMemo(
    () => ({ uFog: shared.uFog, uFogRange: shared.uFogRange, uSoil: { value: new THREE.Color("#7d7a45") } }),
    [shared],
  );

  const moteUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color("#d9b45f") },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    if (!reduced) time.current += dt;
    pointerAmt.current = THREE.MathUtils.damp(pointerAmt.current, hovering.current ? 1 : 0, 3.5, dt);

    for (const mat of [blades.current, heads.current]) {
      if (!mat) continue;
      mat.uniforms.uTime.value = time.current;
      mat.uniforms.uPointer.value.copy(pointer.current);
      mat.uniforms.uPointerAmt.value = pointerAmt.current;
    }
    if (motes.current) {
      motes.current.uniforms.uTime.value = time.current;
      motes.current.uniforms.uPixelRatio.value = state.viewport.dpr;
    }

    const { camera } = state;
    const px = reduced ? 0 : state.pointer.x * 0.4;
    const drift = reduced ? 0 : Math.sin(time.current * 0.12) * 0.25;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, CAMERA.x + px + drift, 2, dt);
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      CAMERA.y + (reduced ? 0 : state.pointer.y * 0.1),
      2,
      dt,
    );
    camera.lookAt(camera.position.x * 0.4, lookAtY, -8);
  });

  return (
    <>
      {/* Invisible ground: only there to tell where the pointer is in the field. */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.6, -6]}
        visible={false}
        onPointerMove={(e) => {
          pointer.current.copy(e.point);
          hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
      >
        <planeGeometry args={[60, 40]} />
        <meshBasicMaterial />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, -20]} raycast={() => null}>
        <planeGeometry args={[140, 60]} />
        <shaderMaterial vertexShader={groundVertex} fragmentShader={groundFragment} uniforms={groundUniforms} />
      </mesh>

      <mesh geometry={geometry.blades} frustumCulled={false} raycast={() => null}>
        <shaderMaterial
          ref={blades}
          vertexShader={bladeVertex}
          fragmentShader={bladeFragment}
          uniforms={bladeUniforms}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometry.heads} frustumCulled={false} raycast={() => null}>
        <shaderMaterial ref={heads} vertexShader={headVertex} fragmentShader={headFragment} uniforms={headUniforms} />
      </mesh>
      <points geometry={geometry.motes} frustumCulled={false} raycast={() => null}>
        <shaderMaterial
          ref={motes}
          vertexShader={moteVertex}
          fragmentShader={moteFragment}
          uniforms={moteUniforms}
          transparent
          depthWrite={false}
        />
      </points>
    </>
  );
}

export default function MilletField({ lookAtY = 1.25, ...props }: SceneProps & { lookAtY?: number }) {
  return (
    <SceneCanvas {...props} camera={{ position: [CAMERA.x, CAMERA.y, CAMERA.z], fov: 40, near: 0.1, far: 80 }}>
      <FieldScene reduced={props.reduced} tier={props.tier} lookAtY={lookAtY} />
    </SceneCanvas>
  );
}
