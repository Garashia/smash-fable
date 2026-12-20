// Custom articulated costumes designed for the retargeted Adventurers rig.
// The export tool builds the models here; none of this logic runs in a match.
module.exports = function (T, id, obj) {
  const bone = (name) => obj.getObjectByName(name);
  const { PI, cos, sin, abs, pow } = Math,
    TAU = PI * 2;
  const chest = bone('chest'),
    spine = bone('spine'),
    hips = bone('hips');
  const witch = id === 0,
    knight = id === 1,
    scout = id === 2,
    bear = id === 3,
    archer = id === 4,
    priest = id === 5,
    deadKnight = id === 6,
    rogue = id === 7;
  const undead = id >= 5,
    steel = knight || deadKnight,
    small = witch || scout;
  const ink = 0x231726,
    sole = 0x291928,
    gold = 0xf4ac3b,
    shine = 0xffe79b,
    brass = 0xa05a25;
  const iron = deadKnight ? 0x655969 : 0x98b7df,
    silver = deadKnight ? 0xad99a1 : 0xcde4fc;
  const skin = undead ? 0xffedc3 : bear ? 0xca7748 : archer ? 0xe8a06c : 0xffb68d;
  const light = undead ? 0xe6d8b5 : 0xffe9ce,
    hide = 0x6d3827,
    choc = 0x402336;
  const base = [0x552299, 0x2043a4, 0x248552, 0xb72624, 0x0089b2, 0xbd1633, 0x872128, 0x952145][id];
  const bright = [0x9a4cdc, 0x5185ff, 0x81bf49, 0xf26d30, 0x21ccf4, 0xff3948, 0xd63425, 0xc03559][id];
  const dark = [0x2c184e, 0x19275d, 0x154338, 0x632828, 0x143d74, 0x661531, 0x35162c, 0x3c1335][id];
  const cloth = [0x351964, 0x23284d, 0x433036, 0x432934, 0x193762, 0x35132e, 0x302338, 0x24203a][id];
  const jewel = [0x38f9fc, 0xff4740, 0xc8fa51, 0xffcf56, 0x66faff, 0xffac3f, 0xff571c, 0x3df9df][id];
  const cape = [base, 0xca1827, base, base, base, base, base, base][id];
  const seam = knight ? 0xff5040 : bright,
    fold = knight ? 0x811632 : dark;
  const mats = new Map(),
    round = new T.SphereGeometry(1, 9, 6),
    ice = new T.OctahedronGeometry(1),
    block = new T.BoxGeometry(2, 2, 2);
  const part = (p, g, c, x = 0, y = 0, z = 0) => {
    if (!mats.has(c)) mats.set(c, new T.MeshBasicMaterial({ color: c }));
    const o = new T.Mesh(g, mats.get(c));
    o.position.set(x, y, z);
    p.add(o);
    return o;
  };
  function solid(p, c, x, y, z, w, h, d, g = round) {
    const o = part(p, g, c, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function rod(p, c, a, b, r, r2 = r, n = 7) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      v = B.clone().sub(A);
    const o = part(p, new T.CylinderGeometry(r2, r, v.length(), n), c);
    o.position.lerpVectors(A, B, 0.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    return o;
  }
  function geom(p, c, verts, index) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    g.setIndex(index);
    return part(p, g, c);
  }
  // Faceted profile, elliptical by default. Rings: y, half-width, half-depth, forward offset.
  function form(p, c, rings, n = 12, wave = 0) {
    const v = [],
      i = [];
    for (let k = 0; k < rings.length; k++) {
      let [y, x, z = x, offset = 0] = rings[k];
      for (let j = 0; j < n; j++) {
        let a = (TAU * j) / n,
          w = j % 2 ? 1 - wave : 1;
        v.push(x * sin(a) * w, y, offset + z * cos(a) * w);
        if (k) {
          let l = k * n + j,
            r = k * n + ((j + 1) % n);
          i.push(l, r, r - n, l, r - n, l - n);
        }
      }
    }
    const last = v.length / 3 - n;
    for (let j = 1; j < n - 1; j++) i.push(0, j, j + 1, last, last + j + 1, last + j);
    return geom(p, c, v, i);
  }
  function band(p, c, y, h, w, d = w, n = 12) {
    return form(
      p,
      c,
      [
        [y - h * 0.5, w, d],
        [y + h * 0.5, w, d],
      ],
      n,
    );
  }
  function crest(p, x, y, z, r, color, glow = false) {
    solid(p, brass, x, y, z, r * 1.24, r * 1.62, r * 0.67, ice);
    solid(p, shine, x, y, z + r * 0.22, r * 1.12, r * 1.4, r * 0.63, ice);
    const stone = solid(p, color, x, y, z + r * 0.46, r * 0.8, r, r * 0.68, ice);
    stone.userData.glow = glow;
  }
  function braid(p, c, a, b, w, d) {
    let A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      v = B.clone().sub(A);
    const o = solid(p, c, 0, 0, 0, v.length() * 0.5, w, d, block);
    o.position.lerpVectors(A, B, 0.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), v.normalize());
    return o;
  }
  function fur(p, y, w, d, size) {
    for (let j = 0; j < 15; j++) {
      let a = (j * TAU) / 15,
        x = w * sin(a),
        z = d * cos(a),
        s = size * (0.84 + 0.18 * sin(j * 2));
      let c = j % 3 === 1 ? 0xdec09a : j % 3 === 2 ? 0xfff4dc : 0xf6dfb5;
      if (deadKnight) c = j % 3 === 1 ? 0x4c3441 : j % 3 === 2 ? 0x837273 : 0x644b57;
      const o = solid(p, c, x, y - 0.044 * cos(a), z, s * 0.89, s * 1.41, s * 0.92, ice);
      o.rotation.z = sin(a) * 1.04;
      o.rotation.x = -cos(a) * 0.85;
    }
  }

  // Doublets, plate, robes and belts.
  const W = bear ? 0.263 : steel ? 0.228 : small ? 0.181 : 0.196,
    D = bear ? 0.165 : steel ? 0.147 : 0.129;
  const mid = bear ? 0.187 : small ? 0.128 : 0.151;
  solid(hips, cloth, 0, 0.094, -0.006, mid + 0.04, 0.128, 0.141);
  form(spine, bear ? skin : witch ? 0x25132f : scout ? hide : cloth, [
    [-0.062, mid + 0.034, 0.131],
    [0.048, mid + 0.022, 0.127],
    [0.147, mid, 0.115],
    [0.271, mid + 0.03, 0.118],
  ]);
  form(chest, bear ? skin : steel ? iron : scout ? light : archer ? 0xf4e0bd : witch ? base : cloth, [
    [-0.194, mid - 0.013, 0.108],
    [-0.108, mid + 0.016, D - 0.025],
    [0.035, W, D, 0.005],
    [0.126, W * 0.995, D * 0.95, 0.002],
    [0.212, W * 0.55, 0.091],
  ]);
  band(chest, skin, 0.235, 0.158, 0.085, 0.084);
  if (bear) {
    for (const s of [-1, 1]) {
      solid(chest, 0xd88754, s * 0.093, 0.065, 0.109, 0.119, 0.092, 0.077);
      solid(chest, skin, s * 0.064, -0.069, 0.107, 0.075, 0.071, 0.041);
      solid(chest, skin, s * 0.057, -0.158, 0.1, 0.063, 0.05, 0.036);
    }
    fur(chest, 0.182, 0.226, 0.124, 0.107);
  }
  if (deadKnight) fur(chest, 0.185, 0.224, 0.138, 0.096);
  if (steel) {
    for (const s of [-1, 1]) {
      solid(chest, silver, s * 0.081, 0.038, 0.083, 0.118, 0.115, 0.091);
      braid(chest, gold, [0, -0.059, 0.162], [s * 0.191, 0.04, 0.129], 0.017, 0.014);
      braid(chest, iron, [s * 0.018, -0.075, 0.148], [s * 0.168, -0.001, 0.114], 0.019, 0.016);
    }
    form(chest, iron, [
      [-0.183, 0.165, 0.128],
      [-0.121, 0.184, 0.14],
      [-0.082, 0.168, 0.132],
    ]);
    band(chest, gold, -0.158, 0.021, 0.177, 0.137);
    crest(chest, 0, 0.048, 0.177, 0.054, jewel, true);
  }
  if (witch || scout || priest) {
    for (const s of [-1, 1]) {
      braid(chest, witch ? dark : base, [0, -0.045, 0.134], [s * 0.152, 0.174, 0.09], 0.047, 0.023);
      braid(chest, gold, [0, -0.051, 0.154], [s * 0.143, 0.119, 0.133], 0.014, 0.012);
      braid(spine, brass, [s * 0.1, 0.061, 0.108], [s * 0.077, 0.23, 0.115], 0.014, 0.011);
    }
    for (let j = 0; j < 3; j++)
      solid(spine, shine, 0, 0.126 + 0.051 * j, 0.129, 0.016, 0.016, 0.012, ice);
  }
  if (scout || archer || bear || rogue) {
    const c = rogue ? 0x453041 : 0x65312a;
    for (const side of rogue ? [-1, 1] : [1]) {
      const start = [-side * W * 0.81, 0.153, D * 0.81],
        end = [side * mid * 0.79, -0.197, 0.146];
      braid(chest, c, start, end, bear ? 0.054 : 0.044, bear ? 0.068 : 0.039);
      const z = bear ? 0.21 : 0.178;
      braid(chest, gold, [-side * 0.086, 0.026, z], [-side * 0.014, 0.085, z], 0.018, 0.012);
      solid(chest, brass, -side * 0.05, 0.056, z + 0.01, 0.022, 0.018, 0.012);
    }
  }
  if (undead && !deadKnight) {
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        let y = -0.043 - j * 0.052;
        braid(
          chest,
          0xc7a47b,
          [s * 0.022, y, 0.147],
          [s * (0.159 - j * 0.016), y + 0.042, 0.094],
          0.012,
          0.011,
        );
      }
  }
  // Their respective collar and scarf knots.
  if (!bear && !deadKnight) {
    form(chest, fold, [
      [0.133, 0.181, 0.145],
      [0.2, 0.228, 0.179],
      [0.257, 0.139, 0.119],
    ]);
    const c = solid(chest, cape, 0, 0.195, 0.021, 0.217, 0.074, 0.181);
    c.rotation.z = -0.155;
    solid(chest, seam, 0.01, 0.224, 0.091, 0.171, 0.039, 0.115).rotation.z = 0.14;
    crest(chest, -0.032, 0.136, 0.186, 0.047, jewel, true);
  }
  const beltW = mid + 0.048,
    beltD = 0.155;
  band(spine, ink, 0.048, 0.104, beltW, beltD);
  band(spine, bear || archer || scout ? hide : fold, 0.048, 0.066, beltW + 0.004, beltD + 0.004);
  for (const y of [0.009, 0.086]) band(spine, gold, y, 0.016, beltW + 0.006, beltD + 0.006);
  solid(spine, gold, 0, 0.044, 0.17, 0.064, 0.051, 0.019, block);
  solid(spine, choc, 0, 0.044, 0.194, 0.038, 0.033, 0.01, block);
  solid(spine, jewel, 0, 0.044, 0.208, 0.023, 0.03, 0.01, ice).userData.glow = true;
  for (const s of [-1, 1]) {
    solid(spine, shine, s * 0.109, 0.045, 0.141, 0.018, 0.019, 0.01, ice);
    if (scout || archer || rogue || bear) {
      solid(spine, choc, s * beltW, -0.012, 0.042, 0.058, 0.076, 0.064, block);
      solid(spine, hide, s * beltW, 0.018, 0.062, 0.062, 0.044, 0.061, block);
      solid(spine, gold, s * beltW, 0.003, 0.128, 0.015, 0.017, 0.01);
    }
  }
  // Skirt hems or tabard; folds have a separate inset trim.
  if (witch || scout || priest) {
    const low = witch ? -0.121 : scout ? -0.084 : -0.23,
      r = priest ? 0.318 : 0.295;
    const skirtColor = witch ? 0x6121a2 : base;
    form(
      hips,
      skirtColor,
      [
        [low, r, r * 0.78],
        [low + 0.079, r - 0.031, r * 0.71],
        [0.16, 0.196, 0.159],
      ],
      24,
      0.099,
    );
    form(
      hips,
      gold,
      [
        [low + 0.009, r + 0.004, r * 0.8],
        [low + 0.036, r - 0.005, r * 0.777],
      ],
      24,
      0.099,
    );
    form(
      hips,
      witch ? 0xf3d8ff : priest ? fold : light,
      [
        [low - 0.03, r + 0.007, r * 0.78],
        [low - 0.007, r + 0.012, r * 0.791],
      ],
      24,
      0.115,
    );
    for (const s of [-1, 1]) {
      braid(hips, seam, [s * 0.076, 0.16, 0.14], [s * 0.148, low + 0.033, 0.203], 0.016, 0.014);
      gemHem(s, low, r);
    }
    function gemHem(s, y, r) {
      solid(hips, gold, s * 0.14, y + 0.065, r * 0.72, 0.024, 0.04, 0.018, ice);
    }
  } else {
    const c = steel ? iron : bear ? hide : cloth;
    form(
      hips,
      c,
      [
        [0, beltW + 0.041, 0.176],
        [0.108, beltW + 0.03, 0.159],
        [0.157, beltW, 0.141],
      ],
      16,
      0.09,
    );
    band(hips, steel ? gold : brass, 0.014, 0.023, beltW + 0.05, 0.18);
    const z = 0.196,
      tip = steel ? -0.23 : -0.143;
    const tab = (c, a, b, d) =>
      geom(
        hips,
        c,
        [
          -a,
          0.152,
          d,
          a,
          0.152,
          d,
          a * 0.955,
          b + 0.07,
          d + 0.025,
          0,
          b,
          d + 0.05,
          -a * 0.95,
          b + 0.07,
          d + 0.025,
        ],
        [0, 1, 2, 0, 2, 3, 0, 3, 4],
      );
    tab(gold, 0.117, tip, z);
    tab(base, 0.094, tip + 0.031, z + 0.009);
    crest(hips, 0, tip + 0.135, z + 0.045, 0.032, jewel);
    if (bear) fur(hips, -0.015, 0.216, 0.141, 0.06);
  }
  for (const s of [-1, 1]) {
    const suffix = s < 0 ? 'r' : 'l';
    const upper = bone('upperarm' + suffix),
      elbow = bone('lowerarm' + suffix),
      wrist = bone('wrist' + suffix),
      hand = bone('hand' + suffix);
    const thigh = bone('upperleg' + suffix),
      shin = bone('lowerleg' + suffix),
      foot = bone('foot' + suffix);
    const R = bear ? 0.11 : steel ? 0.092 : small ? 0.066 : 0.078;
    const arm = steel ? cloth : bear || scout || rogue ? skin : archer ? light : base;
    solid(upper, arm, 0, 0.025, 0, R + 0.017, R + 0.027, R + 0.018);
    form(
      upper,
      arm,
      [
        [-0.025, R],
        [0.14, R + 0.018],
        [0.234, R - 0.005],
        [0.281, R * 0.8],
      ],
      8,
    );
    solid(elbow, undead ? skin : steel ? iron : arm, 0, 0.003, 0, R * 0.81, R * 0.95, R * 0.81);
    if (steel || archer) {
      const a = archer ? 0.122 : deadKnight ? 0.163 : 0.145;
      solid(upper, archer ? 0xb9ad98 : iron, 0, 0.032, 0, a, a * 1.06, a);
      form(
        upper,
        archer ? light : silver,
        [
          [-0.082, a * 0.62],
          [-0.02, a + 0.012],
          [0.093, a + 0.007],
          [0.134, a],
        ],
        9,
      );
      band(upper, gold, 0.112, 0.033, a + 0.014, a + 0.014, 9);
      form(
        upper,
        archer ? hide : iron,
        [
          [0.13, a - 0.022],
          [0.177, a - 0.014],
        ],
        9,
      );
      band(upper, brass, 0.163, 0.024, a - 0.009, a - 0.009, 9);
      if (deadKnight) {
        for (let j = -1; j <= 1; j++)
          rod(
            upper,
            silver,
            [j * 0.088, 0.043, 0.094],
            [j * 0.155, 0.125, 0.238 - abs(j) * 0.034],
            0.055,
            0.002,
            5,
          );
      }
    } else if (bear) {
      band(upper, hide, 0.153, 0.128, 0.124, 0.124, 10);
      for (const y of [0.092, 0.214]) band(upper, gold, y, 0.024, 0.13);
      for (let j = 0; j < 6; j++)
        solid(
          upper,
          shine,
          sin((TAU * j) / 6) * 0.126,
          0.15,
          cos((TAU * j) / 6) * 0.126,
          0.023,
          0.042,
          0.027,
          ice,
        );
    } else {
      const r = witch ? 0.117 : scout ? 0.097 : 0.115;
      solid(upper, base, 0, 0.061, 0, r, 0.124, r);
      band(upper, fold, 0.147, 0.039, r * 0.79);
      band(upper, gold, 0.162, 0.024, r * 0.812);
      band(upper, shine, 0.031, 0.018, r + 0.002);
    }
    const wristC = steel ? iron : witch || priest ? base : rogue ? 0x432039 : hide;
    form(
      elbow,
      undead ? skin : arm,
      [
        [-0.005, R * 0.65],
        [0.091, R * 0.83],
        [0.25, R * 0.64],
      ],
      8,
    );
    const w = bear ? 0.109 : steel ? 0.102 : 0.084;
    form(
      elbow,
      wristC,
      [
        [0.059, w],
        [0.118, w + 0.008],
        [0.205, w - 0.011],
        [0.261, w - 0.016],
      ],
      9,
    );
    band(elbow, steel ? silver : bright, 0.105, 0.047, w + 0.011);
    band(elbow, gold, 0.071, 0.021, w + 0.013);
    band(elbow, gold, 0.232, 0.024, w - 0.003);
    if (bear) fur(elbow, 0.083, 0.08, 0.073, 0.047);
    if (witch || priest) {
      form(
        elbow,
        fold,
        [
          [0.187, 0.089],
          [0.268, 0.127],
        ],
        9,
      );
      band(elbow, gold, 0.26, 0.024, 0.133);
      band(elbow, light, 0.284, 0.023, 0.106);
    }
    const glove = undead ? skin : steel ? silver : witch ? light : bear ? skin : hide;
    solid(wrist, wristC, 0, 0.032, 0, w * 0.79, 0.064, w * 0.79);
    const f = bear ? 0.088 : steel ? 0.079 : 0.067;
    solid(hand, glove, 0, 0.036, -0.006, f, f * 1.31, f * 1.09);
    solid(hand, glove, 0.032 * s, 0.01, -0.054, f * 0.58, f * 0.79, f * 0.57);
    for (let j = -1; j <= 1; j++)
      solid(hand, glove, j * f * 0.52, 0.052, -0.05, f * 0.39, f * 0.71, f * 0.47);
    const leg = witch ? 0x261733 : scout ? skin : rogue ? skin : cloth;
    const l = bear ? 0.116 : steel ? 0.103 : undead ? 0.082 : 0.093;
    form(
      thigh,
      leg,
      [
        [-0.036, l],
        [0.079, l + 0.013],
        [0.26, l * 0.93],
        [0.383, l * 0.76],
      ],
      10,
    );
    solid(thigh, leg, 0, 0.033, 0, l, l, l);
    if (scout || archer || rogue) {
      band(thigh, hide, 0.235, 0.042, l + 0.005);
      band(thigh, gold, 0.215, 0.013, l + 0.009);
    }
    const boot = steel ? iron : witch || priest || rogue ? ink : hide;
    solid(shin, boot, 0, 0.003, 0, l * 0.82, l * 0.91, l * 0.86);
    const B = steel || bear ? 0.104 : 0.088;
    form(
      shin,
      boot,
      [
        [0, B * 0.8],
        [0.127, B],
        [0.281, B * 0.658],
        [0.36, B * 0.71],
      ],
      10,
    );
    form(
      shin,
      steel ? silver : fold,
      [
        [0.038, B + 0.022],
        [0.11, B + 0.002],
      ],
      10,
    );
    band(shin, gold, 0.041, 0.023, B + 0.021);
    band(shin, brass, 0.281, 0.026, B * 0.768);
    band(shin, steel ? cloth : choc, 0.342, 0.067, B * 0.855);
    if (steel || bear) {
      solid(shin, steel ? silver : hide, 0, 0.006, -0.076, 0.095, 0.115, 0.06, ice);
      solid(shin, gold, 0, 0, -0.114, 0.055, 0.069, 0.024, ice);
      if (steel) rod(shin, silver, [0, 0.067, -0.088], [0, 0.28, -0.069], 0.038, 0.014);
      else fur(shin, 0.056, 0.091, 0.094, 0.043);
    } else {
      solid(shin, bright, 0, 0.074, -0.1, 0.028, 0.04, 0.023, ice);
      band(shin, base, 0.302, 0.019, B * 0.747);
    }
    const shoe = new T.Group();
    foot.add(shoe);
    shoe.rotation.x = -2.372;
    const F = steel || bear ? 0.103 : 0.087;
    solid(shoe, sole, 0, -0.101, 0.052, F, 0.035, 0.169);
    solid(shoe, boot, 0, -0.057, 0.046, F, 0.066, 0.155);
    solid(shoe, boot, 0, -0.025, -0.012, F * 0.88, 0.092, 0.099);
    solid(shoe, steel ? silver : boot, 0, -0.067, 0.12, F * 0.94, 0.063, 0.111);
    solid(shoe, steel ? gold : bright, 0, -0.042, 0.079, F * 0.98, 0.043, 0.028).rotation.x = -0.25;
  }
  // A hunter wears a visibly fletched quiver over a short blue mantle.
  if (archer) {
    const q = new T.Group();
    q.position.set(-0.095, -0.009, -0.202);
    q.rotation.z = 0.62;
    chest.add(q);
    form(q, choc, [
      [-0.244, 0.071],
      [0.184, 0.095],
    ]);
    for (const y of [-0.19, 0.091, 0.148]) band(q, gold, y, 0.028, 0.101);
    for (let j = 0; j < 4; j++) {
      let a = (j - 1.5) * 0.048,
        z = -0.03 * (j % 2),
        b = a * 1.83,
        y = 0.408 + 0.075 * cos(j * 2);
      rod(q, hide, [a, 0.152, z], [b, y, z - 0.047], 0.012);
      rod(
        q,
        j % 2 ? light : bright,
        [b * 0.78, y - 0.138, z - 0.034],
        [b, y - 0.019, z - 0.047],
        0.013,
        0.036,
        4,
      );
      rod(q, gold, [b, y - 0.025, z - 0.046], [b, y, z - 0.047], 0.023);
    }
  }

  // A textile is a grid of sewn colour panels. Embroidered designs share
  // the same deformation as the panel underneath, including in the wind.
  const textiles = [];
  function drape(parent, x, y, z, L, W, style, splay) {
    const mount = new T.Group();
    mount.position.set(x, y, z);
    parent.add(mount);
    const scarf = style === 'scarf',
      rag = style === 'rag';
    const patches = [];
    function patch(c, points, off = 0) {
      const g = geom(
        mount,
        c,
        new Array(points.length * 3).fill(0),
        points.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3],
      );
      patches.push({ arr: g.geometry.attributes.position.array, points, off });
      return g;
    }
    function strip(c, x1, x2, y1, y2, off = 0) {
      patch(
        c,
        [
          [x1, y1],
          [x2, y1],
          [x2, y2],
          [x1, y2],
        ],
        off,
      );
    }
    const stops = scarf
      ? [-1, -0.76, 0, 0.8, 1]
      : [-1, -0.92, -0.73, -0.52, -0.34, 0, 0.34, 0.52, 0.73, 0.92, 1];
    const levels = [0, 0.18, 0.33, 0.53, 0.69, 0.81, 0.91, 0.955, 1];
    for (let i = 1; i < stops.length; i++)
      for (let j = 1; j < levels.length; j++) {
        let c = cape;
        if (scarf) {
          c = i === 1 ? fold : i === 4 ? seam : cape;
          if (j === 7) c = gold;
        } else {
          if (i === 1 || i === 10) c = rag ? fold : gold;
          if (i === 3 || i === 8) c = fold;
          if (i === 4 || i === 7) c = seam;
          if (j === 7) c = rag ? fold : gold;
          if (j === 8) c = fold;
        }
        strip(c, stops[i - 1], stops[i], levels[j - 1], levels[j]);
      }
    if (!scarf) {
      // Heraldry is drawn on the outward-facing surface of the cape.
      function lozenge(c, u, v, w, h, d) {
        return patch(
          c,
          [
            [u, v - h],
            [u + w, v],
            [u, v + h],
            [u - w, v],
          ],
          d,
        );
      }
      if (knight || deadKnight) {
        const c = deadKnight ? 0xc7ae8f : shine;
        for (const sign of [-1, 1]) {
          patch(
            c,
            [
              [0, 0.44],
              [sign * 0.68, 0.365],
              [sign * 0.434, 0.55],
              [0, 0.57],
            ],
            0.05,
          );
          patch(
            gold,
            [
              [0, 0.54],
              [sign * 0.45, 0.495],
              [sign * 0.24, 0.607],
              [0, 0.628],
            ],
            0.05,
          );
        }
        lozenge(gold, 0, 0.53, 0.151, 0.277, 0.048);
        lozenge(shine, 0, 0.491, 0.226, 0.112, 0.065);
        lozenge(dark, 0, 0.491, 0.141, 0.074, 0.076);
      } else if (scout || archer) {
        for (const sign of [-1, 1])
          for (let i = 0; i < 2; i++)
            patch(
              shine,
              [
                [0, 0.45 + i * 0.135],
                [sign * (0.55 - 0.129 * i), 0.32 + i * 0.172],
                [sign * 0.275, 0.531 + i * 0.113],
                [0, 0.58 + i * 0.093],
              ],
              0.045,
            );
        lozenge(gold, 0, 0.526, 0.084, 0.259, 0.064);
      } else {
        for (const sign of [-1, 1]) {
          patch(
            gold,
            [
              [0, 0.47],
              [sign * 0.551, 0.365],
              [sign * 0.145, 0.551],
            ],
            0.057,
          );
          patch(
            gold,
            [
              [0, 0.53],
              [sign * 0.551, 0.635],
              [sign * 0.14, 0.479],
            ],
            0.057,
          );
          lozenge(shine, sign * 0.651, 0.752, 0.08, 0.091, 0.045);
        }
        lozenge(shine, 0, 0.521, 0.206, 0.296, 0.054);
        lozenge(ink, 0, 0.513, 0.167, 0.146, 0.067);
        lozenge(jewel, 0, 0.506, 0.094, 0.095, 0.081).userData.glow = true;
      }
    }
    textiles.push((pose, u) => {
      const go = sin(PI * u),
        sw = sin(TAU * u);
      let lift =
        pose === 'run'
          ? 0.74 + 0.09 * sw
          : pose === 'smash'
            ? go * 0.98
            : pose === 'swing'
              ? go * 0.57
              : pose === 'roll'
                ? go * 0.46
                : pose === 'win'
                  ? go * 0.41
                  : pose === 'taunt'
                    ? go * 0.56
                    : 0;
      const angle = (scarf ? 0.945 : 0.251) + lift * (scarf ? 0.74 : 1.16);
      mount.quaternion.copy(parent.getWorldQuaternion(new T.Quaternion())).invert();
      if (pose !== 'roll') mount.quaternion.slerp(new T.Quaternion(), 0.38);
      const len = L * (pose === 'roll' ? 1 - go * 0.62 : 1);
      for (const { arr, points, off } of patches) {
        let k = 0;
        for (const [f, t] of points) {
          const flutter = sin(TAU * (t - (pose === 'run' ? u * 2 : u)) + splay);
          const a = angle + 0.3 * t + 0.074 * flutter;
          const tail = scarf
            ? (1 - abs(f)) * 0.126
            : rag
              ? 0.06 + 0.059 * cos(f * 21)
              : 0.054 * (1 - cos(f * PI * 3));
          const d = len * (t - tail * pow(t, 6));
          const width = W * (scarf ? 0.72 + t * 0.29 : 0.53 + t * 0.58);
          const foldZ = (scarf ? 0.018 : 0.029) * cos(f * PI * 5.6 + flutter * 0.27) + abs(f) * 0.042;
          arr[k++] =
            width * f +
            splay * t +
            t *
              (0.062 * sin(TAU * (u - 0.38 * t)) -
                0.126 * sw * (pose === 'swing' || pose === 'smash' ? 1 : 0));
          arr[k++] = -d * cos(a) + t * 0.067 * flutter + off * sin(a);
          arr[k++] = -d * sin(a) + foldZ - 0.092 * sin(PI * t) - off * cos(a);
        }
      }
    });
  }
  if (bear) {
    drape(spine, 0.113, 0.079, -0.132, 0.69, 0.079, 'scarf', 0.142);
    drape(spine, 0.092, 0.079, -0.129, 0.49, 0.092, 'scarf', -0.04);
  } else if (rogue || archer) {
    drape(chest, 0.096, 0.195, -0.112, 1.02, 0.076, 'scarf', 0.237);
    drape(chest, 0.079, 0.19, -0.133, 0.79, 0.071, 'scarf', -0.012);
    if (rogue) drape(chest, 0, 0.17, -0.136, 0.487, 0.261, 'rag', 0);
  } else {
    const length = witch ? 0.969 : knight ? 0.852 : scout ? 0.624 : priest ? 1.076 : 0.891;
    drape(
      chest,
      0,
      0.176,
      -0.149,
      length,
      witch || priest ? 0.393 : 0.366,
      deadKnight ? 'rag' : 'cape',
      0.046,
    );
  }
  obj.userData.drape = (pose, phase) => {
    for (const shape of textiles) shape(pose, phase);
  };
};
