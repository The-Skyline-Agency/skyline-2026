"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { FIELD, FLOW_GLSL, buildFlow, buildLandscape, buildStars, groundHeight, random, sampleFigure, type Cloud } from "./footer-scene-world";

/** Baked figures (npm run model:handshake): reach pose plus a `clasp` morph target. */
const MODEL_URL = "/models/handshake.glb";
const withMeshopt = (loader: GLTFLoader) => void loader.setMeshoptDecoder(MeshoptDecoder);

/** Dot counts at full size; tuned in the lab for 60 fps on a 2020 MacBook Air. */
const COUNTS = { landscape: 180_000, flow: 12_000, stars: 1_500, nova: 38_000, spark: 500 };
/** Figures in world units: about as tall as a person. Nova's model is 0.76 tall. */
const NOVA = { height: 1.8, modelHeight: 0.76, x: 0.4, bright: 1 };
const CAMERA = { position: new THREE.Vector3(2.2, 2.6, 12.5), target: new THREE.Vector3(0.3, 0.6, 0), fov: 28 };
/** How far the camera leans toward the pointer, in world units at its distance (about 1.5 degrees) */
const PARALLAX = { x: 0.22, y: 0.1 };
/** Size of a dot in world units, before the pixel floor */
const DOT = { landscape: 0.02, flow: 0.024, figure: 0.016, spark: 0.03 };

/** Driven by the wrapper (FooterScene): beats of the storyboard, 0 to 1 each. */
export type FooterSceneState = {
  settle: number;
  form: number;
  clasp: number;
  spark: number;
  /** Pointer over the band in -1..1 (y up), and whether it is there */
  pointer: { x: number; y: number; active: boolean };
};

/** Shared by every dot shader: size by depth with a pixel floor, and the pointer push in screen space. */
const DOT_GLSL = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uProjScale;
  uniform vec2 uPointer;
  uniform float uPush;
  uniform float uAspect;
  varying float vAlpha;
  varying vec3 vColor;

  // World size to pixels; below 1.2px the dot keeps 1.2px and dims instead, so far dust fades rather than flickers.
  float dotSize(float worldSize, float depth, inout float alpha) {
    float px = worldSize * uProjScale / depth;
    float floorPx = 1.2 * uPixelRatio;
    if (px < floorPx) { alpha *= px / floorPx; px = floorPx; }
    return min(px, 6.0 * uPixelRatio);
  }

  vec4 pushed(vec4 clip) {
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uPointer;
    d.x *= uAspect;
    float r = length(d);
    float f = uPush * exp(-r * r / 0.035);
    if (r > 0.0001) ndc += vec2(d.x / uAspect, d.y) / r * f * 0.07;
    clip.xy = ndc * clip.w;
    return clip;
  }
`;

const FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor * vAlpha * a * a, 1.0);
  }
`;

const DUST_VERTEX = /* glsl */ `
  ${DOT_GLSL}
  attribute float aSeed;
  attribute float aBright;
  uniform float uTime;
  uniform float uSettle;
  uniform float uStars;
  uniform float uSize;
  uniform vec3 uColor;
  void main() {
    vec3 p = position;
    float alpha = aBright;
    if (uStars > 0.5) {
      alpha *= 0.55 + 0.45 * sin(uTime * (0.8 + aSeed * 2.2) + aSeed * 40.0);
    } else {
      // Settling: each dot rises from below and lands, the far ones a little later.
      float s = clamp(uSettle * 1.5 - aSeed * 0.5, 0.0, 1.0);
      s = 1.0 - pow(1.0 - s, 3.0);
      p.y -= (1.0 - s) * (0.8 + aSeed * 2.4);
      p.x += (1.0 - s) * (aSeed - 0.5) * 1.6;
      alpha *= s;
      p.y += sin(uTime * 0.5 + aSeed * 50.0) * 0.012;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = -mv.z;
    if (uStars < 0.5) alpha *= smoothstep(40.0, 14.0, depth) * smoothstep(4.0, 8.0, depth);
    gl_PointSize = uStars > 0.5 ? (1.0 + aBright) * uPixelRatio : dotSize(uSize, depth, alpha);
    gl_Position = pushed(projectionMatrix * mv);
    vAlpha = alpha;
    vColor = uColor;
  }
`;

