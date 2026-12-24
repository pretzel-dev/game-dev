// Compresses a model file in place, when Blender could not. Blender installed as a Python module comes without its
// meshopt library, so a script run that way writes a file about ten times too large. Needs the npm package
// `meshoptimizer` (not part of the game): npm i --no-save meshoptimizer
//   node tools/blender/pack.mjs src/assets/union-station.glb
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const from = process.env.MESHOPT_DIR ? createRequire(process.env.MESHOPT_DIR + '/x.js') : createRequire(import.meta.url);
const { MeshoptEncoder: E } = await import(pathToFileURL(from.resolve('meshoptimizer')).href);
await E.ready;

const BITS = { POSITION: 16, NORMAL: 9, TEXCOORD_0: 12 }; // kept as floats, rounded to this many bits

for (const file of process.argv.slice(2)) {
  const d = readFileSync(file), n = d.readUInt32LE(12), j = JSON.parse(d.toString('utf8', 20, 20 + n));
  if (j.extensionsUsed?.includes('EXT_meshopt_compression')) { console.log(file, 'is packed already'); continue; }
  const bin = d.subarray(20 + n + 8), prim = j.meshes[0].primitives[0];
  const bytes = (i) => { const v = j.bufferViews[j.accessors[i].bufferView]; return new Uint8Array(bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)); };
  const ix = j.accessors[prim.indices], raw = bytes(prim.indices);
  const index = ix.componentType === 5125 ? new Uint32Array(raw.buffer.slice(0)) : Uint32Array.from(new Uint16Array(raw.buffer.slice(0)));
  const [remap, count] = E.reorderMesh(index, true, true); // (changes index too)
  const out = [], views = [];
  let at = 0, whole = 0;
  const add = (data, stride, num, mode, extra) => {
    views.push({ buffer: 1, byteOffset: whole, byteLength: stride * num, ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}), extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: data.length, byteStride: stride, count: num, mode, ...extra } } });
    out.push(Buffer.from(data));
    at += data.length; whole += stride * num;
    const pad = (4 - at % 4) % 4;
    if (pad) { out.push(Buffer.alloc(pad)); at += pad; }
    return views.length - 1;
  };
  for (const [name, i] of Object.entries(prim.attributes)) {
    const a = j.accessors[i], src = bytes(i), stride = src.length / a.count;
    const moved = new Uint8Array(count * stride);
    for (let v = 0; v < a.count; v++) if (remap[v] !== 0xffffffff) moved.set(src.subarray(v * stride, (v + 1) * stride), remap[v] * stride);
    a.count = count; delete a.byteOffset;
    if (BITS[name]) a.bufferView = add(E.encodeGltfBuffer(E.encodeFilterExp(new Float32Array(moved.buffer), count, stride, BITS[name], 'SharedComponent'), count, stride, 'ATTRIBUTES', 0), stride, count, 'ATTRIBUTES', { filter: 'EXPONENTIAL' });
    else a.bufferView = add(E.encodeGltfBuffer(moved, count, stride, 'ATTRIBUTES', 0), stride, count, 'ATTRIBUTES');
  }
  const short = count < 65536, data = short ? Uint16Array.from(index) : index;
  ix.componentType = short ? 5123 : 5125; delete ix.byteOffset;
  ix.bufferView = add(E.encodeGltfBuffer(new Uint8Array(data.buffer), index.length, short ? 2 : 4, 'TRIANGLES', 0), short ? 2 : 4, index.length, 'TRIANGLES');
  j.bufferViews = views;
  j.buffers = [{ byteLength: at }, { byteLength: whole, extensions: { EXT_meshopt_compression: { fallback: true } } }];
  j.extensionsUsed = j.extensionsRequired = ['EXT_meshopt_compression'];
  let text = Buffer.from(JSON.stringify(j));
  text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 0x20)]);
  const head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + at, 8); head.writeUInt32LE(text.length, 12); head.write('JSON', 16);
  mid.writeUInt32LE(at, 0); mid.write('BIN\0', 4);
  writeFileSync(file, Buffer.concat([head, text, mid, ...out]));
  console.log(file, d.length, '->', 28 + text.length + at, 'bytes,', index.length / 3, 'triangles');
}
