// The 3D scene behind the home page intro (PrinterIntro.astro): a stylised
// Bambu Lab X2D prints the real SO-100 arm parts, then they assemble on top of it.
//
// Units: 1 = 100 mm, y up, printer front faces +z. Everything is a pure function
// of two scroll values, so scrubbing backwards un-prints the arm:
//   print 0..1  hello → print → assemble
//   about 0..1  the arm wakes up beside the about text
// Only the toolhead's motion within a layer and the arm's idle sway use time.
import {
  AmbientLight, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color,
  CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Euler, Group, Material, MathUtils, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight,
  Quaternion, Scene, Shape, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp01, themeColor } from './frameSequence';

// ---------- Timeline (fractions of the print scroll) ----------
const T = {
  open: [0.05, 0.17], // lid fades to see inside
  print: [0.17, 0.6],
  lift: [0.62, 0.74], // parts rise off the plate
  close: [0.7, 0.78],
  assemble: [0.74, 0.96],
} as const;

export const LAYER_MM = 0.2;
const PRINT_MM = 86.3; // tallest part on the plate
export const LAYERS = Math.ceil(PRINT_MM / LAYER_MM);

const NOZZLE_Y = 3.52;
const DECK_Y = 4.78; // top of the printer, where the arm stands
const W = 3.92, D = 4.06;

const ease = (t: number) => t * t * (3 - 2 * t);
const span = (t: number, [a, b]: readonly [number, number] | readonly number[]) => clamp01((t - a) / (b - a));
export const printProgress = (t: number) => span(t, T.print);

// ---------- SO-100 kinematics (Simulation/SO100/so100.urdf, metres, z up) ----------
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const JOINTS = [
  { xyz: [0, -0.0452, 0.0165], rpy: [1.57079, 0, 0], axis: Y }, // shoulder pan
  { xyz: [0, 0.1025, 0.0306], rpy: [-1.8, 0, 0], axis: X }, // shoulder lift
  { xyz: [0, 0.11257, 0.028], rpy: [1.57079, 0, 0], axis: X }, // elbow
  { xyz: [0, 0.0052, 0.1349], rpy: [-1, 0, 0], axis: X }, // wrist flex
  { xyz: [0, -0.0601, 0], rpy: [0, 1.57079, 0], axis: Y }, // wrist roll
  { xyz: [-0.0202, -0.0244, 0], rpy: [0, 3.14158, 0], axis: Z }, // gripper
].map((j) => ({
  axis: j.axis,
  origin: new Matrix4()
    .makeRotationFromEuler(new Euler(j.rpy[0], j.rpy[1], j.rpy[2], 'ZYX'))
    .setPosition(j.xyz[0], j.xyz[1], j.xyz[2]),
}));
type Pose = number[];
const POSE_BUILD: Pose = [0, 1.75, -1.75, 0, 0, 0.1];
const POSE_AWAKE: Pose = [-0.45, 1.55, -1.25, -0.35, 0, 0.7];

// ---------- Where each part sits on the 256 × 256 mm plate ----------
// Same order as the first seven meshes in arm.bin. x/y in mm from the plate
// centre (y = back); `flat` lays the part on its side so it prints without a tower.
const PLATE = [
  { x: -5.5, y: 75, flat: false }, // Base
  { x: -95, y: 75, flat: true }, // Rotation_Pitch
  { x: -86, y: -52, flat: false }, // Upper_Arm
  { x: -12.5, y: -52, flat: true }, // Lower_Arm
  { x: 89.5, y: 75, flat: false }, // Wrist_Pitch_Roll
  { x: 58.5, y: -52, flat: false }, // Fixed_Jaw
  { x: 110, y: -52, flat: false }, // Moving_Jaw
];

