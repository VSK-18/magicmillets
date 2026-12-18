"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { blobShadowFragment, blobShadowVertex, grainColorGlsl, grainFragmentShader, rotAxisGlsl } from "./grainGlsl";
import { outlineAt, PACK_PHOTO, PACK_ROWS } from "./packOutline";
import { createRandom } from "./random";
import type { SceneProps } from "./types";

// The 500g pouch, built from the outline of the real pack photos so their
// artwork wraps it exactly. Heights are in world units.
const TOP = PACK_ROWS[0][0];
const BOTTOM = PACK_ROWS[PACK_ROWS.length - 1][0];
const PACK_HEIGHT = 2.4;
const SCALE = PACK_HEIGHT / (BOTTOM - TOP);
const PACK_WIDTH = 2 * PACK_ROWS[0][2] * SCALE;
const PUFF = 0.3;
// Photo rows where the crimped seals end and begin.
const SEAL_TOP = 56;
const SEAL_BOTTOM = 533;

const FOV = 30;
const FLIP_SECONDS = 1.25;
const LOOK_AT = new THREE.Vector3(0, -0.05, 0);
const camTarget = new THREE.Vector3();

/** Sets sRGB and anisotropy before the texture is first uploaded. */
class PackTextureLoader extends THREE.TextureLoader {
  override load(...args: Parameters<THREE.TextureLoader["load"]>) {
    const [url, onLoad, onProgress, onError] = args;
    return super.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        onLoad?.(texture);
      },
      onProgress,
      onError,
    );
  }
}

function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
}

