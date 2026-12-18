"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { blobShadowFragment, blobShadowVertex, grainColorGlsl, grainFragmentShader, rotAxisGlsl } from "./grainGlsl";
import { createRandom, GOLDEN_ANGLE } from "./random";
import { seedLooks, type SeedSlug } from "./seedPalettes";
import type { SceneProps } from "./types";

const HEAP = { r: 1.18, base: 0.07, peak: 0.52 };

const FOV = 34;
const LOOK_AT = new THREE.Vector3(0, 0, 0.2);
const VIEW_DIR = new THREE.Vector3(0, 0.56, 0.83).normalize();
const camTarget = new THREE.Vector3();

function heapY(r: number) {
  const k = Math.min(r / HEAP.r, 1);
  return HEAP.base + HEAP.peak * Math.pow(1 - k * k, 1.25);
}

const vertexShader = /* glsl */ `
attribute vec3 aBase;
attribute vec4 aSeed;

uniform float uMix;
uniform float uHop;
uniform vec3 uPointer;
uniform float uPointerAmt;
uniform vec2 uGrain0;
uniform vec2 uGrain1;
uniform vec3 uColA0;
uniform vec3 uColB0;
uniform vec3 uColC0;
uniform vec3 uColA1;
uniform vec3 uColB1;
uniform vec3 uColC1;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vBase;
varying float vAo;

${rotAxisGlsl}
${grainColorGlsl}

float heapTop(float r) {
  float k = clamp(r / ${HEAP.r.toFixed(3)}, 0.0, 1.0);
  return ${HEAP.base.toFixed(3)} + ${HEAP.peak.toFixed(3)} * pow(1.0 - k * k, 1.25);
}

void main() {
  float r = length(aBase.xz);
  // A toss that sweeps outward from the centre of the heap.
  float delay = (r / 1.2) * 0.5 + aSeed.w * 0.15;
  float lp = clamp(uMix * 1.65 - delay, 0.0, 1.0);
  float hop = sin(lp * 3.14159) * (0.22 + aSeed.z * 0.4) * uHop;

  vec3 pos = aBase;
  pos.y += hop;
  pos.xz *= 1.0 + hop * 0.25;

  vec2 d = pos.xz - uPointer.xz;
  float dist = length(d);
  float push = uPointerAmt * (1.0 - smoothstep(0.0, 0.5, dist));
  pos.xz += (d / max(dist, 0.001)) * push * 0.16;
  pos.y -= push * 0.05;

  vec3 axis = normalize(aSeed.yzw * 2.0 - 1.0 + vec3(0.001));
  float angle = aSeed.x * 6.2831 + lp * uHop * 6.2831 * (0.5 + aSeed.y) + push * 1.4;
  mat3 R = rotAxis(axis, angle);

  // Size and colour switch at the top of the hop, where the eye can't catch it.
  float swap = smoothstep(0.42, 0.58, lp);
  vec2 g = mix(uGrain0, uGrain1, swap);
  vec3 axes = vec3(g.x, g.y, g.y) * (0.85 + aSeed.w * 0.3);
  vec3 local = R * (position * axes);
  vec3 n = normalize(R * (position / axes));

  vec4 world = modelMatrix * vec4(pos + local, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * n);
  vBase = mix(grainColor(uColA0, uColB0, uColC0, aSeed), grainColor(uColA1, uColB1, uColC1, aSeed), swap);
  float buried = clamp((heapTop(r) - aBase.y) * 6.0, 0.0, 1.0);
  vAo = mix(1.0, 0.62, buried) * mix(1.0, 0.85, smoothstep(0.6, 1.2, r));
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

// A woven bamboo tray seen from above: concentric strands under radial ribs.
const trayVertex = /* glsl */ `
varying vec2 vPos;
void main() {
  vPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const trayFragment = /* glsl */ `
uniform vec3 uStraw;
uniform vec3 uStrawDark;
varying vec2 vPos;
void main() {
  float r = length(vPos);
  float a = atan(vPos.y, vPos.x) / 6.28318 + 0.5;
  float ring = r * 20.0;
  float spoke = a * 72.0;
  float over = mod(floor(ring) + floor(spoke), 2.0);
  float acrossRing = sin(fract(ring) * 3.14159);
  float acrossSpoke = sin(fract(spoke) * 3.14159);
  float strand = mix(acrossRing, acrossSpoke, over);
  vec3 col = mix(uStrawDark, uStraw, 0.35 + 0.65 * strand);
  col *= 0.9 + 0.1 * smoothstep(1.8, 0.2, r);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

function buildHeap(tier: SceneProps["tier"]) {
  const count = tier === "high" ? 8800 : 4000;
  const rand = createRandom(415);
  const base = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  const perLayer = Math.floor(count / 2);
  let i = 0;
  for (let layer = 0; layer < 2; layer++) {
    for (let k = 0; k < perLayer; k++, i++) {
      const r = HEAP.r * Math.sqrt((k + 0.5 + layer * 0.5) / perLayer);
      const th = k * GOLDEN_ANGLE + layer * 0.9 + (rand() - 0.5) * 0.3;
      base[i * 3] = Math.cos(th) * r;
      base[i * 3 + 1] = heapY(r) - (layer === 0 ? 0.028 : 0) - rand() * 0.01;
      base[i * 3 + 2] = Math.sin(th) * r;
    }
  }
  for (let s = 0; s < count * 4; s++) seed[s] = rand();

  // Seeds are tiny on screen, so the 20-face icosahedron is round enough.
  const shape = new THREE.IcosahedronGeometry(1, 0);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", shape.getAttribute("position"));
  geometry.setAttribute("aBase", new THREE.InstancedBufferAttribute(base, 3));
  geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
  geometry.instanceCount = i;
  return geometry;
}

function buildHeapBase() {
  const pts: THREE.Vector2[] = [];
  for (let s = 0; s <= 32; s++) {
    const r = (s / 32) * 1.24;
    pts.push(new THREE.Vector2(r, Math.max(heapY(r) - 0.04, 0.012)));
  }
  return new THREE.LatheGeometry(pts, 64);
}

function TrayScene({ reduced, tier, variety }: Pick<SceneProps, "reduced" | "tier"> & { variety: SeedSlug }) {
  const tray = useRef<THREE.Group>(null);
  const grains = useRef<THREE.ShaderMaterial>(null);
  const heapBase = useRef<THREE.MeshStandardMaterial>(null);
  const mix = useRef(1);
  const pointer = useRef(new THREE.Vector3(0, 0, 9));
  const hovering = useRef(false);
  const pointerAmt = useRef(0);
  const shown = useRef<SeedSlug>(variety);
  const framed = useRef(false);
  const invalidate = useThree((state) => state.invalidate);

  const heapGeometry = useMemo(() => buildHeap(tier), [tier]);
  const heapBaseGeometry = useMemo(() => buildHeapBase(), []);

  const uniforms = useMemo(() => {
    const look = seedLooks[variety];
    return {
      uMix: { value: 1 },
      uHop: { value: 1 },
      uPointer: { value: new THREE.Vector3(0, 0, 9) },
      uPointerAmt: { value: 0 },
      uGrain0: { value: new THREE.Vector2(...look.grain) },
      uGrain1: { value: new THREE.Vector2(...look.grain) },
      uColA0: { value: new THREE.Color(look.colors[0]) },
      uColB0: { value: new THREE.Color(look.colors[1]) },
      uColC0: { value: new THREE.Color(look.colors[2]) },
      uColA1: { value: new THREE.Color(look.colors[0]) },
      uColB1: { value: new THREE.Color(look.colors[1]) },
      uColC1: { value: new THREE.Color(look.colors[2]) },
      uLightDir: { value: new THREE.Vector3(-2.5, 5, 2.5).normalize() },
      uSky: { value: new THREE.Color("#fff6e4") },
      uGround: { value: new THREE.Color("#a98250") },
    };
    // The heap is built once; later varieties arrive through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trayUniforms = useMemo(
    () => ({ uStraw: { value: new THREE.Color("#ddb979") }, uStrawDark: { value: new THREE.Color("#9c7037") } }),
    [],
  );
  const shadowUniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color("#6b4a22") }, uOpacity: { value: 0.3 } }),
    [],
  );

  // A new variety: what is shown now becomes the "from" set, and the toss starts.
  useEffect(() => {
    const mat = grains.current;
    if (!mat || shown.current === variety) return;
    const u = mat.uniforms;
    const to = seedLooks[variety];
    const settled = mix.current > 0.55;
    if (settled) {
      u.uColA0.value.copy(u.uColA1.value);
      u.uColB0.value.copy(u.uColB1.value);
      u.uColC0.value.copy(u.uColC1.value);
      u.uGrain0.value.copy(u.uGrain1.value);
    }
    u.uColA1.value.set(to.colors[0]);
    u.uColB1.value.set(to.colors[1]);
    u.uColC1.value.set(to.colors[2]);
    u.uGrain1.value.set(...to.grain);
    shown.current = variety;
    mix.current = reduced ? 1 : 0;
    u.uHop.value = reduced ? 0 : 1;
    u.uMix.value = mix.current;
    // Reduced motion renders on demand only, so ask for the new still frame.
    invalidate();
  }, [variety, reduced, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const mat = grains.current;
    if (!mat) return;

    if (mix.current < 1) mix.current = Math.min(1, mix.current + dt / 1.25);
    mat.uniforms.uMix.value = mix.current;

    pointerAmt.current = THREE.MathUtils.damp(pointerAmt.current, hovering.current ? 1 : 0, 5, dt);
    mat.uniforms.uPointer.value.copy(pointer.current);
    mat.uniforms.uPointerAmt.value = pointerAmt.current;

    if (heapBase.current) {
      const u = mat.uniforms;
      const swap = THREE.MathUtils.smoothstep(mix.current, 0.35, 0.75);
      heapBase.current.color.copy(u.uColB0.value).lerp(u.uColB1.value, swap).multiplyScalar(0.85);
    }

    if (tray.current) {
      const toss = Math.sin(mix.current * Math.PI) * (reduced ? 0 : 1);
      tray.current.rotation.x = toss * 0.07;
      tray.current.position.y = toss * 0.05;
      if (!reduced) tray.current.rotation.y += dt * 0.05;
    }

    const { camera, size } = state;
    const aspect = size.width / Math.max(size.height, 1);
    const span = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(4.6 / (span * aspect), 3.9 / span);
    camTarget.copy(VIEW_DIR).multiplyScalar(dist).add(LOOK_AT);
    camTarget.x += reduced ? 0 : state.pointer.x * 0.35;
    camTarget.y += reduced ? 0 : state.pointer.y * 0.18;
    const k = reduced || !framed.current ? 1 : 1 - Math.exp(-3 * dt);
    framed.current = true;
    camera.position.lerp(camTarget, k);
    camera.lookAt(LOOK_AT);
  });

  return (
    <>
      <hemisphereLight args={["#fff3df", "#b98a55", 1.9]} />
      <directionalLight position={[-2.5, 5, 2.5]} intensity={2.6} color="#fff0d8" />

      <mesh rotation-x={-Math.PI / 2} position={[0.25, -0.12, 0.12]} renderOrder={-1}>
        <planeGeometry args={[5.4, 4.6]} />
        <shaderMaterial
          vertexShader={blobShadowVertex}
          fragmentShader={blobShadowFragment}
          uniforms={shadowUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <group ref={tray}>
        <mesh rotation-x={-Math.PI / 2} position-y={0}>
          <circleGeometry args={[1.82, 120]} />
          <shaderMaterial vertexShader={trayVertex} fragmentShader={trayFragment} uniforms={trayUniforms} />
        </mesh>
        <mesh position-y={-0.05}>
          <cylinderGeometry args={[1.86, 1.8, 0.1, 120, 1, true]} />
          <meshStandardMaterial color="#a98352" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        <mesh position-y={0.02} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.84, 0.075, 14, 140]} />
          <meshStandardMaterial color="#c4a068" roughness={0.85} />
        </mesh>

        <mesh
          geometry={heapBaseGeometry}
          onPointerMove={(e) => {
            if (!tray.current) return;
            pointer.current.copy(tray.current.worldToLocal(e.point.clone()));
            hovering.current = true;
          }}
          onPointerLeave={() => {
            hovering.current = false;
          }}
        >
          <meshStandardMaterial ref={heapBase} color="#7a6338" roughness={1} />
        </mesh>

        <mesh geometry={heapGeometry} frustumCulled={false} raycast={() => null}>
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

export default function SeedTray(props: SceneProps & { variety: SeedSlug }) {
  return (
    <SceneCanvas {...props} camera={{ position: [0, 3.6, 3.9], fov: FOV, near: 0.1, far: 60 }}>
      <TrayScene reduced={props.reduced} tier={props.tier} variety={props.variety} />
    </SceneCanvas>
  );
}
