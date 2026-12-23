// Packs the SO-100 arm STLs (raw-media/so100/*.stl) into one small binary for
// the home page printer scene: node scripts/pack-so100.mjs
//
// File layout: uint32 header length, JSON header, then per mesh
// int16 positions (xyz, padded to 4), int8 normals (xyz, padded to 4), uint16/32 indices.
// STLs: github.com/TheRobotStudio/SO-ARM100, Simulation/SO100/assets (Apache-2.0).
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = 'raw-media/so100';
const OUT = 'public/media/so100/arm.bin';
const NAMES = [
  'Base', 'Rotation_Pitch', 'Upper_Arm', 'Lower_Arm', 'Wrist_Pitch_Roll', 'Fixed_Jaw', 'Moving_Jaw',
  'Base_Motor', 'Rotation_Pitch_Motor', 'Upper_Arm_Motor', 'Lower_Arm_Motor', 'Wrist_Pitch_Roll_Motor', 'Fixed_Jaw_Motor',
];
const CREASE = Math.cos((35 * Math.PI) / 180);

function pack(name) {
  const buf = readFileSync(`${SRC}/${name}.stl`);
  const n = buf.readUInt32LE(80);
  const pos = new Float32Array(n * 9);
  for (let t = 0; t < n; t++) for (let k = 0; k < 9; k++) pos[t * 9 + k] = buf.readFloatLE(84 + t * 50 + 12 + k * 4);

  // Face normals (area weighted) and the faces touching each position
  const face = new Float32Array(n * 3);
  const unit = new Float32Array(n * 3);
  const touching = new Map();
  const key = (i) => `${Math.round(pos[i] * 1e6)},${Math.round(pos[i + 1] * 1e6)},${Math.round(pos[i + 2] * 1e6)}`;
  for (let t = 0; t < n; t++) {
    const p = pos.subarray(t * 9, t * 9 + 9);
    const [ax, ay, az] = [p[3] - p[0], p[4] - p[1], p[5] - p[2]];
    const [bx, by, bz] = [p[6] - p[0], p[7] - p[1], p[8] - p[2]];
    const c = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    const l = Math.hypot(...c) || 1;
    for (let k = 0; k < 3; k++) {
      face[t * 3 + k] = c[k];
      unit[t * 3 + k] = c[k] / l;
      const id = key(t * 9 + k * 3);
      touching.has(id) ? touching.get(id).push(t) : touching.set(id, [t]);
    }
  }
  const scale = pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const seen = new Map();
  const P = [], N = [], I = [];
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) {
    const i = t * 9 + k * 3;
    const s = [0, 0, 0];
    for (const f of touching.get(key(i))) {
      const d = unit[f * 3] * unit[t * 3] + unit[f * 3 + 1] * unit[t * 3 + 1] + unit[f * 3 + 2] * unit[t * 3 + 2];
      if (d >= CREASE) for (let a = 0; a < 3; a++) s[a] += face[f * 3 + a];
    }
    const l = Math.hypot(...s) || 1;
    const q = [0, 1, 2].map((a) => Math.round((pos[i + a] / scale) * 32767));
    const m = s.map((v) => Math.round((v / l) * 127));
    const id = [...q, ...m].join();
    if (!seen.has(id)) { seen.set(id, P.length / 4); P.push(...q, 0); N.push(...m, 0); }
    I.push(seen.get(id));
  }
  const wide = P.length / 4 > 65535;
  const min = [0, 1, 2].map((a) => pos.reduce((m, v, i) => (i % 3 === a ? Math.min(m, v) : m), 9));
  const max = [0, 1, 2].map((a) => pos.reduce((m, v, i) => (i % 3 === a ? Math.max(m, v) : m), -9));
  return {
    meta: { name, scale, verts: P.length / 4, indices: I.length, wide, min, max },
    parts: [Int16Array.from(P), Int8Array.from(N), wide ? Uint32Array.from(I) : Uint16Array.from(I)],
  };
}

const packed = NAMES.map(pack);
const align = (n) => (n + 3) & ~3;
let offset = 0;
for (const { meta, parts } of packed) meta.offsets = parts.map((p) => { const o = offset; offset = align(offset + p.byteLength); return o; });
let header = Buffer.from(JSON.stringify(packed.map((p) => p.meta)));
header = Buffer.concat([header, Buffer.alloc(align(header.length) - header.length, 32)]);
const body = Buffer.alloc(offset);
for (const { meta, parts } of packed) parts.forEach((p, i) => Buffer.from(p.buffer).copy(body, meta.offsets[i]));
const len = Buffer.alloc(4);
len.writeUInt32LE(header.length);
writeFileSync(OUT, Buffer.concat([len, header, body]));
console.log(OUT, ((4 + header.length + body.length) / 1024).toFixed(0) + ' KB', packed.map((p) => `${p.meta.name}:${p.meta.verts}`).join(' '));
