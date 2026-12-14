'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type WarpVariant = 'HYPERSPACE' | 'STREAKS' | 'LETTERS' | 'KEYCAPS';

export const WARP_VARIANTS: WarpVariant[] = ['HYPERSPACE', 'STREAKS', 'LETTERS', 'KEYCAPS'];

export const WARP_VARIANT_CAPTIONS: Record<WarpVariant, string> = {
  HYPERSPACE: 'ENTER THE CRIMSON CORRIDOR',
  STREAKS: 'ENERGY IN MOTION',
  LETTERS: 'DIGITAL SIGNAL STREAM',
  KEYCAPS: 'ENGINEERED IN MOTION',
};

interface WarpFieldProps {
  variant?: WarpVariant;
  speed?: number;
  streakOpacity?: number;
  tileOpacity?: number;
  fov?: number;
  hideSwitcher?: boolean;
  activeVariant?: WarpVariant;
  onVariantChange?: (v: WarpVariant) => void;
}

// ─── Colour palette ───────────────────────────────────────────────────────────
const C = {
  primary: 0xdc143c,
  deep: 0x8b0000,
  dark: 0x5a0010,
  bright: 0xff304f,
  white: 0xffffff,
  bg: 0x000000,
};

// ─── Scene constants ──────────────────────────────────────────────────────────
const RESET_Z = -1800;
const RECYCLE_Z = 200;
const BASE_SPEED = 15;

const VARIANT_MULTIPLIER: Record<WarpVariant, number> = {
  HYPERSPACE: 2.4,
  STREAKS: 1.0,
  LETTERS: 0.5,
  KEYCAPS: 0.7,
};

const VARIANT_CAPTIONS: Record<WarpVariant, string> = WARP_VARIANT_CAPTIONS;

const VARIANTS: WarpVariant[] = WARP_VARIANTS;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function isMobile() {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

// Make a small canvas texture
function makeCanvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 128, h = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  return new THREE.CanvasTexture(canvas);
}

