// Adapt Rogue's action clips to Ranger's matching bones.
const fs = require('node:fs');
function unpack(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(12),
    g = JSON.parse(b.subarray(20, n + 20).toString());
  const bytes = b.subarray(n + 28);
  if (g.buffers.length !== 1 || bytes.length < g.buffers[0].byteLength) throw Error('unexpected GLB');
  return { g, bytes };
}
function pack(file, g, bytes) {
  const j = Buffer.from(JSON.stringify(g));
  const L = 4 * Math.ceil(j.length / 4),
    S = 4 * Math.ceil(bytes.length / 4);
  const out = Buffer.alloc(28 + L + S);
  out.write('glTF');
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(L, 12);
  out.write('JSON', 16);
  out.fill(32, 20, 20 + L);
  j.copy(out, 20);
  out.writeUInt32LE(S, 20 + L);
  out.write('BIN\0', 24 + L);
  bytes.copy(out, 28 + L);
  fs.writeFileSync(file, out);
}
const { g: src, bytes: motion } = unpack('source/Adventures-1.0/Rogue.glb'),
  { g: dst, bytes: model } = unpack('source/Adventurers-2.0/Ranger.glb');
const map = src.nodes.map((n) => dst.nodes.findIndex((d) => d.name === n.name));
const buffers = [model],
  iv = new Map(),
  ia = new Map();
let cursor = model.length;
function copyBuf(v) {
  if (iv.has(v)) return iv.get(v);
  const old = src.bufferViews[v],
    at = old.byteOffset || 0;
  const n = dst.bufferViews.push({ ...old, buffer: 0, byteOffset: cursor }) - 1;
  iv.set(v, n);
  const pad = (4 - (old.byteLength % 4)) % 4;
  buffers.push(motion.subarray(at, at + old.byteLength), Buffer.alloc(pad));
  cursor += old.byteLength + pad;
  return n;
}
function copyAccess(a) {
  if (ia.has(a)) return ia.get(a);
  const old = src.accessors[a];
  const n = dst.accessors.push({ ...old, bufferView: copyBuf(old.bufferView) }) - 1;
  ia.set(a, n);
  return n;
}
dst.animations = src.animations.map((a) => {
  const samplers = [],
    channels = [];
  for (const c of a.channels) {
    const node = map[c.target.node];
    if (node === -1) continue;
    const s = a.samplers[c.sampler];
    const idx = samplers.push({ ...s, input: copyAccess(s.input), output: copyAccess(s.output) }) - 1;
    channels.push({ ...c, sampler: idx, target: { ...c.target, node } });
  }
  return { name: a.name, samplers, channels };
});
dst.nodes.find((a) => a.name === 'Rig_Medium').name = 'Rig';
dst.buffers[0].byteLength = cursor;
const output = 'build/Ranger76.glb';
pack(output, dst, Buffer.concat(buffers));