const FLOW_VERTEX = /* glsl */ `
  ${DOT_GLSL}
  ${FLOW_GLSL}
  attribute float aAlong;
  attribute float aRidge;
  attribute float aOffset;
  attribute float aSeed;
  uniform float uTime;
  uniform float uSettle;
  uniform float uSize;
  uniform vec3 uColor;
  void main() {
    float range = ${(FIELD.xMax - FIELD.xMin).toFixed(2)};
    float t = mod(aAlong * range + uTime * (0.45 + aSeed * 0.6), range);
    float x = ${FIELD.xMin.toFixed(2)} + t;
    int i = int(aRidge);
    float z = crestZ(i, x) + aOffset;
    vec3 p = vec3(x, groundHeight(x, z) + 0.02 + aSeed * 0.05, z);
    float alpha = 0.85 * uSettle * smoothstep(0.0, 0.08, t / range) * smoothstep(1.0, 0.92, t / range);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = -mv.z;
    alpha *= smoothstep(40.0, 14.0, depth) * smoothstep(4.0, 8.0, depth);
    gl_PointSize = dotSize(uSize, depth, alpha);
    gl_Position = pushed(projectionMatrix * mv);
    vAlpha = alpha;
    vColor = uColor;
  }
`;

const FIGURE_VERTEX = /* glsl */ `
  ${DOT_GLSL}
  attribute vec3 aClasp;
  attribute vec3 aNormal;
  attribute vec3 aStart;
  attribute float aDelay;
  attribute float aSeed;
  uniform float uTime;
  uniform float uSettle;
  uniform float uForm;
  uniform float uClasp;
  uniform float uBright;
  uniform float uFeet;
  uniform float uSize;
  uniform vec3 uColor;
  void main() {
    vec3 body = mix(position, aClasp, uClasp);
    // Breathing: a slow rise and fall above the hips, and a light shimmer.
    body.y += sin(uTime * 1.3) * 0.01 * smoothstep(0.6, 1.4, body.y - uFeet);
    body += vec3(sin(uTime * 2.1 + aSeed * 61.0), sin(uTime * 1.7 + aSeed * 37.0), sin(uTime * 2.6 + aSeed * 13.0)) * 0.0035;

    // Forming: feet first, each dot flies up from the ground in an arc.
    float f = clamp((uForm - aDelay * 0.55) / 0.45, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - f, 3.0);
    vec3 p = mix(aStart, body, e);
    p.y += sin(e * 3.14159) * 0.3 * (0.4 + aSeed);

    // Edges brighter than faces, so the shape reads in depth; a little light from above.
    vec3 n = normalize(mat3(viewMatrix) * aNormal);
    float rim = 1.0 - abs(n.z);
    float light = 0.32 + 0.85 * rim * rim + 0.25 * max(aNormal.y, 0.0);
    float alpha = uBright * mix(0.28 * uSettle, light, e);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = dotSize(uSize, -mv.z, alpha);
    gl_Position = pushed(projectionMatrix * mv);
    vAlpha = alpha;
    vColor = uColor;
  }
`;

const SPARK_VERTEX = /* glsl */ `
  ${DOT_GLSL}
  attribute vec3 aDir;
  attribute float aSeed;
  uniform vec3 uHand;
  uniform float uSpark;
  uniform float uSize;
  uniform vec3 uColor;
  void main() {
    float e = 1.0 - pow(1.0 - uSpark, 3.0);
    vec3 p = uHand + aDir * e * (0.15 + aSeed * 0.45);
    p.y -= uSpark * uSpark * 0.12;
    float alpha = uSpark > 0.0 && uSpark < 1.0 ? pow(1.0 - uSpark, 1.5) * (0.6 + aSeed * 0.6) : 0.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = dotSize(uSize, -mv.z, alpha);
    gl_Position = pushed(projectionMatrix * mv);
    vAlpha = alpha;
    vColor = uColor;
  }
`;

const cssColor = (name: string, fallback: string) =>
  new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);

function material(vertexShader: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: FRAGMENT,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
}