// ─── HYPERSPACE scene ─────────────────────────────────────────────────────────
function buildHyperspace(scene: THREE.Scene, mobile: boolean) {
  const objects: THREE.Object3D[] = [];
  const count = mobile ? 600 : 1200;

  // Line streaks
  const positions = new Float32Array(count * 6);
  const colors = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const r = rand(6, 766);
    const theta = Math.random() * Math.PI * 2;
    const z = rand(RESET_Z, RECYCLE_Z);
    const len = rand(170, 590);
    const x = Math.cos(theta) * r;
    const y = Math.sin(theta) * r;
    const idx = i * 6;
    positions[idx]     = x; positions[idx + 1] = y; positions[idx + 2] = z;
    positions[idx + 3] = x; positions[idx + 4] = y; positions[idx + 5] = z + len;

    const t = Math.random();
    const col = t > 0.85
      ? new THREE.Color(C.white)
      : t > 0.5
        ? new THREE.Color(C.bright)
        : new THREE.Color(C.primary);
    colors[idx]     = col.r; colors[idx + 1] = col.g; colors[idx + 2] = col.b;
    colors[idx + 3] = col.r; colors[idx + 4] = col.g; colors[idx + 5] = col.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.85 });
  const lines = new THREE.LineSegments(geo, mat);
  scene.add(lines);
  objects.push(lines);

  // Tunnel cylinder
  const tunnelGeo = new THREE.CylinderGeometry(900, 240, 3000, 32, 1, true);
  const tunnelTex = makeCanvasTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(90,0,16,0)');
    grad.addColorStop(0.4, 'rgba(139,0,0,0.3)');
    grad.addColorStop(0.6, 'rgba(220,20,60,0.4)');
    grad.addColorStop(1, 'rgba(90,0,16,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // streaks
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * w;
      ctx.strokeStyle = `rgba(255,48,79,${0.1 + Math.random() * 0.3})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
  }, 256, 256);
  tunnelTex.wrapS = THREE.RepeatWrapping;
  tunnelTex.wrapT = THREE.RepeatWrapping;
  tunnelTex.repeat.set(4, 1);
  const tunnelMat = new THREE.MeshBasicMaterial({ map: tunnelTex, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.4 });
  const tunnel = new THREE.Mesh(tunnelGeo, tunnelMat);
  tunnel.rotation.x = Math.PI / 2;
  tunnel.position.z = -900;
  scene.add(tunnel);
  objects.push(tunnel);

  // Pulsing glow sprite
  const glowTex = makeCanvasTexture((ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(220,20,60,0.9)');
    grad.addColorStop(0.4, 'rgba(139,0,0,0.5)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, 256, 256);
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.5 });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.set(600, 600, 1);
  glow.position.set(0, 0, -50);
  scene.add(glow);
  objects.push(glow);

  // Animate function: moves streaks, scrolls tunnel, pulses glow
  let frame = 0;
  function animate(speed: number) {
    frame++;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const idx = i * 6;
      arr[idx + 2] += speed;
      arr[idx + 5] += speed;
      if (arr[idx + 2] > RECYCLE_Z) {
        const r = rand(6, 766);
        const theta = Math.random() * Math.PI * 2;
        const len = rand(170, 590);
        const x = Math.cos(theta) * r;
        const y = Math.sin(theta) * r;
        arr[idx]     = x; arr[idx + 1] = y; arr[idx + 2] = RESET_Z;
        arr[idx + 3] = x; arr[idx + 4] = y; arr[idx + 5] = RESET_Z + len;
      }
    }
    pos.needsUpdate = true;

    // Scroll tunnel texture
    tunnelTex.offset.y -= 0.0005 * speed;
    tunnel.rotation.z += 0.0003 * speed;

    // Pulse glow
    glowMat.opacity = 0.3 + 0.2 * Math.sin(frame * 0.04);
  }

  function dispose() {
    geo.dispose(); mat.dispose(); tunnelGeo.dispose(); tunnelMat.dispose();
    tunnelTex.dispose(); glowTex.dispose(); glowMat.dispose();
  }

  return { animate, dispose, objects };
}

// ─── STREAKS scene ────────────────────────────────────────────────────────────
function buildStreaks(scene: THREE.Scene, mobile: boolean) {
  const railCount = mobile ? 200 : 400;
  const tileCount = mobile ? 20 : 40;

  // Rail streak lines
  const positions = new Float32Array(railCount * 6);
  const colors = new Float32Array(railCount * 6);
  for (let i = 0; i < railCount; i++) {
    const r = rand(10, 700);
    const theta = Math.random() * Math.PI * 2;
    const z = rand(RESET_Z, RECYCLE_Z);
    const len = rand(80, 400);
    const x = Math.cos(theta) * r;
    const y = Math.sin(theta) * r;
    const idx = i * 6;
    positions[idx]     = x; positions[idx + 1] = y; positions[idx + 2] = z;
    positions[idx + 3] = x; positions[idx + 4] = y; positions[idx + 5] = z + len;

    const isWhite = Math.random() < 0.08;
    const col = isWhite ? new THREE.Color(C.white) : new THREE.Color(C.primary);
    colors[idx]     = col.r; colors[idx + 1] = col.g; colors[idx + 2] = col.b;
    colors[idx + 3] = col.r; colors[idx + 4] = col.g; colors[idx + 5] = col.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9 });
  const lines = new THREE.LineSegments(geo, mat);
  scene.add(lines);

  // Tile sprites
  const tileTex = makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(220,20,60,0.95)');
    grad.addColorStop(0.5, 'rgba(139,0,0,0.6)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
  const tileMat = new THREE.SpriteMaterial({ map: tileTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.5 });

  const tiles: THREE.Sprite[] = [];
  for (let i = 0; i < tileCount; i++) {
    const s = new THREE.Sprite(tileMat.clone() as THREE.SpriteMaterial);
    s.position.set(rand(-600, 600), rand(-400, 400), rand(RESET_Z, RECYCLE_Z));
    const sz = rand(20, 80);
    s.scale.set(sz, sz, 1);
    scene.add(s);
    tiles.push(s);
  }

  function animate(speed: number) {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < railCount; i++) {
      const idx = i * 6;
      arr[idx + 2] += speed;
      arr[idx + 5] += speed;
      if (arr[idx + 2] > RECYCLE_Z) {
        const r = rand(10, 700);
        const theta = Math.random() * Math.PI * 2;
        const len = rand(80, 400);
        const x = Math.cos(theta) * r;
        const y = Math.sin(theta) * r;
        arr[idx]     = x; arr[idx + 1] = y; arr[idx + 2] = RESET_Z;
        arr[idx + 3] = x; arr[idx + 4] = y; arr[idx + 5] = RESET_Z + len;
      }
    }
    pos.needsUpdate = true;

    tiles.forEach(t => {
      t.position.z += speed;
      if (t.position.z > RECYCLE_Z) {
        t.position.set(rand(-600, 600), rand(-400, 400), RESET_Z);
      }
    });
  }

  function dispose() {
    geo.dispose(); mat.dispose(); tileTex.dispose();
    tiles.forEach(t => { (t.material as THREE.SpriteMaterial).dispose(); });
  }

  return { animate, dispose, objects: [lines, ...tiles] };
}

// ─── LETTERS scene ────────────────────────────────────────────────────────────
const GLYPH_SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*<>/\\|'.split('');

function buildLetters(scene: THREE.Scene, mobile: boolean) {
  const count = mobile ? 130 : 260;
  const ATLAS_COLS = 6;
  const ATLAS_ROWS = 6;
  const CELL = 64;

  // Build atlas
  const atlasTex = makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = 'transparent';
    ctx.clearRect(0, 0, w, h);
    ctx.font = `bold ${CELL * 0.7}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    GLYPH_SET.slice(0, ATLAS_COLS * ATLAS_ROWS).forEach((ch, i) => {
      const col = i % ATLAS_COLS;
      const row = Math.floor(i / ATLAS_COLS);
      const x = col * CELL + CELL / 2;
      const y = row * CELL + CELL / 2;
      const isWhite = i % 7 === 0;
      ctx.fillStyle = isWhite ? '#ffffff' : '#dc143c';
      ctx.fillText(ch, x, y);
    });
  }, CELL * ATLAS_COLS, CELL * ATLAS_ROWS);
  atlasTex.magFilter = THREE.NearestFilter;

  interface GlyphData {
    mesh: THREE.Mesh;
    drift: { x: number; y: number };
    spin: number;
    phase: number;
    phase2: number;
    glyphIdx: number;
  }
  const glyphs: GlyphData[] = [];

  for (let i = 0; i < count; i++) {
    const glyphIdx = Math.floor(Math.random() * (ATLAS_COLS * ATLAS_ROWS));
    const col = glyphIdx % ATLAS_COLS;
    const row = Math.floor(glyphIdx / ATLAS_COLS);

    const geo = new THREE.PlaneGeometry(28, 28);
    const mat = new THREE.MeshBasicMaterial({
      map: atlasTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: rand(0.4, 0.9),
      side: THREE.DoubleSide,
    });

    // Set UV to atlas cell
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const uvArr = uv.array as Float32Array;
    const u0 = col / ATLAS_COLS;
    const u1 = (col + 1) / ATLAS_COLS;
    const v0 = 1 - (row + 1) / ATLAS_ROWS;
    const v1 = 1 - row / ATLAS_ROWS;
    uvArr[0] = u0; uvArr[1] = v1;
    uvArr[2] = u1; uvArr[3] = v1;
    uvArr[4] = u0; uvArr[5] = v0;
    uvArr[6] = u1; uvArr[7] = v0;
    uv.needsUpdate = true;

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(rand(-700, 700), rand(-400, 400), rand(RESET_Z, RECYCLE_Z));
    mesh.rotation.z = Math.random() * Math.PI * 2;
    scene.add(mesh);

    glyphs.push({
      mesh,
      drift: { x: rand(-0.2, 0.2), y: rand(0.2, 1.1) },
      spin: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
      phase2: Math.random() * Math.PI * 2,
      glyphIdx,
    });
  }

  let frame = 0;
  function animate(speed: number) {
    frame++;
    const t = frame * 0.016;
    glyphs.forEach(g => {
      g.mesh.position.z += speed;
      g.mesh.position.x += g.drift.x + 0.3 * Math.sin(t + g.phase);
      g.mesh.position.y += g.drift.y * 0.01 + 0.2 * Math.sin(t * 0.7 + g.phase2);
      g.mesh.rotation.z += g.spin;
      if (g.mesh.position.z > RECYCLE_Z) {
        g.mesh.position.set(rand(-700, 700), rand(-400, 400), RESET_Z);
        g.mesh.rotation.z = Math.random() * Math.PI * 2;
      }
    });
  }

  function dispose() {
    glyphs.forEach(g => {
      g.mesh.geometry.dispose();
      (g.mesh.material as THREE.MeshBasicMaterial).dispose();
    });
    atlasTex.dispose();
  }

  return { animate, dispose, objects: glyphs.map(g => g.mesh) };
}

