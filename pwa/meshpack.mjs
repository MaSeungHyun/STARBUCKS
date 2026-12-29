// 웹으로 내보낸 폴더(dist)의 모델을 meshopt로 압축한다 (EXT_meshopt_compression + KHR_mesh_quantization): 받는 양이 절반쯤으로 준다.
// 에디터는 내보낼 때마다 dist를 새로 만들므로, 내보낸 뒤에 매번 돌린다:  node pwa/meshpack.mjs
// res/의 원본은 건드리지 않는다. 압축한 모델은 meshopt를 푸는 엔진(2026-12-29 이후에 빌드한 것)에서만 열린다:
// 그보다 오래된 에디터로 내보낸 dist에는 돌리지 않는다.
// 노드 · 메시 · 재질 · 이미지 · 애니메이션은 건드리지 않는다: 접근자의 데이터만 압축된 버퍼 뷰로 옮긴다
// (노드 번호가 그대로라서 씬의 partMaterials와 ?object=N이 계속 맞는다).
// meshopt_encoder.mjs는 meshoptimizer 1.3.0(MIT, Arseny Kapoulkine)의 인코더를 그대로 옮긴 것이다.
import { MeshoptEncoder } from './meshopt_encoder.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXT = 'EXT_meshopt_compression', QUANT = 'KHR_mesh_quantization';
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
const SIZES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };

