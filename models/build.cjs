// Smash Fable. Offline tennis sprite renderer. Run with Node from this directory.
const fs = require('node:fs'),
  sharp = require('sharp');
process.chdir(__dirname);
const { readFaces, drawFace } = require('./smash-faces.cjs');
const names = [
  'Mage',
  'Knight',
  'Rogue',
  'Barbarian',
  'Ranger76',
  'Skeleton_Mage',
  'Skeleton_Warrior',
  'Skeleton_Rogue',
];
const modelPath = (n) =>
  n === 'Ranger76'
    ? 'build/Ranger76.glb'
    : 'source/' + (n.startsWith('Skeleton') ? 'Skeletons' : 'Adventures') + '-1.0/' + n + '.glb';
globalThis.self = globalThis;
globalThis.ProgressEvent = class ProgressEvent {};
globalThis.createImageBitmap = async (blob) => {
  const { data, info } = await sharp(Buffer.from(await blob.arrayBuffer()))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};
const TAU = Math.PI * 2,
  ang = (a) => (a * TAU) / 360;
const w = 888,
  h = 872,
  x0 = 444,
  y0 = 632;
let unit = 62;
let T, loader;
const { max, min, round, abs, ceil, floor } = Math;
const fill = (data, x, y, c) => data.writeUInt32BE(c >>> 0, 4 * (x + w * y));
function addRacket(obj, id) {
  const rack = new T.Group();
  obj.getObjectByName('handslotr').add(rack);
  function rod(a, b, r, c) {
    const vec = new T.Vector3(...b).sub(new T.Vector3(...a)),
      m = new T.Mesh(
        new T.CylinderGeometry(r, r, vec.length() + r * 0.65, 6),
        new T.MeshBasicMaterial({ color: c }),
      );
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vec.clone().normalize());
    m.position.set(...a).addScaledVector(vec, 0.5);
    rack.add(m);
  }
  const rim = [0xab50ff, 0x3accff, 0x00efa0, 0xff5030, 0x1fe8ff, 0xff2746, 0xff8b1b, 0x2dfacf][id];
  const shadow = 0x261335,
    bronze = 0xb76818,
    gold = 0xffc449,
    light = 0xfff4aa;
  // Split throat, carbon hoop with two gold rails, jewel cap and woven string bed.
  rod([0, -0.154, 0], [0, 0.274, 0], 0.038, shadow);
  rod([0, -0.179, 0], [0, -0.143, 0], 0.054, gold);
  rod([0, -0.193, 0], [0, -0.181, 0], 0.032, rim);
  for (let j = -2; j <= 2; j++)
    rod([0, j * 0.053, 0], [0, j * 0.053 + 0.006, 0], 0.041, j === 2 ? gold : bronze);
  rod([0, 0.137, 0], [0, 0.287, 0], 0.036, rim);
  rod([0, 0.145, 0], [0, 0.157, 0], 0.045, gold);
  rod([0, 0.248, 0], [0, 0.279, 0], 0.047, light);
  for (let s of [-1, 1]) {
    rod([0, 0.288, 0], [s * 0.157, 0.617, 0], 0.025, gold);
    rod([0, 0.289, 0.004], [s * 0.134, 0.616, 0.004], 0.014, shadow);
    rod([0, 0.29, -0.004], [s * 0.134, 0.616, -0.004], 0.014, shadow);
    rod([0, 0.298, 0], [s * 0.07, 0.377, 0], 0.019, light);
    rod([s * 0.07, 0.377, 0], [0, 0.456, 0], 0.019, gold);
  }
  const jewel = new T.Mesh(new T.OctahedronGeometry(0.056), new T.MeshBasicMaterial({ color: rim }));
  jewel.scale.y = 1.55;
  jewel.position.y = 0.377;
  jewel.userData.glow = true;
  rack.add(jewel);
  function hoop(radius, thick, col, angle = 0, span = TAU, z = 0) {
    const ring = new T.Mesh(
      new T.TorusGeometry(radius, thick, 5, ceil((32 * span) / TAU), span),
      new T.MeshBasicMaterial({ color: col }),
    );
    ring.position.set(0, 0.86, z);
    ring.geometry.rotateZ(angle);
    ring.scale.y = 1.2;
    rack.add(ring);
  }
  hoop(0.238, 0.032, shadow);
  hoop(0.26, 0.016, gold);
  for (const z of [-0.022, 0.022]) {
    hoop(0.232, 0.012, rim, 0, TAU, z);
    for (let i = 0; i < 4; i++) hoop(0.236, 0.015, light, 0.55 + (i * Math.PI) / 2, 0.24, z);
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.057,
      y = Math.sqrt(0.228 * 0.228 - x * x);
    rod([x, 0.86 - 1.2 * y, 0], [x, 0.86 + 1.2 * y, 0], 0.009, 0xf2ffff);
    rod([-y, 0.86 + x * 1.2, 0], [y, 0.86 + x * 1.2, 0], 0.009, 0xffefbc);
  }
  return rack;
}
async function model(id) {
  const n = names[id],
    buf = fs.readFileSync(modelPath(n));
  const glb = await loader.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
  const obj = glb.scene;
  obj.traverse((o) => {
    if (o.isMesh) o.visible = false;
  });
  const b = (name) => obj.getObjectByName(name);

  // Keep KayKit's bones and retarget the clips to the new proportions.
  // All visible meshes come from the two procedural modules and the racket.
  require('./heads.cjs')(T, id, obj);
  require('./bodies.cjs')(T, id, obj);
  const rack = addRacket(obj, id);
  function extend() {
    b('hips').position.y += 0.371;
    b('spine').position.set(0, 0.16, 0);
    b('chest').position.set(0, 0.32, 0);
    b('head').position.set(0, 0.292, 0.028);
    for (const s of ['l', 'r']) {
      let sign = s === 'l' ? 1 : -1;
      b('upperarm' + s).position.set(sign * 0.199, 0.134, 0);
      b('lowerarm' + s).position.set(0, 0.275, 0);
      b('wrist' + s).position.set(0, 0.24, 0);
      b('hand' + s).position.set(0, 0.06, 0);
      b('handslot' + s).position.set(0, 0.043, 0);
      b('upperleg' + s).position.set(sign * 0.11, 0.087, 0);
      b('lowerleg' + s).position.set(0, 0.37, 0);
      b('foot' + s).position.set(0, 0.36, 0);
    }
  }
  const mixer = new T.AnimationMixer(obj);
  const play = (name, phase) => {
    mixer.stopAllAction();
    let clip = glb.animations.find((a) => a.name === name);
    if (!clip) throw new Error(n + ' missing ' + name);
    const act = mixer.clipAction(clip);
    act.play();
    mixer.update(clip.duration * min(0.99999, phase));
    extend();
    obj.updateMatrixWorld(true);
  };
  return { id, n, obj, play, rack };
}

