"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { blobShadowFragment, blobShadowVertex, grainColorGlsl, grainFragmentShader, rotAxisGlsl } from "./grainGlsl";
import { createRandom, GOLDEN_ANGLE } from "./random";
import type { SceneProps } from "./types";

// The heaped mound of bhagar inside the bowl, as a height over radius.
const MOUND = { r: 1.42, base: 0.7, peak: 0.42 };

const FOV = 33;
const LOOK_AT = new THREE.Vector3(0, 0.6, 0);
const VIEW_DIR = new THREE.Vector3(0, 0.44, 0.9).normalize();
const camTarget = new THREE.Vector3();

function moundY(r: number) {
  const k = Math.min(r / MOUND.r, 1);
  return MOUND.base + MOUND.peak * Math.pow(1 - k * k, 0.85);
}

const vertexShader = /* glsl */ `
attribute vec3 aBase;
attribute vec4 aSeed;
attribute float aRole;

uniform float uTime;
uniform vec3 uPointer;
uniform float uPointerAmt;
uniform vec2 uGrain;
uniform vec3 uMound;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vBase;
varying float vAo;

${rotAxisGlsl}
${grainColorGlsl}

float mound(float r) {
  float k = clamp(r / uMound.x, 0.0, 1.0);
  return uMound.y + uMound.z * pow(1.0 - k * k, 0.85);
}

void main() {
  vec3 axis = normalize(aSeed.yzw * 2.0 - 1.0 + vec3(0.001));
  float angle = aSeed.x * 6.2831;
  float size = 0.82 + aSeed.w * 0.36;
  float vis = 1.0;
  float ao = 1.0;
  vec3 pos;

  if (aRole < 0.5) {
    // Resting in the mound. The pointer parts the grains it passes over.
    pos = aBase;
    vec2 d = pos.xz - uPointer.xz;
    float dist = length(d);
    float push = uPointerAmt * (1.0 - smoothstep(0.0, 0.62, dist));
    pos.xz += (d / max(dist, 0.001)) * push * 0.22;
    pos.y -= push * 0.06;
    angle += push * 1.6;
    float r = length(aBase.xz);
    float depth = mound(r) - aBase.y;
    ao = clamp(1.0 - depth * 6.0, 0.5, 1.0);
    ao *= mix(1.0, 0.7, smoothstep(1.0, 1.45, r));
  } else if (aRole < 1.5) {
    // Falling in the stream from the spout above the frame.
    float ph = fract(uTime * 0.42 + aSeed.x);
    float fall = ph * ph * 0.45 + ph * 0.55;
    float spread = 0.025 + 0.06 * ph;
    vec2 off = (aSeed.yz - 0.5) * 2.0 * spread;
    pos = vec3(off.x, mix(3.7, mound(0.0) + 0.03, fall), off.y);
    pos.x += sin(uTime * 2.3 + aSeed.w * 9.0) * 0.008;
    angle += uTime * (3.0 + aSeed.w * 5.0);
    vis = 1.0 - smoothstep(0.95, 1.0, ph);
  } else {
    // Bouncing off the top of the mound, then rolling down its side.
    float ph = fract(uTime * 0.55 + aSeed.x);
    float tt = ph * 1.25;
    float a = aSeed.y * 6.2831;
    float vh = 0.22 + aSeed.z * 0.5;
    float vy = 0.4 + aSeed.w * 0.6;
    pos = vec3(cos(a) * vh * tt, mound(0.0) + 0.02 + vy * tt - 2.4 * tt * tt, sin(a) * vh * tt);
    pos.y = max(pos.y, mound(length(pos.xz)) + 0.01);
    angle += tt * 9.0 * (aSeed.z - 0.5);
    vis = smoothstep(0.0, 0.06, ph) * (1.0 - smoothstep(0.7, 1.0, ph));
  }

  mat3 R = rotAxis(axis, angle);
  vec3 axes = vec3(uGrain.x, uGrain.y, uGrain.y) * size;
  vec3 local = R * (position * axes * vis);
  vec3 n = normalize(R * (position / axes));

  vec4 world = modelMatrix * vec4(pos + local, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * n);
  vBase = grainColor(uColA, uColB, uColC, aSeed);
  vAo = ao;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

function buildGrains(tier: SceneProps["tier"]) {
  const counts = tier === "high" ? { heap: 6800, stream: 560, splash: 280 } : { heap: 3200, stream: 300, splash: 140 };
  const total = counts.heap + counts.stream + counts.splash;
  const rand = createRandom(1959);
  const base = new Float32Array(total * 3);
  const seed = new Float32Array(total * 4);
  const role = new Float32Array(total);

  let i = 0;
  const perLayer = Math.floor(counts.heap / 2);
  for (let layer = 0; layer < 2; layer++) {
    for (let k = 0; k < perLayer; k++, i++) {
      const r = MOUND.r * Math.sqrt((k + 0.5 + layer * 0.5) / perLayer);
      const th = k * GOLDEN_ANGLE + layer * 1.31 + (rand() - 0.5) * 0.25;
      const y = moundY(r) - (layer === 0 ? 0.03 : 0) - rand() * 0.012;
      base[i * 3] = Math.cos(th) * r;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = Math.sin(th) * r;
      role[i] = 0;
    }
  }
  for (; i < perLayer * 2 + counts.stream; i++) role[i] = 1;
  for (; i < total; i++) role[i] = 2;
  for (let s = 0; s < total * 4; s++) seed[s] = rand();

  const shape = new THREE.IcosahedronGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", shape.getAttribute("position"));
  geometry.setAttribute("aBase", new THREE.InstancedBufferAttribute(base, 3));
  geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
  geometry.setAttribute("aRole", new THREE.InstancedBufferAttribute(role, 1));
  geometry.instanceCount = total;
  return geometry;
}

// A clay bowl turned on a wheel: terracotta, with a painted cream band.
function buildBowl() {
  const profile = new THREE.SplineCurve([
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.55, 0.0),
    new THREE.Vector2(0.9, 0.05),
    new THREE.Vector2(1.18, 0.18),
    new THREE.Vector2(1.4, 0.4),
    new THREE.Vector2(1.53, 0.62),
    new THREE.Vector2(1.6, 0.8),
    new THREE.Vector2(1.62, 0.9),
  ]);
  const geometry = new THREE.LatheGeometry(profile.getPoints(150), 112);
  const pos = geometry.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const clay = new THREE.Color("#b5552f");
  const clayDeep = new THREE.Color("#93401f");
  const cream = new THREE.Color("#f1e3c6");
  const line = new THREE.Color("#6e2a14");
  const c = new THREE.Color();
  for (let v = 0; v < pos.count; v++) {
    const y = pos.getY(v);
    c.copy(clayDeep).lerp(clay, THREE.MathUtils.smoothstep(y, 0.0, 0.35));
    if (y > 0.47 && y < 0.55) c.copy(cream);
    if ((y > 0.445 && y < 0.47) || (y > 0.55 && y < 0.575)) c.copy(line);
    if (y > 0.84) c.copy(clay).lerp(cream, 0.08);
    c.toArray(colors, v * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function buildMoundBase() {
  const pts: THREE.Vector2[] = [];
  for (let s = 0; s <= 40; s++) {
    const r = (s / 40) * 1.5;
    pts.push(new THREE.Vector2(r, Math.min(moundY(Math.min(r, MOUND.r)), moundY(r)) - 0.045));
  }
  return new THREE.LatheGeometry(pts, 72);
}

function PourScene({ reduced, tier }: Pick<SceneProps, "reduced" | "tier">) {
  const group = useRef<THREE.Group>(null);
  const grains = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef(new THREE.Vector3(0, 0, 9));
  const hovering = useRef(false);
  const pointerAmt = useRef(0);
  const time = useRef(1.6);
  const framed = useRef(false);

  const grainGeometry = useMemo(() => buildGrains(tier), [tier]);
  const bowlGeometry = useMemo(() => buildBowl(), []);
  const moundGeometry = useMemo(() => buildMoundBase(), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 1.6 },
      uPointer: { value: new THREE.Vector3(0, 0, 9) },
      uPointerAmt: { value: 0 },
      uGrain: { value: new THREE.Vector2(0.06, 0.043) },
      uMound: { value: new THREE.Vector3(MOUND.r, MOUND.base, MOUND.peak) },
      uColA: { value: new THREE.Color("#f3e0a4") },
      uColB: { value: new THREE.Color("#e2c272") },
      uColC: { value: new THREE.Color("#cda65c") },
      uLightDir: { value: new THREE.Vector3(-3, 5, 3).normalize() },
      uSky: { value: new THREE.Color("#fff6e4") },
      uGround: { value: new THREE.Color("#b48a52") },
    }),
    [],
  );

  const shadowUniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color("#6b3a1c") }, uOpacity: { value: 0.32 } }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const mat = grains.current;
    if (!mat) return;

    if (!reduced) {
      time.current += dt;
      if (group.current) group.current.rotation.y += dt * 0.06;
    }
    mat.uniforms.uTime.value = time.current;

    pointerAmt.current = THREE.MathUtils.damp(pointerAmt.current, hovering.current ? 1 : 0, 5, dt);
    mat.uniforms.uPointer.value.copy(pointer.current);
    mat.uniforms.uPointerAmt.value = pointerAmt.current;

    // Keep the whole bowl in frame for any aspect ratio, with a little pointer parallax.
    const { camera, size } = state;
    const aspect = size.width / Math.max(size.height, 1);
    const span = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(4.15 / (span * aspect), 3.9 / span);
    const px = reduced ? 0 : state.pointer.x * 0.5;
    const py = reduced ? 0 : state.pointer.y * 0.25;
    camTarget.copy(VIEW_DIR).multiplyScalar(dist).add(LOOK_AT);
    camTarget.x += px;
    camTarget.y += py;
    // Snap on the first frame (and for the single still frame of reduced motion).
    const k = reduced || !framed.current ? 1 : 1 - Math.exp(-3 * dt);
    framed.current = true;
    camera.position.lerp(camTarget, k);
    camera.lookAt(LOOK_AT);
  });

  return (
    <>
      <hemisphereLight args={["#fff3df", "#b98a55", 1.9]} />
      <directionalLight position={[-3, 5, 3]} intensity={2.8} color="#fff0d8" />

      <mesh rotation-x={-Math.PI / 2} position={[0.3, 0.002, 0.15]} renderOrder={-1}>
        <planeGeometry args={[5.6, 4.4]} />
        <shaderMaterial
          vertexShader={blobShadowVertex}
          fragmentShader={blobShadowFragment}
          uniforms={shadowUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <group ref={group}>
        <mesh geometry={bowlGeometry}>
          <meshStandardMaterial vertexColors roughness={0.88} metalness={0} side={THREE.DoubleSide} />
        </mesh>
        <mesh position-y={0.9} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.585, 0.045, 14, 128]} />
          <meshStandardMaterial color="#a94c2a" roughness={0.8} />
        </mesh>

        <mesh
          geometry={moundGeometry}
          onPointerMove={(e) => {
            if (!group.current) return;
            pointer.current.copy(group.current.worldToLocal(e.point.clone()));
            hovering.current = true;
          }}
          onPointerLeave={() => {
            hovering.current = false;
          }}
        >
          <meshStandardMaterial color="#c9a056" roughness={1} />
        </mesh>

        <mesh geometry={grainGeometry} frustumCulled={false} raycast={() => null}>
          <shaderMaterial
            ref={grains}
            vertexShader={vertexShader}
            fragmentShader={grainFragmentShader}
            uniforms={uniforms}
          />
        </mesh>
      </group>
    </>
  );
}

export default function GrainPour(props: SceneProps) {
  return (
    <SceneCanvas {...props} camera={{ position: [0, 4.5, 8.6], fov: FOV, near: 0.1, far: 60 }}>
      <PourScene reduced={props.reduced} tier={props.tier} />
    </SceneCanvas>
  );
}