// ─── KEYCAPS scene ────────────────────────────────────────────────────────────
const KEY_LEGENDS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&'.split('');

function buildKeycaps(scene: THREE.Scene, mobile: boolean) {
  const capCount = mobile ? 48 : 95;
  const sparkCount = mobile ? 375 : 750;

  // Directional light
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
  dirLight.position.set(1, 2, 3);
  scene.add(dirLight);

  // Rim light (crimson)
  const rimLight = new THREE.DirectionalLight(C.primary, 0.8);
  rimLight.position.set(-2, -1, 1);
  scene.add(rimLight);

  // Ambient
  const ambient = new THREE.AmbientLight(C.dark, 0.4);
  scene.add(ambient);

  // Point light flashes (array of point lights)
  const flashLights: THREE.PointLight[] = [];
  for (let i = 0; i < 3; i++) {
    const pl = new THREE.PointLight(C.bright, 0, 500);
    pl.position.set(rand(-300, 300), rand(-200, 200), rand(-500, -100));
    scene.add(pl);
    flashLights.push(pl);
  }

  // Keycap meshes
  interface CapData {
    mesh: THREE.Mesh;
    rotSpeed: { x: number; y: number; z: number };
    tex: THREE.CanvasTexture;
  }
  const caps: CapData[] = [];

  for (let i = 0; i < capCount; i++) {
    const legend = KEY_LEGENDS[i % KEY_LEGENDS.length];
    const isWhite = Math.random() < 0.15;
    const baseColor = isWhite ? C.white : (Math.random() < 0.5 ? C.primary : C.deep);

    const tex = makeCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = isWhite ? '#ffffff' : '#dc143c';
      ctx.fillRect(0, 0, w, h);
      ctx.font = `bold ${w * 0.5}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isWhite ? '#8b0000' : '#ffffff';
      ctx.fillText(legend, w / 2, h / 2);
    }, 64, 64);

    const geo = new THREE.BoxGeometry(rand(20, 40), rand(20, 40) * 0.6, rand(8, 18));
    const mat = new THREE.MeshLambertMaterial({ map: tex, color: baseColor });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(rand(-700, 700), rand(-400, 400), rand(RESET_Z, RECYCLE_Z));
    mesh.rotation.set(
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2
    );
    scene.add(mesh);
    caps.push({ mesh, rotSpeed: { x: rand(-0.015, 0.015), y: rand(-0.015, 0.015), z: rand(-0.01, 0.01) }, tex });
  }

  // Spark particles
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkColors = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    sparkPositions[i * 3]     = rand(-600, 600);
    sparkPositions[i * 3 + 1] = rand(-400, 400);
    sparkPositions[i * 3 + 2] = rand(RESET_Z, RECYCLE_Z);
    const c = Math.random() < 0.1 ? new THREE.Color(C.white) : new THREE.Color(C.bright);
    sparkColors[i * 3]     = c.r;
    sparkColors[i * 3 + 1] = c.g;
    sparkColors[i * 3 + 2] = c.b;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));
  const sparkMat = new THREE.PointsMaterial({ vertexColors: true, size: 2.5, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.8, sizeAttenuation: true });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  scene.add(sparks);

  const sparkSpeedMult = 1.35;
  let frame = 0;

  function animate(speed: number) {
    frame++;

    caps.forEach(c => {
      c.mesh.position.z += speed;
      c.mesh.rotation.x += c.rotSpeed.x;
      c.mesh.rotation.y += c.rotSpeed.y;
      c.mesh.rotation.z += c.rotSpeed.z;
      if (c.mesh.position.z > RECYCLE_Z) {
        c.mesh.position.set(rand(-700, 700), rand(-400, 400), RESET_Z);
        c.mesh.rotation.set(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2
        );
      }
    });

    const sp = sparkGeo.attributes.position as THREE.BufferAttribute;
    const spArr = sp.array as Float32Array;
    const sparkSpeed = speed * sparkSpeedMult;
    for (let i = 0; i < sparkCount; i++) {
      spArr[i * 3 + 2] += sparkSpeed;
      if (spArr[i * 3 + 2] > RECYCLE_Z) {
        spArr[i * 3]     = rand(-600, 600);
        spArr[i * 3 + 1] = rand(-400, 400);
        spArr[i * 3 + 2] = RESET_Z;
      }
    }
    sp.needsUpdate = true;

    // Flash point lights
    flashLights.forEach((pl, i) => {
      const phase = frame * 0.03 + i * 2.1;
      pl.intensity = Math.max(0, Math.sin(phase) * 60);
    });
  }

  function dispose() {
    caps.forEach(c => { c.mesh.geometry.dispose(); (c.mesh.material as THREE.MeshLambertMaterial).dispose(); c.tex.dispose(); });
    sparkGeo.dispose(); sparkMat.dispose();
    flashLights.forEach(l => scene.remove(l));
    scene.remove(dirLight); scene.remove(rimLight); scene.remove(ambient);
  }

  return { animate, dispose, objects: [...caps.map(c => c.mesh), sparks, dirLight, rimLight, ambient, ...flashLights] };
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function WarpField({ variant: variantProp = 'HYPERSPACE', speed, fov = 75, hideSwitcher = false, activeVariant: controlledVariant, onVariantChange }: WarpFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [internalVariant, setInternalVariant] = useState<WarpVariant>(variantProp);
  // Use controlled variant if provided, otherwise internal state
  const activeVariant = controlledVariant ?? internalVariant;
  function setActiveVariant(v: WarpVariant) {
    if (onVariantChange) onVariantChange(v);
    else setInternalVariant(v);
  }
  const activeVariantRef = useRef<WarpVariant>(variantProp);
  // speedRef lets the RAF loop always read the latest speed prop without stale closure
  const speedRef = useRef<number | undefined>(speed);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const rafRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Keep speedRef current whenever the prop changes
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // Update the ref when state changes (avoid stale closure in RAF)
  useEffect(() => {
    activeVariantRef.current = activeVariant;
  }, [activeVariant]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Test WebGL availability
    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    } catch {
      // ignore
    }
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    // ─── Reactive reduced-motion ─────────────────────────────────────────
    const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    // reducedRef tracks live preference, used by the RAF loop
    const reducedRef = { current: reducedMql.matches };

    // ─── Renderer ────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
    renderer.setClearColor(C.bg, 1);
    rendererRef.current = renderer;

    // ─── Camera ──────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(fov, (canvas.clientWidth || window.innerWidth) / (canvas.clientHeight || window.innerHeight), 0.1, 3000);
    camera.position.set(0, 0, 0);

    // ─── Scene factory ───────────────────────────────────────────────────
    type SceneBundle = ReturnType<typeof buildHyperspace> | ReturnType<typeof buildStreaks> | ReturnType<typeof buildLetters> | ReturnType<typeof buildKeycaps>;
    let scene: THREE.Scene = new THREE.Scene();
    // bundle and currentVariant are assigned by the first buildScene() call below
    let bundle!: SceneBundle;
    let currentVariant!: WarpVariant;

    function buildScene(v: WarpVariant) {
      if (currentVariant !== undefined) {
        bundle.dispose();
        // Remove all objects from previous scene
        bundle.objects.forEach(o => scene.remove(o));
        // Extra: clear remaining objects
        while (scene.children.length > 0) scene.remove(scene.children[0]);
      }
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(C.bg, 0.001);
      scene.background = new THREE.Color(C.bg);
      currentVariant = v;

      const mobile = isMobile();
      if (v === 'HYPERSPACE') bundle = buildHyperspace(scene, mobile);
      else if (v === 'STREAKS')  bundle = buildStreaks(scene, mobile);
      else if (v === 'LETTERS')  bundle = buildLetters(scene, mobile);
      else                       bundle = buildKeycaps(scene, mobile);
    }

    buildScene(activeVariantRef.current);

    // ─── RAF loop ────────────────────────────────────────────────────────
    function loop() {
      // If reduced motion is now active, render one still frame and stop
      if (reducedRef.current) {
        renderer.render(scene, camera);
        return;
      }
      if (pausedRef.current) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      // Check if variant changed
      if (activeVariantRef.current !== currentVariant) {
        buildScene(activeVariantRef.current);
      }
      // Read speed from ref so prop changes after mount are picked up
      const mult = speedRef.current ?? VARIANT_MULTIPLIER[currentVariant];
      const frameSpeed = BASE_SPEED * mult;
      bundle.animate(frameSpeed);
      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(loop);
    }

    if (reducedRef.current) {
      // Single still frame; no RAF loop
      renderer.render(scene, camera);
    } else {
      rafRef.current = requestAnimationFrame(loop);
    }

    // ─── React to live reduced-motion preference changes ─────────────────
    function onReducedMotionChange(e: MediaQueryListEvent) {
      reducedRef.current = e.matches;
      if (e.matches) {
        // Cancel the loop and render one still frame
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        renderer.render(scene, camera);
      } else {
        // Rebuild scene if the variant changed while motion was disabled,
        // so the still frame shown before the first animated frame is current
        if (activeVariantRef.current !== currentVariant) {
          buildScene(activeVariantRef.current);
        }
        // Restart the loop if it's not already running
        if (rafRef.current === null) {
          rafRef.current = requestAnimationFrame(loop);
        }
      }
    }
    reducedMql.addEventListener('change', onReducedMotionChange);

    // ─── Resize ──────────────────────────────────────────────────────────
    const resizeObserver = new ResizeObserver(() => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(canvas);

    // ─── IntersectionObserver ────────────────────────────────────────────
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      pausedRef.current = !entry.isIntersecting;
    }, { threshold: 0.01 });
    intersectionObserver.observe(canvas);

    // ─── visibilitychange ────────────────────────────────────────────────
    function onVisibilityChange() {
      pausedRef.current = document.hidden;
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    // ─── Cleanup ─────────────────────────────────────────────────────────
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      reducedMql.removeEventListener('change', onReducedMotionChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      bundle.dispose();
      renderer.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fov]);

  // Handle external variant prop changes (uncontrolled mode)
  useEffect(() => {
    if (controlledVariant === undefined) setInternalVariant(variantProp);
  }, [variantProp, controlledVariant]);

  if (webglFailed) {
    // CSS fallback
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, #5a0010 0%, #1a0005 40%, #000000 100%)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <>
      {/* Canvas background */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {/* Variant switcher panel — hidden when hideSwitcher is true (desktop only via HeroSection) */}
      {!hideSwitcher && (
        <div
          style={{
            position: 'absolute',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 8,
            pointerEvents: 'auto',
          }}
          aria-label="WarpField variant selector"
        >
          {/* Caption */}
          <span
            style={{
              fontFamily: 'var(--font-mono, monospace)',
              fontSize: '0.5rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.55)',
              marginBottom: 4,
              whiteSpace: 'nowrap',
            }}
          >
            {VARIANT_CAPTIONS[activeVariant]}
          </span>

          {/* 2×2 grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 6,
            }}
          >
            {VARIANTS.map(v => {
              const isActive = v === activeVariant;
              return (
                <button
                  key={v}
                  aria-pressed={isActive}
                  onClick={() => setActiveVariant(v)}
                  className="warpfield-switcher-btn"
                  style={{
                    padding: '5px 8px',
                    fontSize: '0.52rem',
                    fontFamily: 'var(--font-mono, monospace)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    border: isActive ? '1px solid #dc143c' : '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 4,
                    background: isActive ? 'rgba(220,20,60,0.18)' : 'rgba(0,0,0,0.5)',
                    color: '#ffffff',
                    boxShadow: isActive ? '0 0 8px 2px rgba(220,20,60,0.4)' : 'none',
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap',
                    lineHeight: 1.3,
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveVariant(v);
                    }
                  }}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

// ─── Standalone switcher for use outside WarpField (e.g. mobile layout) ──────
interface WarpVariantSwitcherProps {
  activeVariant: WarpVariant;
  onVariantChange: (v: WarpVariant) => void;
}

export function WarpVariantSwitcher({ activeVariant, onVariantChange }: WarpVariantSwitcherProps) {
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}
      aria-label="WarpField variant selector"
    >
      <span
        style={{
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: '0.5rem',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.55)',
          marginBottom: 2,
          whiteSpace: 'nowrap',
        }}
      >
        {WARP_VARIANT_CAPTIONS[activeVariant]}
      </span>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {WARP_VARIANTS.map(v => {
          const isActive = v === activeVariant;
          return (
            <button
              key={v}
              aria-pressed={isActive}
              onClick={() => onVariantChange(v)}
              className="warpfield-switcher-btn"
              style={{
                padding: '5px 8px',
                fontSize: '0.52rem',
                fontFamily: 'var(--font-mono, monospace)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                border: isActive ? '1px solid #dc143c' : '1px solid rgba(255,255,255,0.2)',
                borderRadius: 4,
                background: isActive ? 'rgba(220,20,60,0.18)' : 'rgba(0,0,0,0.5)',
                color: '#ffffff',
                boxShadow: isActive ? '0 0 8px 2px rgba(220,20,60,0.4)' : 'none',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                lineHeight: 1.3,
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onVariantChange(v);
                }
              }}
            >
              {v}
            </button>
          );
        })}
      </div>
    </div>
  );
}