// ---------- Camera ----------
// az/el in degrees around the target; sx/sy slide the picture across the screen
// (fractions of its size, + = right/down) to leave room for text.
interface Shot { t: number; y: number; dist: number; az: number; el: number; sx: number; sy: number }
const SHOTS_WIDE: Shot[] = [
  { t: 0, y: 2.5, dist: 13.4, az: 27, el: 9, sx: 0.21, sy: 0.03 },
  { t: 0.17, y: 2.95, dist: 8.2, az: 16, el: 33, sx: 0.08, sy: 0 },
  { t: 0.42, y: 2.95, dist: 7.4, az: -12, el: 36, sx: 0.08, sy: 0 },
  { t: 0.6, y: 3.1, dist: 7.8, az: -24, el: 32, sx: 0.08, sy: 0 },
  { t: 0.76, y: 5.9, dist: 13, az: -14, el: 12, sx: 0.12, sy: 0 },
  { t: 1, y: 6.0, dist: 11.4, az: -34, el: 9, sx: 0.17, sy: 0 },
  { t: 2, y: 6.05, dist: 11.8, az: -48, el: 7, sx: 0.23, sy: 0.02 },
];
const TALL_ASPECT = 1.15; // same cutoff as the media query in PrinterIntro.astro
const SHOTS_TALL: Shot[] = [
  { t: 0, y: 2.45, dist: 23.5, az: 27, el: 9, sx: 0.01, sy: 0.12 },
  { t: 0.17, y: 2.9, dist: 14, az: 14, el: 38, sx: 0, sy: 0.02 },
  { t: 0.42, y: 2.9, dist: 13, az: -10, el: 40, sx: 0, sy: 0.02 },
  { t: 0.6, y: 3.0, dist: 13.4, az: -20, el: 36, sx: 0, sy: 0.02 },
  { t: 0.76, y: 5.9, dist: 19, az: -12, el: 12, sx: 0, sy: 0 },
  { t: 1, y: 6.1, dist: 18.5, az: -38, el: 9, sx: -0.13, sy: -0.13 },
  { t: 2, y: 6.2, dist: 16.5, az: -46, el: 7, sx: -0.08, sy: -0.2 },
];
function shotAt(shots: Shot[], t: number): Shot {
  let i = 0;
  while (i < shots.length - 2 && t > shots[i + 1].t) i++;
  const [a, b] = [shots[i], shots[i + 1]];
  const k = ease(clamp01((t - a.t) / (b.t - a.t)));
  const mix = (n: keyof Shot) => MathUtils.lerp(a[n], b[n], k);
  return { t, y: mix('y'), dist: mix('dist'), az: mix('az'), el: mix('el'), sx: mix('sx'), sy: mix('sy') };
}

// ---------- Meshes ----------
interface ArmMesh { name: string; geometry: BufferGeometry; scale: number; min: number[]; max: number[] }
async function loadArm(url: string): Promise<ArmMesh[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer();
  const n = new DataView(buf).getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  return meta.map((m: any) => {
    const at = (i: number) => 4 + n + m.offsets[i];
    const g = new BufferGeometry();
    // Stored as 4 values per vertex for alignment; the fourth is padding.
    const pos = new Float32Array(m.verts * 3);
    const nor = new Float32Array(m.verts * 3);
    const p = new Int16Array(buf, at(0), m.verts * 4);
    const q = new Int8Array(buf, at(1), m.verts * 4);
    for (let v = 0; v < m.verts; v++)
      for (let k = 0; k < 3; k++) {
        pos[v * 3 + k] = (p[v * 4 + k] / 32767) * m.scale;
        nor[v * 3 + k] = q[v * 4 + k] / 127;
      }
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setIndex(new BufferAttribute(m.wide ? new Uint32Array(buf, at(2), m.indices) : new Uint16Array(buf, at(2), m.indices), 1));
    return { name: m.name, geometry: g, scale: m.scale, min: m.min, max: m.max };
  });
}

/**
 * Printed plastic: fine layer lines along the direction it was printed, cut off
 * above `cut` (world height) with a hot band just under it. Back faces, seen
 * through the open top, are painted flat so a half-printed part looks solid.
 */
function plasticMaterial(up: Vector3, cut: { value: number }, hot: { value: Color }) {
  const m = new MeshStandardMaterial({ roughness: 0.5, metalness: 0, side: DoubleSide, envMapIntensity: 0.75 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uUp: { value: up }, uCut: cut, uHot: hot });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uUp;\nvarying float vLayer;\nvarying float vWorldY;\nvarying vec3 vUpView;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvLayer = dot(position, uUp) * 1000.0;\nvWorldY = (modelMatrix * vec4(position, 1.0)).y;\nvUpView = normalize(normalMatrix * uUp);',
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uCut;\nuniform vec3 uHot;\nvarying float vLayer;\nvarying float vWorldY;\nvarying vec3 vUpView;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vWorldY > uCut) discard;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          float period = 0.8; // mm; drawn coarser than the real 0.2 so it survives on screen
          float w = fwidth(vLayer) / period;
          float amp = 0.32 * (1.0 - smoothstep(0.2, 0.55, w));
          normal = normalize(normal + vUpView * sin(vLayer * 6.28318 / period) * amp);
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float heat = smoothstep(0.055, 0.0, uCut - vWorldY);
        outgoingLight += uHot * heat * 0.55;
        if (!gl_FrontFacing) outgoingLight = diffuseColor.rgb * 0.42 + uHot * 0.12;
        #include <opaque_fragment>`,
      );
  };
  return m;
}