const poses = {
  idle: ['Idle', 7],
  run: ['Running_A', 10],
  swing: ['1H_Melee_Attack_Slice_Horizontal', 11],
  smash: ['1H_Melee_Attack_Chop', 21],
  roll: ['Jump_Full_Short', 12],
  taunt: ['Spellcast_Raise', 8],
  win: ['Cheer', 8],
};
const curves = {
  roll: [
    [0, -0.86, 0.39, 0.54],
    [0.21, -0.99, 0.44, 0.17],
    [0.5, -0.99, 0.38, 0.4],
    [0.84, -0.9, 0.3, 0.11],
    [1, -0.86, 0.39, 0.54],
  ],
  taunt: [
    [0, -0.86, 0.39, 0.54],
    [0.2, -0.87, 0.77, 0.43],
    [0.65, -0.75, 0.99, 0.38],
    [0.88, -0.92, 0.5, 0.54],
    [1, -0.86, 0.39, 0.54],
  ],
  win: [
    [0, -0.86, 0.39, 0.54],
    [0.18, -0.78, 0.72, -0.28],
    [0.56, -0.45, 1.05, -0.42],
    [0.74, -0.84, 0.72, -0.37],
    [1, -0.86, 0.39, 0.54],
  ],
};
function curve(arr, u) {
  const i = max(
      1,
      arr.findIndex((q) => q[0] >= u),
    ),
    a = arr[i - 1],
    b = arr[i];
  return a.slice(1).map((n, k) => n + (b[k + 1] - n) * ((u - a[0]) / (b[0] - a[0])));
}
function position(m, dir, pose, u) {
  const { obj, id, rack } = m;
  const action = poses[pose][0];
  let p = u;
  if (pose === 'swing')
    p = curve(
      [
        [0, 1],
        [0.16, 0.66],
        [0.32, 0.37],
        [0.5, 0.261],
        [0.7, 0.138],
        [0.81, 0.115],
        [1, 0],
      ],
      u,
    )[0];
  if (pose === 'smash')
    p = curve(
      [
        [0, 0],
        [0.28, 0.35],
        [0.43, 0.48],
        [0.55, 0.525],
        [0.68, 0.59],
        [0.8, 0.68],
        [1, 1],
      ],
      u,
    )[0];
  if (pose === 'roll')
    p = curve(
      [
        [0, 0],
        [0.24, 0.27],
        [0.77, 0.58],
        [1, 1],
      ],
      u,
    )[0];
  m.play(action, p);
  const sq = Math.sin(Math.PI * u),
    swell = sq * sq;
  let yaw = ang([24, 155, 70][dir]),
    pitch = ang([7, 18, 3][dir]);
  let center = new T.Matrix4();
  const bone = (name) => obj.getObjectByName(name),
    rot = (name, x, y, z) => {
      const node = bone(name);
      if (!node) throw new Error('missing ' + name);
      const q = node.parent.getWorldQuaternion(new T.Quaternion());
      node.quaternion.premultiply(
        q
          .clone()
          .invert()
          .multiply(new T.Quaternion().setFromEuler(new T.Euler(ang(x), ang(y), ang(z))))
          .multiply(q),
      );
      node.updateMatrixWorld(true);
    };
  // Set bone attitudes in world space. Each hand still follows the arm's real joint chain.
  const q0 = new T.Quaternion(),
    Yaxis = new T.Vector3(0, 1, 0);
  function world(n, q) {
    const o = bone(n);
    o.quaternion.copy(o.parent.getWorldQuaternion(q0).invert().multiply(q));
    o.updateMatrixWorld(true);
  }
  const vec = (a, x = 0) => new T.Vector3(x, Math.cos(ang(a)), Math.sin(ang(a))).normalize();
  const euler = (x, y = 0, z = 0) =>
    new T.Quaternion().setFromEuler(new T.Euler(ang(x), ang(y), ang(z), 'YXZ'));
  function aim(n, target) {
    const o = bone(n);
    const q = o.getWorldQuaternion(new T.Quaternion());
    const dir = Yaxis.clone().applyQuaternion(q);
    world(n, new T.Quaternion().setFromUnitVectors(dir, target.clone().normalize()).multiply(q));
  }
  function arm(s, a, b, x1, x2) {
    aim('upperarm' + s, vec(a, x1));
    aim('lowerarm' + s, vec(b, x2));
    aim('wrist' + s, vec(b, x2));
    aim('hand' + s, vec(b, x2));
  }
  function leg(s, a, b, stretch = 0, opening = 0) {
    const sign = s === 'r' ? -1 : 1;
    world('upperleg' + s, euler(180 - a, sign * 8, -sign * opening));
    world('lowerleg' + s, euler(180 - b, sign * 8, -sign * opening * 0.6));
    world('foot' + s, euler(136 + stretch, sign * 8, 0));
  }
  let d = curves[pose] ? curve(curves[pose], u) : null;
  if (pose === 'idle') {
    const s = Math.sin(TAU * u);
    bone('hips').position.y = 0.716 + 0.011 * s;
    world('hips', euler(0, -18));
    world('spine', euler(7, -12, 1));
    world('chest', euler(10, -17 + 5 * s, 3));
    world('head', euler(-6 + 2 * s, 4, -4));
    leg('l', 32, -6, 0, 17);
    leg('r', -3, -23, 6, 16);
    arm('r', 191 + 3 * s, 107 - 5 * s, -0.46, -0.44);
    arm('l', 153 + 4 * s, 88 + 6 * s, 0.64, -0.34);
    d = dir === 2 ? [-0.25, 0.28 + 0.09 * s, 0.89] : [-0.71, 0.43 + 0.113 * s, 0.53];
  }
  if (pose === 'run') {
    const r = TAU * u,
      s = Math.sin(r),
      k = Math.cos(r);
    bone('hips').position.y = 0.702 - 0.048 * Math.cos(2 * r);
    world('hips', euler(6, 20 * s));
    world('spine', euler(16, 0, 4 * k));
    world('chest', euler(27, -27 * s, 5 * k));
    world('head', euler(-2, 3, 1));
    leg('r', 14 + 49 * s, -42 + 42 * s - 30 * k, 24 - 25 * s, 7);
    leg('l', 14 - 49 * s, -42 - 42 * s + 30 * k, 24 + 25 * s, 7);
    arm('l', 171 - 55 * s, 98 - 49 * s, 0.28, -0.12);
    arm('r', 192 + 32 * s, 133 + 47 * s, -0.43, -0.17);
    d = [-0.64, 0.32 + 0.2 * k, 0.46 - 0.79 * s];
  }
  if (pose === 'swing') {
    const [tw, tilt, reach, arc, lift, angle, bend] = curve(
      [
        [0, -19, 9, 0, -68, 0.82, 182, 110],
        [0.15, -48, 14, -0.07, -126, 0.32, 210, 158],
        [0.28, -68, 17, -0.09, -167, -0.1, 218, 204],
        [0.38, -45, 19, -0.047, -110, -0.24, 165, 138],
        [0.48, 5, 18, 0.11, -27, 0.16, 133, 98],
        [0.55, 35, 15, 0.14, 16, 0.42, 120, 85],
        [0.68, 62, 12, 0.17, 75, 0.72, 101, 29],
        [0.81, 47, 10, 0.126, 84, 0.87, 124, 26],
        [0.92, 10, 10, 0.06, 16, 1, 149, 63],
        [1, -19, 9, 0, -68, 0.82, 182, 110],
      ],
      u,
    );
    bone('hips').position.set(0, 0.734 - 0.077 * swell, reach);
    world('hips', euler(0, tw * 0.51));
    world('spine', euler(tilt * 0.43, tw * 0.74));
    world('chest', euler(tilt, tw, 8 * sq));
    world('head', euler(-3, tw * 0.26, -3 * sq));
    leg('l', 24 + 25 * sq, -7, 0, 15);
    leg('r', -5 - 13 * sq, -15 - 24 * sq, 7 * sq, 14);
    const cross = curve(
      [
        [0, -0.53],
        [0.28, -1.3],
        [0.4, -1.41],
        [0.48, -0.63],
        [0.6, 0.73],
        [0.72, 1.41],
        [1, -0.48],
      ],
      u,
    )[0];
    arm('r', angle, bend, cross, cross * 0.64);
    arm('l', 150 + 69 * sq, 90 + 56 * sq, 0.45 + 0.41 * sq, -0.24 + 0.96 * sq);
    d = [Math.sin(ang(arc)), lift, Math.cos(ang(arc))];
  }
  if (pose === 'smash') {
    // Wind-up, shoulder rotation, high extension and a long cross-court finish.
    const [tilt, tw, roll, look, y, z] = curve(
      [
        [0, 11, -15, 0, -6, 0.743, 0],
        [0.12, 28, -35, 5, -30, 0.602, -0.08],
        [0.22, 3, -55, 7, -39, 0.7, -0.11],
        [0.33, -32, -68, 11, -32, 0.79, -0.1],
        [0.43, -24, -54, 4, -28, 0.82, -0.03],
        [0.5, -11, -18, -8, -25, 0.84, 0.046],
        [0.55, 8, 5, -10, -17, 0.84, 0.14],
        [0.6, 23, 41, -14, -5, 0.807, 0.15],
        [0.69, 44, 62, 3, 23, 0.737, 0.216],
        [0.79, 47, 49, 8, 31, 0.67, 0.205],
        [0.9, 33, 11, 2, 17, 0.596, 0.12],
        [1, 10, -15, 0, -3, 0.743, 0],
      ],
      u,
    );
    bone('hips').position.set(0, y, z);
    world('hips', euler(tilt * 0.24, tw * 0.53, roll * 0.28));
    world('spine', euler(tilt * 0.63, tw * 0.81, roll * 0.68));
    world('chest', euler(tilt, tw, roll));
    world('head', euler(look < 0 ? look * 0.39 : look * 0.72, tw * 0.29 - 7 * sq, roll * 0.46));
    const [a, b, r, r1, r2, rx] = curve(
      [
        [0, -168, -244, -292, -0.59, -0.49, -0.68],
        [0.12, -130, -162, -110, -0.33, -0.49, -0.55],
        [0.23, -107, -68, -96, -0.68, -0.36, -0.32],
        [0.33, -86, -6, -78, -0.85, -0.45, -0.46],
        [0.42, -79, -4, -104, -1, -0.37, -0.48],
        [0.47, -50, -22, -79, -0.91, -0.29, -0.38],
        [0.5, -18, -11, -46, -0.74, -0.25, -0.32],
        [0.55, -10, 16, 53, -0.75, -0.2, -0.12],
        [0.6, 65, 61, 81, -0.14, 0.09, 0.04],
        [0.65, 104, 102, 124, 0.26, 0.45, 0.68],
        [0.71, 111, 124, 139, 0.52, 1.2, 1.81],
        [0.79, 127, 119, 177, 0.83, 1.11, 2.4],
        [0.9, 161, 113, 106, 0.11, -0.52, 0.23],
        [1, 192, 114, 67, -0.46, -0.44, -0.63],
      ],
      u,
    );
    arm('r', a, b, r1, r2);
    d = vec(r, rx).toArray();
    const [l1, l2, l3, l4] = curve(
      [
        [0, 154, 89, 0.58, -0.38],
        [0.12, 118, 72, 0.43, -0.24],
        [0.23, 53, 19, 0.35, 0.03],
        [0.34, 34, 16, 0.27, 0.01],
        [0.46, 74, 51, 0.55, 0.28],
        [0.55, 146, 93, 0.75, -0.49],
        [0.65, 221, 143, 0.73, 0.39],
        [0.76, 255, 211, 0.66, 0.58],
        [0.92, 198, 144, 0.46, 0.31],
        [1, 153, 91, 0.54, -0.34],
      ],
      u,
    );
    arm('l', l1, l2, l3, l4);
    const [rA, rB, lA, lB] = curve(
      [
        [0, -2, -20, 25, -3],
        [0.12, 27, -44, 64, -13],
        [0.22, -4, -49, 48, -4],
        [0.33, -32, -100, 69, 17],
        [0.43, -41, -117, 78, 19],
        [0.5, -36, -105, 68, 23],
        [0.55, -22, -88, 53, 22],
        [0.61, 21, -48, 21, 7],
        [0.7, 65, 9, -21, -58],
        [0.79, 59, 14, -28, -71],
        [0.9, 56, -9, 11, -55],
        [1, 25, -3, -2, -20],
      ],
      u,
    );
    const tuck = dir === 2 ? Math.sin(Math.PI * u) ** 4 : 0;
    leg('r', rA + 9 * tuck, rB - 3 * tuck, max(0, 26 * sq - rB * 0.45), 13);
    leg('l', lA - 15 * tuck, lB - 15 * tuck, max(0, 18 * sq - lB * 0.46), 14);
    if (dir === 2) {
      yaw = ang(
        curve(
          [
            [0, 66],
            [0.19, 58],
            [0.31, 50],
            [0.42, 46],
            [0.5, 53],
            [0.55, 65],
            [0.62, 82],
            [0.73, 86],
            [0.9, 77],
            [1, 68],
          ],
          u,
        )[0],
      );
      pitch = ang(-3);
    }
  }
  if (pose === 'roll') {
    rot('chest', 31 * sq, 0, 0);
    rot('head', 17 * sq, 0, 0);
    rot('upperlegr', -57 * sq, 0, -6 * sq);
    rot('upperlegl', -63 * sq, 0, 6 * sq);
    rot('lowerlegr', 88 * sq, 0, 0);
    rot('lowerlegl', 91 * sq, 0, 0);
    const pi = obj.getObjectByName('hips').getWorldPosition(new T.Vector3());
    const f = u * u * (3 - 2 * u);
    center
      .makeTranslation(0, 1, 0)
      .multiply(new T.Matrix4().makeRotationX(f * TAU))
      .multiply(new T.Matrix4().makeTranslation(-pi.x, -1 - (pi.y - 0.41) * sq, -pi.z - 0.15 * sq));
  }
  if (pose === 'win') {
    rot('upperarmr', -18 * sq, 0, 22 * sq);
    rot('upperarml', -18 * sq, 0, -22 * sq);
  }
  if (pose === 'taunt') rot('upperarmr', 0, 0, 28 * sq);
  const axis = new T.Vector3(...d).normalize();
  const contact = pose === 'swing' ? swell * 0.47 : pose === 'smash' ? swell * 0.19 : 0.18;
  const toward = new T.Vector3(-Math.sin(yaw), 0.18, Math.cos(yaw)).lerp(
    new T.Vector3(-0.44, 0.02, 1),
    contact,
  );
  const side = new T.Vector3().crossVectors(axis, toward).normalize();
  const normal = new T.Vector3().crossVectors(side, axis).normalize();
  const parentQ = rack.parent.getWorldQuaternion(new T.Quaternion());
  rack.quaternion.copy(
    parentQ
      .invert()
      .multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side, axis, normal))),
  );
  obj.userData.drape?.(pose, u);
  obj.userData.expression?.(pose, u);
  obj.updateMatrixWorld(true);
  // Match the illustrated proportions but keep the foot pivots fixed.
  const scale = 0.879;
  return new T.Matrix4()
    .makeScale(scale, scale, scale)
    .multiply(new T.Matrix4().makeRotationX(pitch))
    .multiply(new T.Matrix4().makeRotationY(yaw))
    .multiply(center);
}