function points(geometry: THREE.BufferGeometry, mat: THREE.ShaderMaterial) {
  const object = new THREE.Points(geometry, mat);
  object.frustumCulled = false;
  return object;
}

function cloudGeometry(cloud: Cloud) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(cloud.position, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(cloud.seed, 1));
  geometry.setAttribute("aBright", new THREE.BufferAttribute(cloud.bright, 1));
  return geometry;
}

function World({ state }: { state: RefObject<FooterSceneState> }) {
  const gltf = useLoader(GLTFLoader, MODEL_URL, withMeshopt);
  const { camera, size, gl } = useThree();

  const world = useMemo(() => {
    const paper = cssColor("--color-paper", "#ffffff");
    const orange = cssColor("--color-orange", "#ff4f00");
    const shared = {
      uPixelRatio: { value: 1 },
      uProjScale: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPush: { value: 0 },
      uAspect: { value: 1 },
      uTime: { value: 0 },
      uSettle: { value: 0 },
      uForm: { value: 0 },
      uClasp: { value: 0 },
      uSpark: { value: 0 },
    };
    const group = new THREE.Group();

    const dust = material(DUST_VERTEX, { ...shared, uStars: { value: 0 }, uSize: { value: DOT.landscape }, uColor: { value: paper } });
    group.add(points(cloudGeometry(buildLandscape(COUNTS.landscape)), dust));
    const stars = material(DUST_VERTEX, { ...shared, uStars: { value: 1 }, uSize: { value: 0 }, uColor: { value: paper } });
    group.add(points(cloudGeometry(buildStars(COUNTS.stars)), stars));

    const flow = buildFlow(COUNTS.flow);
    const flowGeometry = new THREE.BufferGeometry();
    flowGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(flow.count * 3), 3));
    flowGeometry.setAttribute("aAlong", new THREE.BufferAttribute(flow.along, 1));
    flowGeometry.setAttribute("aRidge", new THREE.BufferAttribute(flow.ridge, 1));
    flowGeometry.setAttribute("aOffset", new THREE.BufferAttribute(flow.offset, 1));
    flowGeometry.setAttribute("aSeed", new THREE.BufferAttribute(flow.seed, 1));
    group.add(points(flowGeometry, material(FLOW_VERTEX, { ...shared, uSize: { value: DOT.flow }, uColor: { value: paper } })));

    // Nova, standing on the ridge, facing the camera, as tall as a person.
    let novaMesh: THREE.Mesh | undefined;
    gltf.scene.traverse((object) => {
      if (object instanceof THREE.Mesh && object.name.startsWith("Nova")) novaMesh = object;
    });
    let hand = new THREE.Vector3();
    if (novaMesh) {
      const feet = groundHeight(NOVA.x, 0);
      const place = new THREE.Matrix4().compose(
        new THREE.Vector3(NOVA.x, feet, 0),
        // The model faces +z: turn him toward the camera.
        new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          Math.atan2(CAMERA.position.x - NOVA.x, CAMERA.position.z),
        ),
        new THREE.Vector3().setScalar(NOVA.height / NOVA.modelHeight),
      );
      // The optimizer quantizes positions and puts the scale back on the node.
      gltf.scene.updateMatrixWorld(true);
      place.multiply(novaMesh.matrixWorld);
      const cloud = sampleFigure(novaMesh, COUNTS.nova, place, 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(cloud.reach, 3));
      geometry.setAttribute("aClasp", new THREE.BufferAttribute(cloud.clasp, 3));
      geometry.setAttribute("aNormal", new THREE.BufferAttribute(cloud.normal, 3));
      geometry.setAttribute("aStart", new THREE.BufferAttribute(cloud.start, 3));
      geometry.setAttribute("aDelay", new THREE.BufferAttribute(cloud.delay, 1));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(cloud.seed, 1));
      const mat = material(FIGURE_VERTEX, {
        ...shared,
        uBright: { value: NOVA.bright },
        uFeet: { value: feet },
        uSize: { value: DOT.figure },
        uColor: { value: paper },
      });
      group.add(points(geometry, mat));

      // The hand: the dots furthest out to his right (screen left) in the clasp pose.
      const order = Array.from({ length: cloud.count }, (_, i) => i).sort((a, b) => cloud.clasp[a * 3] - cloud.clasp[b * 3]);
      for (const i of order.slice(0, 60)) hand.add(new THREE.Vector3(cloud.clasp[i * 3], cloud.clasp[i * 3 + 1], cloud.clasp[i * 3 + 2]));
      hand = hand.divideScalar(60);
    }

    // Orange dust that bursts where the hands meet.
    const rand = random(41);
    const dirs = new Float32Array(COUNTS.spark * 3);
    const seeds = new Float32Array(COUNTS.spark);
    const dir = new THREE.Vector3();
    for (let i = 0; i < COUNTS.spark; i++) {
      dir.set(rand() - 0.5, rand() - 0.35, rand() - 0.5).normalize();
      dirs.set([dir.x, dir.y, dir.z], i * 3);
      seeds[i] = rand();
    }
    const sparkGeometry = new THREE.BufferGeometry();
    sparkGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNTS.spark * 3), 3));
    sparkGeometry.setAttribute("aDir", new THREE.BufferAttribute(dirs, 3));
    sparkGeometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const spark = material(SPARK_VERTEX, { ...shared, uHand: { value: hand }, uSize: { value: DOT.spark }, uColor: { value: orange } });
    group.add(points(sparkGeometry, spark));

    return { group, shared };
  }, [gltf]);

  // The frame loop writes uniforms every frame, so it reaches the world through a ref.
  const live = useRef<typeof world | null>(null);
  useEffect(() => {
    live.current = world;
  }, [world]);
  const lean = useRef({ x: 0, y: 0, push: 0, px: 0, py: 0 });

  useFrame((frame, delta) => {
    const s = state.current;
    if (!live.current) return;
    const { shared } = live.current;
    const pointer = lean.current;
    const dt = Math.min(delta, 1 / 20);
    const pr = gl.getPixelRatio();
    shared.uPixelRatio.value = pr;
    shared.uProjScale.value = (size.height * pr) / (2 * Math.tan(THREE.MathUtils.degToRad(CAMERA.fov / 2)));
    shared.uAspect.value = size.width / size.height;
    shared.uTime.value = frame.clock.elapsedTime;
    shared.uSettle.value = s.settle;
    shared.uForm.value = s.form;
    shared.uClasp.value = s.clasp;
    shared.uSpark.value = s.spark;

    // Smoothed pointer: the push fades in and out, the dent follows with a lag.
    const k = 1 - Math.exp(-dt * 6);
    pointer.push += ((s.pointer.active ? 1 : 0) - pointer.push) * k;
    pointer.px += (s.pointer.x - pointer.px) * k;
    pointer.py += (s.pointer.y - pointer.py) * k;
    shared.uPush.value = pointer.push;
    shared.uPointer.value.set(pointer.px, pointer.py);

    const l = 1 - Math.exp(-dt * 2.5);
    pointer.x += ((s.pointer.active ? s.pointer.x : 0) - pointer.x) * l;
    pointer.y += ((s.pointer.active ? s.pointer.y : 0) - pointer.y) * l;
    camera.position.set(CAMERA.position.x + pointer.x * PARALLAX.x, CAMERA.position.y + pointer.y * PARALLAX.y, CAMERA.position.z);
    camera.lookAt(CAMERA.target);
  });

  return <primitive object={world.group} />;
}

/** The canvas of the footer scene (`still`: one frame, for reduced motion). Opaque, on the footer's own ground color, at the device's full pixel ratio (capped at 2). */
export default function FooterSceneCanvas({ state, active, still }: { state: RefObject<FooterSceneState>; active: boolean; still: boolean }) {
  const ground = useMemo(() => cssColor("--color-void", "#050609"), []);
  return (
    <Canvas
      dpr={Math.min(window.devicePixelRatio || 1, 2)}
      frameloop={still ? "demand" : active ? "always" : "never"}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: CAMERA.fov, near: 0.1, far: 120, position: CAMERA.position.toArray() }}
      onCreated={({ gl }) => gl.setClearColor(ground)}
    >
      <Suspense fallback={null}>
        <World state={state} />
      </Suspense>
    </Canvas>
  );
}