// ---------- Printer ----------
function roundedRect(w: number, d: number, r: number) {
  const [x, y] = [w / 2, d / 2];
  const s = new Shape();
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** Extrudes a floor-plan shape (x, -z) upwards from y0 to y1. */
function rise(shape: Shape, y0: number, y1: number, bevel = 0) {
  const g = new ExtrudeGeometry(shape, {
    depth: y1 - y0 - bevel * 2, curveSegments: 10, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2,
  });
  g.translate(0, 0, bevel).rotateX(-Math.PI / 2).translate(0, y0, 0);
  return toCreasedNormals(g, 0.6);
}

function buildPrinter() {
  const root = new Group();
  const metal = new MeshStandardMaterial({ color: 0x74777f, metalness: 0.5, roughness: 0.48 });
  const dark = new MeshStandardMaterial({ color: 0x17181b, metalness: 0.2, roughness: 0.6 });
  const steel = new MeshStandardMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.25 });
  const add = (parent: Group, g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, shadow = true) => {
    const mesh = new Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = shadow;
    parent.add(mesh);
    return mesh;
  };
  const R = 0.36, w = W / 2, d = D / 2, gap = 1.62, th = 0.12, wi = w - 0.17;

  // Body: base, a C-shaped middle with the door opening
  add(root, rise(roundedRect(W, D, R), 0.05, 0.3), metal);
  const c = new Shape();
  c.moveTo(-gap, -d).lineTo(-w + R, -d).absarc(-w + R, -d + R, R, Math.PI * 1.5, Math.PI, true);
  c.lineTo(-w, d - R).absarc(-w + R, d - R, R, Math.PI, Math.PI / 2, true);
  c.lineTo(w - R, d).absarc(w - R, d - R, R, Math.PI / 2, 0, true);
  c.lineTo(w, -d + R).absarc(w - R, -d + R, R, 0, -Math.PI / 2, true);
  c.lineTo(gap, -d).lineTo(gap, -d + th).lineTo(wi, -d + th).lineTo(wi, d - th).lineTo(-wi, d - th).lineTo(-wi, -d + th).lineTo(-gap, -d + th).closePath();
  add(root, rise(c, 0.3, 4.2), metal);
  for (const [x, z] of [[-1.5, 1.6], [1.5, 1.6], [-1.5, -1.6], [1.5, -1.6]]) add(root, new CylinderGeometry(0.16, 0.16, 0.06, 20), dark, x, 0.03, z);

  // Chamber: dark liner (seen from inside), z rails, fan cover, vent fins
  const liner = add(root, new BoxGeometry(wi * 2 - 0.02, 3.88, D - th * 2 - 0.04), new MeshStandardMaterial({ color: 0x202126, roughness: 0.85, side: BackSide }), 0, 2.25, 0);
  liner.castShadow = false;
  for (const x of [-0.16, 0.16]) add(root, new BoxGeometry(0.16, 3.7, 0.1), dark, x, 2.2, -d + 0.2);
  add(root, new BoxGeometry(0.62, 0.95, 0.24), dark, -0.95, 2.75, -d + 0.28);
  for (let i = 0; i < 9; i++) add(root, new BoxGeometry(0.035, 1.5, 0.08), dark, 0.75 + i * 0.085, 2.1, -d + 0.19);

  // Upper side windows
  const pane = new MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.12, metalness: 0.3 });
  for (const s of [-1, 1]) {
    const win = new ExtrudeGeometry(roundedRect(2.6, 0.86, 0.14), { depth: 0.02, bevelEnabled: false });
    add(root, win, pane, s * (w + (s > 0 ? -0.008 : 0.008)), 3.74, 0).rotation.y = (s * Math.PI) / 2;
  }

  // Lid: everything that fades so we can look inside
  const lid = new Group();
  const lidMetal = metal.clone(), lidDark = dark.clone(), lidGlass = pane.clone();
  add(lid, rise(roundedRect(W, D, R), 4.2, DECK_Y - 0.05), lidMetal);
  add(lid, rise(roundedRect(W - 0.1, D - 0.1, R - 0.05), DECK_Y - 0.05, DECK_Y, 0.015), lidGlass);
  const glass = new MeshStandardMaterial({ color: 0x07080a, roughness: 0.06, metalness: 0.4, transparent: true, opacity: 0.5, depthWrite: false });
  add(lid, new BoxGeometry(gap * 2, 3.86, 0.05), glass, 0, 2.25, d + 0.005, false);
  const handle = new ExtrudeGeometry(roundedRect(0.46, 0.15, 0.07), { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 });
  const lidSteel = steel.clone();
  add(lid, handle, lidSteel, gap - 0.1, 2.4, d + 0.03);

  // Touchscreen, tilted back on the top left corner
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 768;
  screenCanvas.height = 432;
  const screenTex = new CanvasTexture(screenCanvas);
  screenTex.colorSpace = SRGBColorSpace;
  screenTex.anisotropy = 8;
  const screen = new Group();
  const face = new MeshBasicMaterial({ map: screenTex, toneMapped: false });
  const bezel = new ExtrudeGeometry(roundedRect(1.4, 0.84, 0.09), { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 });
  add(screen, bezel, lidDark);
  add(screen, new PlaneGeometry(1.32, 0.7425), face, 0, 0, 0.086, false);
  screen.position.set(-0.92, 4.68, d + 0.14);
  screen.rotation.x = -0.2;
  lid.add(screen);
  // Model name on the front, top right
  const label = document.createElement('canvas');
  label.width = 256;
  label.height = 80;
  const lc = label.getContext('2d')!;
  lc.font = `700 62px ${themeColor('--font')}`;
  lc.textAlign = 'right';
  lc.fillStyle = '#c9ccd4';
  lc.fillText('X2D', 250, 62);
  const labelMat = new MeshBasicMaterial({ map: new CanvasTexture(label), transparent: true, depthWrite: false });
  add(lid, new PlaneGeometry(0.64, 0.2), labelMat, 1.22, 4.49, d + 0.004, false);
  root.add(lid);

  // Bed: carriage + textured steel plate
  const bed = new Group();
  add(bed, new BoxGeometry(2.86, 0.12, 2.8), dark, 0, -0.1, 0);
  add(bed, new BoxGeometry(2.64, 0.035, 2.64), new MeshStandardMaterial({ color: 0x4a4336, metalness: 0.45, roughness: 0.7 }), 0, -0.0175, 0);
  add(bed, new BoxGeometry(0.7, 0.03, 0.16), dark, 0, -0.02, 1.39);
  root.add(bed);

  // Gantry (moves in z) and toolhead (moves in x)
  const gantry = new Group();
  add(gantry, new CylinderGeometry(0.035, 0.035, 3.4, 16), steel).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) add(gantry, new BoxGeometry(0.16, 0.22, 0.3), dark, s * 1.62, 0, 0);
  const head = new Group();
  const shell = new MeshStandardMaterial({ color: 0x565961, metalness: 0.3, roughness: 0.5 });
  const headBox = new ExtrudeGeometry(roundedRect(0.5, 0.52, 0.06), { depth: 0.36, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 });
  add(head, headBox, shell, 0, 0.02, -0.1);
  add(head, new CylinderGeometry(0.17, 0.17, 0.03, 32), dark, 0, 0.06, 0.29).rotation.x = Math.PI / 2;
  add(head, new CylinderGeometry(0.105, 0.105, 0.04, 32), shell, 0, 0.06, 0.295).rotation.x = Math.PI / 2;
  add(head, new BoxGeometry(0.34, 0.1, 0.26), dark, 0, -0.29, 0.08);
  add(head, new CylinderGeometry(0.05, 0.012, 0.09, 16), steel, -0.08, -0.385, 0.08);
  add(head, new CylinderGeometry(0.05, 0.012, 0.09, 16), steel, 0.08, -0.36, 0.08); // second nozzle, raised
  gantry.add(head);
  gantry.position.y = NOZZLE_Y + 0.43;
  root.add(gantry);

  const fading: [Material & { opacity: number }, number][] = [[lidMetal, 1], [lidDark, 1], [lidGlass, 1], [lidSteel, 1], [glass, 0.5], [face, 1], [labelMat, 0.999]];
  function setLid(o: number) {
    lid.visible = o > 0.005;
    for (const [m, full] of fading) {
      const through = o < 1 || full < 1;
      if (m.transparent !== through) {
        m.transparent = through;
        m.needsUpdate = true;
      }
      m.depthWrite = o > 0.98 && full === 1;
      m.opacity = o * full;
    }
    lid.traverse((n) => ((n as Mesh).castShadow = o > 0.9 && (n as Mesh).material !== glass && (n as Mesh).material !== labelMat));
  }
  return { root, bed, gantry, head, setLid, screenCanvas, screenTex };
}