// Rasterize in an orthographic view. Per-face lighting, a depth buffer and
// one-pixel silhouettes keep the same visual language in the close-up.
function draw(m, dir, pose, phase) {
  const { obj, id } = m;
  const rotation = position(m, dir, pose, phase);
  const tip = new T.Vector3(0, 0.86, 0).applyMatrix4(m.rack.matrixWorld).applyMatrix4(rotation);
  const pixels = Buffer.alloc(w * h * 4),
    zbuff = new Float32Array(w * h).fill(-1e4);
  const skin = new T.Vector3();
  let bounds = [1e3, 1e3, 0, 0];
  const neck = obj.getObjectByName('head');
  const cel = pose === 'smash' && dir === 2;
  if (cel) neck.visible = false;
  obj.traverseVisible((o) => {
    if (!o.isMesh) return;
    const g = o.geometry,
      idx = g.index?.array,
      pos = g.attributes.position,
      cm = o.material.color;
    const hex = cm.getHex(),
      rr = hex >> 16,
      gg = (hex >> 8) & 255,
      bb = hex & 255;
    const glow = o.userData.glow;
    const mat = new T.Matrix4().multiplyMatrices(rotation, o.matrixWorld);
    const coords = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      if (o.isSkinnedMesh) o.getVertexPosition(i, skin);
      else skin.fromBufferAttribute(pos, i);
      skin.applyMatrix4(mat);
      coords[3 * i] = x0 + unit * skin.x;
      coords[3 * i + 1] = y0 - unit * skin.y;
      coords[3 * i + 2] = unit * skin.z;
    }
    for (let j = 0; j < (idx?.length || pos.count); j += 3) {
      const A = idx ? idx[j] : j,
        B = idx ? idx[j + 1] : j + 1,
        C = idx ? idx[j + 2] : j + 2,
        a = A * 3,
        b = B * 3,
        c = C * 3;
      const ax = coords[a],
        ay = coords[a + 1],
        az = coords[a + 2],
        bx = coords[b],
        by = coords[b + 1],
        bz = coords[b + 2],
        cx = coords[c],
        cy = coords[c + 1],
        cz = coords[c + 2];
      const ux = bx - ax,
        uy = by - ay,
        uz = bz - az,
        vx = cx - ax,
        vy = cy - ay,
        vz = cz - az,
        den = ux * vy - uy * vx;
      if (abs(den) < 1e-4) continue;
      const top = max(0, ceil(min(ay, by, cy))),
        bottom = min(h - 1, floor(max(ay, by, cy))),
        left = max(0, ceil(min(ax, bx, cx))),
        right = min(w - 1, floor(max(ax, bx, cx)));
      if (left > right || top > bottom) continue;
      const nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = den;
      const light =
        ((-0.495 * nx - 0.79 * ny + 0.355 * nz) * Math.sign(nz)) / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const v = glow
        ? 1.08
        : o.userData.skin
          ? light > 0.18
            ? 1.045
            : light > -0.33
              ? 0.955
              : 0.843
          : light > 0.8
            ? 1.29
            : light > 0.5
              ? 1.1
              : light > -0.15
                ? 0.94
                : light > -0.58
                  ? 0.75
                  : 0.57;
      const q = (n) => min(255, max(0, round(n / 5) * 5));
      // Two warm key shades and a cool reflected rim on backlit facets.
      const rim = !glow && !o.userData.skin && light < -0.63 ? 1 : 0;
      const color =
        ((q(rr * v + 6 + rim * 11) << 24) |
          (q(gg * v + 2 + rim * 12) << 16) |
          (q(bb * (0.17 + v * 0.78) + 7 + rim * 27) << 8) |
          255) >>>
        0;
      const dx = vy / den,
        dy = -vx / den,
        ex = -uy / den,
        ey = ux / den;
      for (let y = top; y <= bottom; y++) {
        let u = (left - ax) * dx + (y - ay) * dy,
          v = (left - ax) * ex + (y - ay) * ey;
        for (let x = left; x <= right; x++, u += dx, v += ex) {
          if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
          const z = az + u * uz + v * vz,
            off = x + y * w;
          if (z <= zbuff[off]) continue;
          zbuff[off] = z;
          fill(pixels, x, y, color);
        }
      }
    }
  });
  if (cel) {
    // Rake light over the costume and jewellery facing the ball.
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const off = y * w + x,
          z = zbuff[off];
        if (z < -999) continue;
        const lit = Math.max(z - zbuff[off - w], z - zbuff[off + 1]);
        const fill = Math.max(z - zbuff[off + w], z - zbuff[off - 1]);
        const idx = 4 * off;
        if (lit > unit * 0.03) {
          pixels[idx] = min(255, round(pixels[idx] * 0.62 + 105));
          pixels[idx + 1] = min(255, round(pixels[idx + 1] * 0.67 + 73));
          pixels[idx + 2] = min(255, round(pixels[idx + 2] * 0.7 + 50));
        } else if (fill > unit * 0.065) {
          pixels[idx] = min(255, round(pixels[idx] * 0.85 + 26));
          pixels[idx + 1] = min(255, round(pixels[idx + 1] * 0.81 + 21));
          pixels[idx + 2] = min(255, round(pixels[idx + 2] * 0.85 + 50));
        }
      }
    neck.visible = true;
    drawFace({
      faces: m.faces,
      phase,
      neck: neck.getWorldPosition(new T.Vector3()).applyMatrix4(rotation),
      unit,
      pixels,
      zbuff,
      w,
      h,
      x0,
      y0,
    });
  }
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const off = y * w + x,
        z = zbuff[off];
      if (z < -999) {
        if (max(zbuff[off - w], zbuff[off + w], zbuff[off - 1], zbuff[off + 1]) > -999)
          fill(pixels, x, y, 0x241333ff);
      } else {
        if (
          zbuff[off + w] > z + unit * 0.068 ||
          zbuff[off - 1] > z + unit * 0.067 ||
          zbuff[off + 1] > z + unit * 0.067 ||
          zbuff[off - w] > z + unit * 0.068
        ) {
          const idx = off * 4;
          pixels[idx] = round(pixels[idx] * 0.45 + 10);
          pixels[idx + 1] = round(pixels[idx + 1] * 0.41 + 6);
          pixels[idx + 2] = round(pixels[idx + 2] * 0.59 + 18);
        }
        bounds[0] = min(x, bounds[0]);
        bounds[1] = min(y, bounds[1]);
        bounds[2] = max(x, bounds[2]);
        bounds[3] = max(y, bounds[3]);
      }
    }
  return { pixels, bounds, tip: [round(unit * tip.x), round(-unit * tip.y)] };
}