export async function pack(input) {
  await MeshoptEncoder.ready;
  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error('GLB가 아님');
  const jsonLength = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(input.subarray(20, 20 + jsonLength)));
  const binAt = 20 + jsonLength;
  const bin = input.subarray(binAt + 8, binAt + 8 + view.getUint32(binAt, true));
  if ((json.extensionsUsed || []).includes(EXT)) return null;  // 이미 압축돼 있다
  if ((json.buffers || []).length !== 1) return null;

  const accessors = json.accessors || [], views = json.bufferViews || [];
  // 접근자마다 쓰임을 모은다
  const role = new Map();
  for (const mesh of json.meshes || []) for (const p of mesh.primitives || []) {
    if (p.extensions) return null;  // 다른 압축(draco 등)이 걸린 파일은 두고 간다
    const triangles = p.mode === undefined || p.mode === 4;
    if (p.indices !== undefined) role.set(p.indices, triangles ? 'TRIANGLES' : 'INDICES');
    for (const set of [p.attributes, ...(p.targets || [])]) for (const [name, index] of Object.entries(set || {})) if (!role.has(index)) role.set(index, name);
  }

  const chunks = [];  // 새 바이너리의 조각
  let size = 0;
  const put = bytes => { const at = size; chunks.push(bytes); size += bytes.length; const pad = (4 - size % 4) % 4; if (pad) { chunks.push(new Uint8Array(pad)); size += pad; } return at; };
  const newViews = [];
  let fallback = 0, quantized = false, packed = 0;

  // 접근자의 값을 빈틈없이 읽어 낸다 (끼워 넣은 버퍼 뷰도 푼다)
  const read = a => {
    const v = views[a.bufferView], n = COMPONENTS[a.type], s = SIZES[a.componentType], element = n * s, stride = v.byteStride || element;
    const start = (v.byteOffset || 0) + (a.byteOffset || 0), out = new Uint8Array(a.count * element);
    for (let i = 0; i < a.count; i++) out.set(bin.subarray(start + i * stride, start + i * stride + element), i * element);
    return out;
  };
  const floats = bytes => new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
  const compressed = (a, encoded, count, stride, mode, filter, attribute) => {
    const at = put(encoded);
    newViews.push({ buffer: 1, byteOffset: fallback, byteLength: count * stride, ...(attribute ? { byteStride: stride, target: 34962 } : { target: 34963 }),
      extensions: { [EXT]: { buffer: 0, byteOffset: at, byteLength: encoded.length, byteStride: stride, count, mode, ...(filter ? { filter } : {}) } } });
    fallback += Math.ceil(count * stride / 4) * 4;
    a.bufferView = newViews.length - 1;
    delete a.byteOffset;
    packed++;
  };

  const done = new Set();
  for (const [index, name] of role) {
    const a = accessors[index];
    if (!a || a.bufferView === undefined || a.sparse || !a.count) continue;
    const n = COMPONENTS[a.type], count = a.count;
    if (name === 'TRIANGLES' || name === 'INDICES') {
      // 인덱스는 2바이트 아니면 4바이트로만 압축할 수 있다
      const raw = read(a), s = SIZES[a.componentType];
      let data = raw, stride = s;
      if (s === 1) { data = new Uint8Array(new Uint16Array(raw).buffer); stride = 2; a.componentType = 5123; }
      if (name === 'TRIANGLES' && count % 3) continue;
      compressed(a, MeshoptEncoder.encodeGltfBuffer(data, count, stride, name), count, stride, name, null, false);
    } else if (a.componentType === 5126 && (name === 'NORMAL' || name === 'TANGENT') && n >= 3) {
      // 법선과 접선: 팔면체로 접어 8비트로 (접선의 넷째 성분은 ±1 그대로)
      const src = floats(read(a)), four = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) { four[i * 4] = src[i * n]; four[i * 4 + 1] = src[i * n + 1]; four[i * 4 + 2] = src[i * n + 2]; four[i * 4 + 3] = n === 4 ? src[i * n + 3] : 0; }
      const filtered = MeshoptEncoder.encodeFilterOct(four, count, 4, 8);
      compressed(a, MeshoptEncoder.encodeGltfBuffer(filtered, count, 4, 'ATTRIBUTES'), count, 4, 'ATTRIBUTES', 'OCTAHEDRAL', true);
      a.componentType = 5120; a.normalized = true; quantized = true;
    } else if (a.componentType === 5126 && n * 4 % 4 === 0 && a.type.startsWith('VEC')) {
      // 그 밖의 실수(자리, uv, 가중치): 실수인 채로 가수의 비트 수만 줄인다. 노드의 자리와 크기를 건드리지 않아도 된다
      // 성분마다 지수를 하나로 맞춰 고른 간격으로 적는다 (가장 잘 줄어든다). 간격은 자리가 범위의 1/131072, uv가 1/8192, 가중치가 1/4096
      const values = floats(read(a));
      let most = 0;
      for (let i = 0; i < values.length; i++) { const v = Math.abs(values[i]); if (v > most) most = v; }
      const top = most > 0 ? Math.ceil(Math.log2(most)) : 0;
      const bits = Math.max(4, Math.min(24, name === 'POSITION' ? 17 : name.startsWith('WEIGHTS') ? 12 : top + 13));
      const filtered = MeshoptEncoder.encodeFilterExp(values, count, n * 4, bits, 'SharedComponent');
      compressed(a, MeshoptEncoder.encodeGltfBuffer(filtered, count, n * 4, 'ATTRIBUTES'), count, n * 4, 'ATTRIBUTES', 'EXPONENTIAL', true);
    } else if ((n * SIZES[a.componentType]) % 4 === 0) {
      // 뼈 번호처럼 정수인 것은 값 그대로
      const stride = n * SIZES[a.componentType];
      compressed(a, MeshoptEncoder.encodeGltfBuffer(read(a), count, stride, 'ATTRIBUTES'), count, stride, 'ATTRIBUTES', null, true);
    } else continue;
    done.add(index);
  }
  if (!packed) return null;

  // 압축하지 않은 것(이미지, 뼈대, 애니메이션 등)이 쓰는 버퍼 뷰는 그대로 옮긴다
  const moved = new Map();
  const keep = old => {
    if (!moved.has(old)) { const v = { ...views[old] }; v.byteOffset = put(bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)); newViews.push(v); moved.set(old, newViews.length - 1); }
    return moved.get(old);
  };
  accessors.forEach((a, index) => { if (!done.has(index) && a.bufferView !== undefined) a.bufferView = keep(a.bufferView); if (a.sparse) { a.sparse.indices.bufferView = keep(a.sparse.indices.bufferView); a.sparse.values.bufferView = keep(a.sparse.values.bufferView); } });
  for (const image of json.images || []) if (image.bufferView !== undefined) image.bufferView = keep(image.bufferView);

  json.bufferViews = newViews;
  json.buffers = [{ byteLength: size }, { byteLength: fallback, extensions: { [EXT]: { fallback: true } } }];
  const names = quantized ? [EXT, QUANT] : [EXT];
  json.extensionsUsed = [...new Set([...(json.extensionsUsed || []), ...names])];
  json.extensionsRequired = [...new Set([...(json.extensionsRequired || []), ...names])];

  let text = new TextEncoder().encode(JSON.stringify(json));
  const padded = new Uint8Array(Math.ceil(text.length / 4) * 4).fill(0x20); padded.set(text); text = padded;
  const out = new Uint8Array(12 + 8 + text.length + 8 + size), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, text.length, true); dv.setUint32(16, 0x4e4f534a, true); out.set(text, 20);
  let at = 20 + text.length; dv.setUint32(at, size, true); dv.setUint32(at + 4, 0x004e4942, true); at += 8;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '..', 'dist');
const player = JSON.parse(fs.readFileSync(path.join(dist, 'player.json'), 'utf8'));
const source = path.join(here, '..', 'res'), target = path.join(dist, 'projects', player.project, 'res');
let before = 0, after = 0;
const walk = folder => {
  for (const entry of fs.readdirSync(path.join(source, folder), { withFileTypes: true })) {
    const name = path.join(folder, entry.name);
    if (entry.isDirectory()) walk(name);
    else if (entry.name.toLowerCase().endsWith('.glb') && fs.existsSync(path.join(target, name))) files.push(name);
  }
};
const files = [];
walk('');
for (const name of files) {
  // 늘 res/의 원본에서 다시 만든다: 두 번 돌려도 결과가 같다
  const original = new Uint8Array(fs.readFileSync(path.join(source, name)));
  const packed = await pack(original);
  fs.writeFileSync(path.join(target, name), packed ?? original);
  before += original.length; after += (packed ?? original).length;
  console.log(`${name}: ${(original.length / 1048576).toFixed(2)} → ${((packed ?? original).length / 1048576).toFixed(2)} MB${packed ? '' : ' (그대로)'}`);
}
console.log(`모델 ${files.length}개: ${(before / 1048576).toFixed(1)} → ${(after / 1048576).toFixed(1)} MB`);