/** What the printer's touchscreen shows. */
function drawScreen(cv: HTMLCanvasElement, state: 'hello' | 'print' | 'done', layer: number) {
  const c = cv.getContext('2d')!;
  const font = themeColor('--font');
  const text = (s: string, x: number, y: number, size: number, weight: number, color: string) => {
    c.font = `${weight} ${size}px ${font}`;
    c.fillStyle = color;
    c.fillText(s, x, y);
  };
  c.fillStyle = '#0b0c10';
  c.fillRect(0, 0, cv.width, cv.height);
  const accent = themeColor('--accent');
  if (state === 'print') {
    text('SO-100 arm', 56, 96, 44, 600, '#a9adba');
    text(`${Math.round((layer / LAYERS) * 100)}%`, 50, 258, 150, 700, '#fff');
    text(`Layer ${layer} / ${LAYERS}`, 56, 330, 40, 500, '#a9adba');
    c.fillStyle = '#2a2c35';
    c.fillRect(56, 364, 656, 14);
    c.fillStyle = accent;
    c.fillRect(56, 364, 656 * (layer / LAYERS), 14);
  } else {
    text(state === 'hello' ? 'Hello.' : 'Done.', 50, 250, 170, 700, '#fff');
    c.fillStyle = accent;
    c.fillRect(56, 300, 120, 14);
    text(state === 'hello' ? 'Ready to print' : 'Print complete', 56, 372, 40, 500, '#a9adba');
  }
}