const out = 'build/';
const ranges = {};
let stride = 0;
for (const [name, [clip, len]] of Object.entries(poses)) {
  ranges[name] = [stride, len, ['idle', 'run'].includes(name) ? 1 : 0];
  stride += len;
}
async function exportAtlas(id) {
  const m = await model(id);
  m.faces = await readFaces(id);
  const list = [];
  for (let d = 0; d < 3; d++)
    for (const [pose, [_clip, len]] of Object.entries(poses))
      for (let i = 0; i < len; i++) {
        // The close-up camera is used exclusively for the overhead strike.
        if (d === 2 && pose !== 'smash') continue;
        unit = 62;
        if (d === 0 && pose === 'idle') unit = 88;
        if (d === 2) unit = 196;
        const p = i / (len - (ranges[pose][2] ? 0 : 1));
        const f = draw(m, d, pose, p);
        const [l, t, r, b] = f.bounds;
        if (l <= 2 || t <= 2 || b >= h - 2 || r >= w - 2) throw Error([m.n, pose, d, p, f.bounds].join('.'));
        const anchor =
          pose === 'roll' ? b + 1 : pose === 'idle' ? b + 1 : y0 + round((d === 1 ? 0.055 : 0.035) * unit);
        const height = round(1.93 * unit);
        const tw = r - l + 3,
          th = b - t + 3;
        const crop = Buffer.alloc(tw * th * 4);
        for (let j = 0; j < th; j++) {
          const at = ((t - 1 + j) * w + l - 1) * 4;
          f.pixels.copy(crop, j * tw * 4, at, at + tw * 4);
        }
        list.push({
          num: list.length,
          d,
          pose,
          i,
          l: l - 1,
          t: t - 1,
          w: r - l + 3,
          h: b - t + 3,
          anchor,
          height,
          texture: crop,
          tip: f.tip,
        });
      }
  const height = list[0].height;
  // Pack static WebP sheets using height-sorted shelves.
  const sorted = list.slice().sort((a, b) => b.h - a.h),
    W = 1830;
  let rowX = 1,
    rowY = 1,
    H = 1;
  for (const f of sorted) {
    if (rowX + f.w + 1 > W) {
      rowX = 1;
      rowY = H;
    }
    f.x = rowX;
    f.y = rowY;
    rowX += f.w + 2;
    H = max(H, rowY + f.h + 2);
  }
  const data = Buffer.alloc(W * H * 4);
  for (const f of list)
    for (let y = 0; y < f.h; y++) {
      const index = y * f.w * 4;
      f.texture.copy(data, ((f.y + y) * W + f.x) * 4, index, index + f.w * 4);
    }
  const pal = await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .png({ palette: true, dither: 0, effort: 3 })
    .toBuffer();
  const info = await sharp(pal)
    .webp({ lossless: true, effort: 5 })
    .toFile(out + 'assets/hero' + id + '.webp');
  const meta = list.map((f) => [
    f.x,
    f.y,
    f.w,
    f.h,
    f.l - x0,
    f.t - f.anchor,
    f.tip[0],
    f.tip[1] + y0 - f.anchor,
    f.height,
  ]);
  console.log(nominalLabel(id), info.size, 'bytes');
  return { height, meta };
}
function nominalLabel(id) {
  return 'hero' + id + ' (' + names[id] + ')';
}
function emit(meta) {
  const code = fs
    .readFileSync('runtime.js', 'utf8')
    .replace('__poses__', JSON.stringify(ranges))
    .replace('__counts__', stride)
    .replace('__heights__', JSON.stringify(meta.map((m) => m.height)))
    .replace('__frames__', '[\n' + meta.map((m) => '    ' + JSON.stringify(m.meta)).join(',\n') + '\n  ]');
  fs.writeFileSync(out + 'heroes.js', code);
}

async function main() {
  T = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  loader = new GLTFLoader();
  fs.mkdirSync(out + 'assets', { recursive: true });
  require('./transfer.cjs');
  const atlas = [];
  for (let id = 0; id < names.length; id++) atlas.push(await exportAtlas(id));
  emit(atlas);
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