/** One face of the pillow pouch, puffed out along +z. */
function buildPouchFace(cols: number, rows: number) {
  const count = (cols + 1) * (rows + 1);
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const puff = new Float32Array(count);
  const photoRow = new Float32Array(count);
  const midY = (TOP + BOTTOM) / 2;

  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const py = TOP + (BOTTOM - TOP) * v;
    const [cx, hw] = outlineAt(py);
    // Flat in the seals, rising quickly into a full pillow.
    const along = Math.pow(smooth(0.045, 0.3, v) * smooth(0.045, 0.3, 1 - v), 0.6);
    for (let i = 0; i <= cols; i++) {
      const k = j * (cols + 1) + i;
      const s = (i / cols) * 2 - 1;
      const across = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.4)), 0.55);
      const p = across * along;
      positions[k * 3] = s * hw * SCALE;
      positions[k * 3 + 1] = (midY - py) * SCALE;
      positions[k * 3 + 2] = PUFF * p;
      uvs[k * 2] = (cx + s * hw) / PACK_PHOTO.width;
      uvs[k * 2 + 1] = 1 - py / PACK_PHOTO.height;
      puff[k] = p;
      photoRow[k] = py;
    }
  }

  const index: number[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i;
      const b = a + 1;
      const c = a + cols + 1;
      const d = c + 1;
      index.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute("aPuff", new THREE.BufferAttribute(puff, 1));
  geometry.setAttribute("aRow", new THREE.BufferAttribute(photoRow, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const packVertexShader = /* glsl */ `
attribute float aPuff;
attribute float aRow;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vTangent;
varying vec3 vBitangent;
varying vec3 vWorldPos;
varying float vPuff;
varying float vRow;

void main() {
  vUv = uv;
  vPuff = aPuff;
  vRow = aRow;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  mat3 m = mat3(modelMatrix);
  vNormal = normalize(m * normal);
  vTangent = normalize(m * vec3(1.0, 0.0, 0.0));
  vBitangent = normalize(m * vec3(0.0, 1.0, 0.0));
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

// Glossy laminated film: the printed art, lit softly, with crimped seals,
// a few wrinkles, a sharp highlight and a sheen that sweeps across on a flip.
const packFragmentShader = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uLightDir;
uniform float uSweep;
uniform float uSealTop;
uniform float uSealBottom;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vTangent;
varying vec3 vBitangent;
varying vec3 vWorldPos;
varying float vPuff;
varying float vRow;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec3 art = texture2D(uMap, vUv).rgb;
  vec3 N = normalize(vNormal);

  // Serrated crimp in the seals: fine vertical ridges.
  float seal = 1.0 - smoothstep(uSealTop - 3.0, uSealTop + 3.0, vRow);
  seal += smoothstep(uSealBottom - 3.0, uSealBottom + 3.0, vRow);
  float px = vUv.x * 460.0;
  N = normalize(N + vTangent * sin(px * 1.3) * 0.32 * seal);

  // Soft wrinkles where the film folds at the sides and into the seals.
  float wr = noise(vUv * vec2(6.0, 16.0)) - 0.5;
  float wr2 = noise(vUv * vec2(14.0, 30.0) + 7.0) - 0.5;
  float creased = 1.0 - smoothstep(0.15, 0.7, vPuff);
  N = normalize(N + (vTangent * wr * 0.22 + vBitangent * wr2 * 0.12) * creased * (1.0 - seal));

  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uLightDir);
  float diff = mix(0.76, 1.06, clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0));
  float fold = mix(0.84, 1.0, smoothstep(0.0, 0.3, vPuff) * (1.0 - seal * 0.4));
  vec3 col = art * diff * fold;

  vec3 H = normalize(L + V);
  float nh = max(dot(N, H), 0.0);
  float spec = pow(nh, 120.0) * 0.55 + pow(nh, 18.0) * 0.05;
  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  float band = exp(-pow((vWorldPos.x * 0.85 + vWorldPos.y * 0.5 - uSweep) * 2.4, 2.0));
  col += vec3(1.0, 0.985, 0.95) * (spec + band * 0.2 + fres * 0.18);

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

// Grains of bhagar: a tilted ring orbiting the pack, plus a few drifting
// loose through the frame. A flip throws them outward for a moment.
const grainVertexShader = /* glsl */ `
attribute vec4 aSeed;
attribute vec4 aOrbit;

uniform float uTime;
uniform float uOrbit;
uniform float uBurst;
uniform vec2 uGrain;
uniform mat3 uRingTilt;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vBase;
varying float vAo;

${rotAxisGlsl}
${grainColorGlsl}

void main() {
  vec3 axis = normalize(aSeed.yzw * 2.0 - 1.0 + vec3(0.001));
  float spin = aSeed.x * 6.2831 + uTime * (0.5 + aSeed.y * 1.4) + uBurst * 5.0 * (aSeed.z - 0.5);
  float size = 0.75 + aSeed.w * 0.5;
  vec3 pos;

  if (aOrbit.w < 0.5) {
    float r = aOrbit.y;
    float a = aOrbit.x + uOrbit * 0.5 / pow(r, 1.5);
    float burst = uBurst * (0.3 + aSeed.y * 0.7);
    float rr = r * (1.0 + burst * 0.6);
    float h = aOrbit.z * (1.0 + burst * 3.0) + sin(uTime * 0.8 + aSeed.x * 6.2831) * 0.025;
    pos = uRingTilt * vec3(cos(a) * rr, h, sin(a) * rr);
  } else {
    float ph = fract(aSeed.x + uTime * (0.02 + aSeed.y * 0.025));
    pos = vec3(aOrbit.x, mix(-2.1, 2.3, ph), aOrbit.z);
    pos.x += sin(uTime * 0.45 + aSeed.z * 6.2831) * 0.1;
    pos.xz *= 1.0 + uBurst * 0.35 * aSeed.y;
    size *= smoothstep(0.0, 0.12, ph) * (1.0 - smoothstep(0.85, 1.0, ph));
  }

  mat3 R = rotAxis(axis, spin);
  vec3 axes = vec3(uGrain.x, uGrain.y, uGrain.y) * size;
  vec3 local = R * (position * axes);
  vec3 n = normalize(R * (position / axes));

  vec4 world = modelMatrix * vec4(pos + local, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * n);
  vBase = grainColor(uColA, uColB, uColC, aSeed);
  vAo = 1.0;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

function buildGrains(tier: SceneProps["tier"]) {
  const ringCount = tier === "high" ? 1900 : 900;
  const driftCount = tier === "high" ? 180 : 80;
  const total = ringCount + driftCount;
  const rand = createRandom(1959);
  const orbit = new Float32Array(total * 4);
  const seed = new Float32Array(total * 4);

  for (let i = 0; i < ringCount; i++) {
    const r = 1.14 + Math.pow(rand(), 1.2) * 0.8;
    // Roughly normal spread, thicker towards the outside of the ring.
    const g = (rand() + rand() + rand() - 1.5) * 0.05 * (1 + (r - 1.14) * 1.6);
    orbit.set([rand() * Math.PI * 2, r, g, 0], i * 4);
  }
  for (let i = ringCount; i < total; i++) {
    let x = 0;
    let z = 0;
    // Keep loose grains out of the pack itself.
    do {
      x = (rand() * 2 - 1) * 2.1;
      z = rand() * 2.6 - 1.6;
    } while (Math.abs(x) < 1.15 && z > -0.7);
    orbit.set([x, 0, z, 1], i * 4);
  }
  for (let s = 0; s < total * 4; s++) seed[s] = rand();

  const shape = new THREE.IcosahedronGeometry(1, tier === "high" ? 1 : 0);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", shape.getAttribute("position"));
  geometry.setAttribute("aOrbit", new THREE.InstancedBufferAttribute(orbit, 4));
  geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
  geometry.instanceCount = total;
  return geometry;
}

function easeInOutBack(p: number) {
  const c = 1.1 * 1.525;
  return p < 0.5
    ? (Math.pow(2 * p, 2) * ((c + 1) * 2 * p - c)) / 2
    : (Math.pow(2 * p - 2, 2) * ((c + 1) * (p * 2 - 2) + c) + 2) / 2;
}

type PackSceneProps = Pick<SceneProps, "reduced" | "tier"> & { images: string[]; brand: number };

function PackScene({ reduced, tier, images, brand }: PackSceneProps) {
  const textures = useLoader(PackTextureLoader, images);
  const invalidate = useThree((state) => state.invalidate);
  const [initialBrand] = useState(brand);
  const n = textures.length;

  const pack = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const front = useRef<THREE.ShaderMaterial>(null);
  const back = useRef<THREE.ShaderMaterial>(null);
  const grains = useRef<THREE.ShaderMaterial>(null);
  const shadow = useRef<THREE.ShaderMaterial>(null);

  // Which brand each face carries, which face is toward the camera, and the flip in progress.
  const faces = useRef<[number, number]>([initialBrand, (initialBrand + 1) % n]);
  const shown = useRef<0 | 1>(0);
  const turns = useRef(0);
  const flip = useRef(-1);
  const target = useRef(initialBrand);
  const burst = useRef(0);
  const sweep = useRef(0);
  const time = useRef(2.2);
  const orbitPhase = useRef(0);
  const pointer = useRef(new THREE.Vector2());
  const framed = useRef(false);

  useEffect(() => {
    target.current = brand;
    invalidate();
  }, [brand, invalidate]);

  const faceGeometry = useMemo(() => (tier === "high" ? buildPouchFace(56, 96) : buildPouchFace(36, 64)), [tier]);
  const grainGeometry = useMemo(() => buildGrains(tier), [tier]);

  const packUniforms = useMemo(() => {
    const shared = {
      uLightDir: { value: new THREE.Vector3(-2.2, 3, 4).normalize() },
      uSealTop: { value: SEAL_TOP },
      uSealBottom: { value: SEAL_BOTTOM },
    };
    return [
      { ...shared, uMap: { value: textures[initialBrand] }, uSweep: { value: -3 } },
      { ...shared, uMap: { value: textures[(initialBrand + 1) % n] }, uSweep: { value: -3 } },
    ] as const;
  }, [textures, initialBrand, n]);

  const grainUniforms = useMemo(
    () => ({
      uTime: { value: 2.2 },
      uOrbit: { value: 0 },
      uBurst: { value: 0 },
      uGrain: { value: new THREE.Vector2(0.03, 0.022) },
      uRingTilt: {
        value: new THREE.Matrix3().setFromMatrix4(
          new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.32, 0, -0.2)),
        ),
      },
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
    () => ({ uColor: { value: new THREE.Color("#6b3a1c") }, uOpacity: { value: 0.28 } }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const frontMat = front.current;
    const backMat = back.current;
    if (!frontMat || !backMat || !grains.current || !pack.current) return;
    const mats = [frontMat, backMat] as const;

    // Start a flip when another brand is asked for: the hidden face takes its art first.
    if (flip.current < 0 && target.current !== faces.current[shown.current]) {
      flip.current = 0;
      sweep.current = 0;
    }
    if (flip.current >= 0) {
      const hidden = shown.current === 0 ? 1 : 0;
      if (flip.current < 0.45 && faces.current[hidden] !== target.current) {
        faces.current[hidden] = target.current;
        mats[hidden].uniforms.uMap.value = textures[target.current];
      }
      flip.current = reduced ? 1 : flip.current + dt / FLIP_SECONDS;
      if (flip.current >= 1) {
        flip.current = -1;
        turns.current += 1;
        shown.current = hidden;
      }
    }

    const p = flip.current < 0 ? 0 : flip.current;
    const lift = Math.sin(p * Math.PI);
    if (!reduced) {
      time.current += dt;
      burst.current = Math.max(burst.current * Math.exp(-2.4 * dt), Math.pow(lift, 1.5));
      orbitPhase.current += dt * (1 + burst.current * 4);
      sweep.current = Math.min(sweep.current + dt / 1.5, 1.2);
      pointer.current.lerp(state.pointer, 1 - Math.exp(-4 * dt));
    }
    const t = time.current;

    // The pack: a half turn per brand, a hop while it turns, a slow idle sway.
    const sway = reduced ? -0.22 : Math.sin(t * 0.55) * 0.2;
    pack.current.rotation.set(
      -0.05 + (reduced ? 0 : Math.sin(t * 0.37) * 0.04) - pointer.current.y * 0.16,
      (turns.current + (p > 0 ? easeInOutBack(p) : 0)) * Math.PI + sway + pointer.current.x * 0.32,
      0.07 + (reduced ? 0 : Math.sin(t * 0.45) * 0.03),
    );
    pack.current.position.y = (reduced ? 0 : Math.sin(t * 0.9) * 0.05) + lift * 0.32;

    const sweepPos = reduced ? 9 : THREE.MathUtils.lerp(-2.8, 2.8, sweep.current);
    for (const m of mats) m.uniforms.uSweep.value = sweepPos;

    const g = grains.current.uniforms;
    g.uTime.value = t;
    g.uOrbit.value = orbitPhase.current;
    g.uBurst.value = burst.current;
    if (ring.current) {
      ring.current.rotation.x = -pointer.current.y * 0.08;
      ring.current.rotation.y = pointer.current.x * 0.12;
    }
    if (shadow.current) {
      shadow.current.uniforms.uOpacity.value = 0.28 * (1 - lift * 0.45);
    }

    // Keep the pack the hero of the frame at any aspect ratio.
    const { camera, size } = state;
    const aspect = size.width / Math.max(size.height, 1);
    const span = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(PACK_HEIGHT / (0.56 * span), PACK_WIDTH / (0.5 * span * aspect));
    camTarget.set(pointer.current.x * 0.25, 0.55 + pointer.current.y * 0.15, dist);
    const k = reduced || !framed.current ? 1 : 1 - Math.exp(-3 * dt);
    framed.current = true;
    camera.position.lerp(camTarget, k);
    camera.lookAt(LOOK_AT);
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -PACK_HEIGHT / 2 - 0.42, 0]} renderOrder={-1}>
        <planeGeometry args={[3.2, 1.6]} />
        <shaderMaterial
          ref={shadow}
          vertexShader={blobShadowVertex}
          fragmentShader={blobShadowFragment}
          uniforms={shadowUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <group ref={pack}>
        <mesh geometry={faceGeometry}>
          <shaderMaterial
            ref={front}
            vertexShader={packVertexShader}
            fragmentShader={packFragmentShader}
            uniforms={packUniforms[0]}
          />
        </mesh>
        <mesh geometry={faceGeometry} rotation-y={Math.PI}>
          <shaderMaterial
            ref={back}
            vertexShader={packVertexShader}
            fragmentShader={packFragmentShader}
            uniforms={packUniforms[1]}
          />
        </mesh>
      </group>

      <group ref={ring}>
        <mesh geometry={grainGeometry} frustumCulled={false}>
          <shaderMaterial
            ref={grains}
            vertexShader={grainVertexShader}
            fragmentShader={grainFragmentShader}
            uniforms={grainUniforms}
          />
        </mesh>
      </group>
    </>
  );
}

export default function BrandPacks(props: SceneProps & { images: string[]; brand: number }) {
  return (
    <SceneCanvas {...props} camera={{ position: [0, 0.55, 9], fov: FOV, near: 0.1, far: 60 }}>
      <PackScene reduced={props.reduced} tier={props.tier} images={props.images} brand={props.brand} />
    </SceneCanvas>
  );
}