// ---------- Scene ----------
export interface PrinterScene {
  set(print: number, about: number): void;
  /** Pointer position over the page, -1..1 on both axes; the arm follows it. */
  point(x: number, y: number): void;
  play(on: boolean): void;
  /** Draws one frame at the current values with no smoothing (stills, tests). */
  still(): void;
}

export async function createPrinterScene(canvas: HTMLCanvasElement, armUrl: string): Promise<PrinterScene> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping; // keeps the accent color true
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  const camera = new PerspectiveCamera(30, 1, 0.5, 80);

  scene.add(new AmbientLight(0xffffff, 0.15));
  const key = new DirectionalLight(0xfff4ea, 2.1);
  key.position.set(5, 13, 8);
  key.target.position.set(0, 4, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6, near: 1, far: 30 });
  scene.add(key, key.target);
  const rim = new DirectionalLight(0xffffff, 1.6);
  rim.position.set(-7, 6, -6);
  scene.add(rim);
  const chamber = new PointLight(0xeaf1ff, 0, 9, 1.4);
  chamber.position.set(-1.3, 4.0, 1.4);
  scene.add(chamber);

  // Soft contact shadow on the floor
  const blob = document.createElement('canvas');
  blob.width = blob.height = 128;
  const bc = blob.getContext('2d')!;
  const grad = bc.createRadialGradient(64, 64, 18, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,.75)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  bc.fillStyle = grad;
  bc.fillRect(0, 0, 128, 128);
  const floor = new Mesh(new PlaneGeometry(8, 8), new MeshBasicMaterial({ map: new CanvasTexture(blob), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const printer = buildPrinter();
  scene.add(printer.root);

  // ---------- Arm ----------
  const meshes = await loadArm(armUrl);
  const cut = { value: 100 };
  const hot = { value: new Color() };
  const toWorld = new Matrix4().makeRotationX(-Math.PI / 2).scale(new Vector3(10, 10, 10));
  const layFlat = new Quaternion().setFromAxisAngle(X, Math.PI / 2);

  const printed = PLATE.map((slot, i) => {
    const m = meshes[i];
    const q = slot.flat ? layFlat : new Quaternion();
    const lo = new Vector3(Infinity, Infinity, Infinity), hi = new Vector3(-Infinity, -Infinity, -Infinity);
    for (let k = 0; k < 8; k++) {
      const v = new Vector3(k & 1 ? m.max[0] : m.min[0], k & 2 ? m.max[1] : m.min[1], k & 4 ? m.max[2] : m.min[2]).applyQuaternion(q);
      lo.min(v);
      hi.max(v);
    }
    const plate = new Matrix4().makeRotationFromQuaternion(q);
    plate.setPosition(slot.x / 1000 - (lo.x + hi.x) / 2, slot.y / 1000 - (lo.y + hi.y) / 2, -lo.z);
    plate.premultiply(toWorld); // relative to the plate surface
    const material = plasticMaterial(Z.clone().applyQuaternion(q.clone().invert()), cut, hot);
    const mesh = new Mesh(m.geometry, material);
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return {
      mesh, plate, link: i, height: (hi.z - lo.z) * 10,
      box: { x: slot.x / 100, z: -slot.y / 100, w: (hi.x - lo.x) * 10, d: (hi.y - lo.y) * 10 },
    };
  });
  const motorMat = new MeshStandardMaterial({ color: 0x24262b, roughness: 0.42, metalness: 0.25 });
  const motors = meshes.slice(7).map((m, i) => {
    const mesh = new Mesh(m.geometry, motorMat);
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return { mesh, link: i };
  });

  const armBase = toWorld.clone().setPosition(0, DECK_Y, 0.1);
  const links = Array.from({ length: 7 }, () => new Matrix4());
  const turn = new Matrix4();
  function solve(pose: Pose) {
    links[0].copy(armBase);
    JOINTS.forEach((j, i) => links[i + 1].multiplyMatrices(links[i], j.origin).multiply(turn.makeRotationAxis(j.axis, pose[i])));
  }

  function syncColors() {
    const accent = new Color(themeColor('--accent'));
    for (const p of printed) (p.mesh.material as MeshStandardMaterial).color.copy(accent).multiplyScalar(0.8);
    hot.value.copy(accent).lerp(new Color(1, 0.75, 0.45), 0.55);
  }
  syncColors();
  new MutationObserver(() => {
    syncColors();
    screenKey = '';
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- Frame ----------
  const target = { print: 0, about: 0, px: 0, py: 0 };
  const now = { ...target };
  const nozzle = new Vector3(0.35, 0, 0.5);
  let screenKey = '';
  const [pa, pb, qa, qb, sa, sb] = [new Vector3(), new Vector3(), new Quaternion(), new Quaternion(), new Vector3(), new Vector3()];
  const m4 = new Matrix4();

  function moveToolhead(time: number, dt: number, height: number, printing: boolean, done: boolean) {
    // Waiting where the door shows it; parked at the back once the print is done
    let x = done ? 1.25 : 0.35, z = done ? -1.35 : 0.5;
    if (printing) {
      // On the last layer nothing is taller than `height`: stay on the tallest part
      const unfinished = printed.filter((p) => p.height > height);
      const open = unfinished.length ? unfinished : [printed.reduce((a, b) => (b.height > a.height ? b : a))];
      const slotT = time / 1.1;
      const { box } = open[Math.floor(slotT) % open.length];
      const within = slotT % 1;
      x = box.x + Math.sin(time * 9) * box.w * 0.42;
      z = box.z + (within - 0.5) * box.d * 0.85;
    }
    const k = dt === Infinity ? 1 : 1 - Math.exp(-dt * 14);
    nozzle.x += (x - nozzle.x) * k;
    nozzle.z += (z - nozzle.z) * k;
    printer.gantry.position.z = nozzle.z - 0.08;
    printer.head.position.x = nozzle.x + 0.08;
  }

  function draw(time: number, dt: number) {
    const { print: t, about } = now;
    const p = printProgress(t);
    const printing = p > 0 && p < 1;
    const layer = Math.max(p > 0 ? 1 : 0, Math.round(p * LAYERS));
    const height = (layer * LAYER_MM) / 100;

    // Bed comes up to the nozzle, then drops one layer at a time
    const up = ease(span(t, [0.04, 0.16]));
    const down = ease(span(t, [0.6, 0.64]));
    const bedY = MathUtils.lerp(MathUtils.lerp(1.55, NOZZLE_Y, up) - height, 1.9, down);
    printer.bed.position.y = bedY;
    cut.value = p < 1 ? bedY + height : 100;
    moveToolhead(time, dt, height, printing, p >= 1);

    const lid = 1 - ease(span(t, T.open)) + ease(span(t, T.close));
    printer.setLid(lid);
    chamber.intensity = MathUtils.lerp(9, 7, 1 - lid);

    // Arm pose: folded while it's assembled, then awake and following the pointer
    const wake = ease(clamp01(span(t, [0.95, 1]) * 0.35 + about * 0.65));
    const follow = clamp01(about * 1.5);
    const pose = POSE_BUILD.map((a, i) => MathUtils.lerp(a, POSE_AWAKE[i], wake));
    pose[0] += follow * (now.px * 0.75 + Math.sin(time * 0.5) * 0.08);
    pose[1] += follow * (now.py * 0.22 + Math.sin(time * 0.7) * 0.03);
    pose[3] += follow * (now.py * 0.35 + Math.sin(time * 0.9 + 1) * 0.06);
    pose[4] += follow * Math.sin(time * 0.6) * 0.15;
    pose[5] += follow * (0.35 * Math.max(0, Math.sin(time * 1.1)) - 0.15);
    solve(pose);

    const lift = span(t, T.lift), asm = span(t, T.assemble);
    const n = printed.length;
    const step = (i: number, late = 0) => ease(clamp01((asm * (n + 1.6) - i - late) / 1.6));
    for (const part of printed) {
      const { mesh, plate, link } = part;
      mesh.visible = p > 0;
      const e = step(link);
      m4.copy(plate);
      m4.elements[13] += bedY;
      if (t <= T.lift[0]) mesh.matrix.copy(m4);
      else {
        // Up through the open top (spreading out a little), then into place
        const rise = ease(clamp01(lift * 1.5 - (link / n) * 0.5));
        m4.decompose(pa, qa, sa);
        pa.y += rise * 4.6;
        pa.x *= 1 + rise * 0.75;
        pa.z *= 1 - rise * 0.35;
        links[link].decompose(pb, qb, sb);
        pa.lerp(pb, e);
        pa.z += Math.sin(e * Math.PI) * 0.9;
        mesh.matrix.compose(pa, qa.slerp(qb, e), sb);
      }
    }
    for (const { mesh, link } of motors) {
      const e = step(link, 0.9);
      mesh.visible = e > 0.01;
      links[link].decompose(pb, qb, sb);
      pb.x += (1 - e) * (link % 2 ? -1.8 : 1.8);
      pb.y += (1 - e) * 0.5;
      mesh.matrix.compose(pb, qb, sb.multiplyScalar(Math.min(1, e * 4)));
    }

    const state = p <= 0 ? 'hello' : p < 1 ? 'print' : 'done';
    const keyNow = state + (state === 'print' ? layer : '');
    if (keyNow !== screenKey) {
      screenKey = keyNow;
      drawScreen(printer.screenCanvas, state, layer);
      printer.screenTex.needsUpdate = true;
    }

    const aspect = cw / ch, tall = aspect <= TALL_ASPECT;
    const s = shotAt(tall ? SHOTS_TALL : SHOTS_WIDE, t + about);
    if (!tall) s.dist *= Math.max(1, 1.6 / aspect); // squarer windows: step back so nothing is cropped
    const az = MathUtils.degToRad(s.az + now.px * 2.5), el = MathUtils.degToRad(s.el);
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(s.dist);
    camera.position.y += s.y;
    camera.lookAt(0, s.y, 0);
    camera.setViewOffset(cw, ch, -s.sx * cw, -s.sy * ch, cw, ch);
    renderer.render(scene, camera);
  }

  let cw = 1, ch = 1;
  function resize() {
    cw = canvas.clientWidth || 1;
    ch = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cw < 700 ? 1.75 : 2));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    draw(last / 1000, 0);
  }
  let last = 0, raf = 0;
  function tick(ms: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    const k = 1 - Math.exp(-dt * 9);
    for (const n of ['print', 'about'] as const) {
      now[n] += (target[n] - now[n]) * k;
      if (Math.abs(target[n] - now[n]) < 1e-5) now[n] = target[n];
    }
    now.px += (target.px - now.px) * (1 - Math.exp(-dt * 4));
    now.py += (target.py - now.py) * (1 - Math.exp(-dt * 4));
    draw(ms / 1000, dt);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  return {
    set(print, about) {
      target.print = print;
      target.about = about;
    },
    point(x, y) {
      target.px = x;
      target.py = y;
    },
    play(on) {
      cancelAnimationFrame(raf);
      if (!on) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    },
    still() {
      Object.assign(now, target);
      draw(0.35, Infinity);
    },
  };
}
