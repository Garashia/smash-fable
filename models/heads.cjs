// Original stylised heads on the medium humanoid rig. Local coordinates are
// millimetres from the neck pivot. Faces point along +Z.
module.exports = function buildHead(T, id, obj) {
  const { sin, cos, PI, sqrt, abs, pow } = Math,
    TAU = 2 * PI,
    V = (...v) => new T.Vector3(...v);
  const root = new T.Group();
  obj.getObjectByName('head').add(root);
  const bigHat = id === 0 || id === 5;
  const scale = bigHat || id === 6 ? 0.00185 : 0.00198;
  root.scale.set(scale, scale * 1.005, scale * 0.962);
  const paints = new Map(),
    gold = 0xffbe38,
    light = 0xffec8a,
    darkGold = 0xa85a16,
    metal = 0x99afce,
    steel = 0x566388;
  const INK = 0x241126,
    jet = 0x10091d;
  const nonhuman = id >= 5,
    lady = id === 0 || id === 2;
  const tones = [0xffcdbd, 0xffc398, 0xffc3a4, 0xeb965b, 0xe49562];
  const skin = tones[id],
    blush = [0xff816e, 0xdf7341, 0xff856b, 0x923f2c, 0xbb5839][id];
  const hairPalette = [
    [0x290e44, 0x582775, 0x9d4ba6, 0xe989eb],
    [0x853419, 0xdf8533, 0xffc354, 0xffefbc],
    [0x711625, 0xb52e16, 0xf45818, 0xff9940],
    [0x3c1325, 0x632b26, 0x96441e, 0xfb9b54],
    [0x46182a, 0x813229, 0xb25d2b, 0xffae54],
  ];
  const [hd, hair, hl, shine] = hairPalette[id] || [jet, jet, jet, jet];
  const gemstone = [0x11daff, 0x00aeff, 0x95f544, 0xff9128, 0x34fff1, 0xffcb14, 0xff8222, 0x1bffff][id];
  function mesh(geo, c, name = '', glow = false) {
    if (!paints.has(c)) paints.set(c, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
    const m = new T.Mesh(geo, paints.get(c));
    root.add(m);
    m.name = name;
    if (glow) m.userData.glow = true;
    if (c === skin) m.userData.skin = true;
    return m;
  }
  function surface(c, points, faces, glow = false) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
    geo.setIndex(faces);
    return mesh(geo, c, '', glow);
  }
  function patch(c, points, glow = false) {
    const faces = [];
    for (let i = 2; i < points.length; i++) faces.push(0, i - 1, i);
    return surface(c, points, faces, glow);
  }
  const sphere = new T.SphereGeometry(1, 10, 7),
    jewel = new T.OctahedronGeometry(1);
  function ball(c, x, y, z, w, h, d, tilt = 0, glow = false, geo = sphere) {
    const m = mesh(geo, c, '', glow);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.rotation.z = tilt;
    return m;
  }
  function gem(c, x, y, z, w, h, d, glow = false) {
    return ball(c, x, y, z, w, h, d, 0, glow, jewel);
  }
  function rod(c, a, b, r, s = r, glow = false, n = 7) {
    const p = V(...a),
      q = V(...b),
      dir = q.clone().sub(p);
    const m = mesh(new T.CylinderGeometry(s, r, dir.length(), n), c, '', glow);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    m.position.copy(p.lerp(q, 0.5));
    return m;
  }
  // Stacked contours also handle asymmetrical headdresses and complex brims.
  // Dimensions per contour: y, half width, depth radius, z offset, x offset.
  function lathe(c, profile, warp = null, n = 16) {
    const points = [],
      faces = [];
    for (let j = 0; j < profile.length; j++) {
      const [y, w, d, z = 0, x = 0] = profile[j];
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n,
          r = j * n + i;
        let p = [x + w * sin(a), y, z + d * cos(a)];
        if (warp) p = warp(p, a, j);
        points.push(p);
        if (!j) continue;
        const next = j * n + ((i + 1) % n);
        faces.push(r - n, next - n, r, next - n, next, r);
      }
    }
    return surface(c, points, faces);
  }
  // Sculpted tapered locks from a folded strip, with two-tone side facets.
  // Vertices [x,y,z,radius] describe a 3D sweep. The supplied normal points out.
  function lock(base, accent, path, normal = [0, 0, 1], depth = 0.55) {
    const points = [],
      faces = [],
      seam = [],
      splits = [];
    for (let j = 0; j < path.length; j++) {
      const pivot = V(...path[j]),
        w = path[j][3];
      const dir = V(...path[Math.min(path.length - 1, j + 1)])
        .sub(V(...path[Math.max(0, j - 1)]))
        .normalize();
      const tangent = V(...normal)
        .cross(dir)
        .normalize();
      const out = dir.clone().cross(tangent);
      const a = pivot.clone().addScaledVector(tangent, -w),
        b = pivot.clone().addScaledVector(tangent, w);
      const mid = pivot.clone().addScaledVector(out, w * depth),
        inner = pivot.clone().addScaledVector(out, -w * 0.45);
      points.push(a.toArray(), mid.toArray(), b.toArray(), inner.toArray());
      seam.push(a.toArray(), mid.toArray());
      if (!j) continue;
      const q = j * 4,
        k = j * 2;
      for (let f = 1; f < 4; f++) {
        const b = q + f,
          a = q + ((f + 1) % 4);
        faces.push(b - 4, a - 4, a, b - 4, a, b);
      }
      splits.push(k - 2, k - 1, k, k, k - 1, k + 1);
    }
    surface(base, points, faces);
    surface(accent, seam, splits);
  }
  function chain(c, points, width = 4, glow = false) {
    for (let i = 1; i < points.length; i++) rod(c, points[i - 1], points[i], width, width, glow, 5);
  }
  function star(x, y, z, r) {
    gem(gold, x, y, z, r * 0.4, r * 1.35, 6);
    gem(light, x, y, z, r, r * 0.36, 7, true);
    gem(0xffffc5, x, y, z + 3, r * 0.3, r * 0.42, 7, true);
  }
  const brows = [],
    tresses = [];
  const call = new T.Group(),
    smile = new T.Group();
  function human() {
    const width = id === 3 ? 1.06 : 1;
    lathe(
      skin,
      [
        [-18, 7, 10, 73],
        [-6, 47, 73, 55],
        [27, lady ? 89 : 99, 107, 36],
        [74, 127, 134, 22],
        [130, 142, 151, 7],
        [195, 144, 153, 3],
        [263, 135, 148, -6],
        [324, 98, 110, -13],
        [351, 40, 48, -16],
        [356, 1, 1, -12],
      ],
      (p) => [p[0] * width, p[1], p[2]],
    );
    for (const s of [-1, 1]) {
      ball(skin, 139 * s, 101, 0, 26, 45, 22, -0.34 * s);
      ball(blush, 146 * s, 105, 14, 15, 28, 9, -0.34 * s);
    }
    function eye(s) {
      const iris = [0x7b10b5, 0x0571cc, 0x589314, 0xe66015, 0x00868c][id];
      const ey = 119,
        H = lady ? 1.27 : id === 3 ? 0.77 : id === 4 ? 0.97 : 1.13;
      const z = (x) => 161 - 39 * pow(x * 0.01, 2);
      function p(x, y, extra = 0) {
        return [x * s, ey + y * H, z(x) + extra];
      }
      function paint(c, coords, depth) {
        patch(
          c,
          coords.map(([a, b]) => p(a, b, depth)),
          true,
        );
      }
      // The lash silhouette, coloured iris, reflected sky and catchlights are
      // separate surfaces on the curvature of the cheek.
      const glint = [0xff66fd, 0x50e6fa, 0xcffa34, 0xffb719, 0x67fbd4][id];
      const arch = lady ? 0 : id === 1 ? 5 : 11;
      paint(
        INK,
        [
          [13, 7 - arch],
          [31, 27 - arch],
          [55, 36],
          [80, 35],
          [108, 38],
          [95, 22],
          [108, 24],
          [91, 8],
          [77, -14],
          [45, -22],
          [26, -13],
        ],
        4,
      );
      paint(
        0xfff6ee,
        [
          [20, 4 - arch],
          [32, 14 - arch],
          [56, 23],
          [83, 22],
          [80, -7],
          [65, -18],
          [41, -17],
          [27, -10],
        ],
        10,
      );
      const cx = 54;
      function lens(c, x, y, r, h, d) {
        const m = ball(c, x * s, ey + y * H, z(x) + d, r, h * H, 4, 0, true);
        m.rotation.y = s * 0.395;
      }
      lens(0x1d0b29, cx, 0, 24.5, 25, 13);
      lens(iris, cx, -2, 20, 20, 16);
      lens(glint, cx, -13, 16, 9, 18);
      lens(0x190c2d, cx, 6, 11, 14, 21);
      lens(0xfffcff, cx - s * 11, 10, 7.2, 6.6, 26);
      lens(0xfffcd6, cx + s * 9, -11, 3.2, 3, 23);
      const start = root.children.length;
      const brow = id === 3 ? 14 : id === 4 ? 11 : 6;
      lock(hd, hd, [
        [12 * s, ey + (36 - arch) * H, z(12) + 7, 2],
        [59 * s, ey + 56 * H, z(59) + 7, brow],
        [110 * s, ey + 49 * H, z(110) + 6, 1],
      ]);
      brows.push(...root.children.slice(start));
      if (lady) {
        ball(0xfb887a, 82 * s, 74, 129, 18, 6, 4, 0.15 * s, true).rotation.y = s * 0.64;
        ball(0xffe7d2, 74 * s, 79, 136, 6, 3, 3, 0, true);
      }
    }
    eye(-1);
    eye(1);
    patch(0xf58e5f, [
      [-9, 76, 156],
      [0, 120, 156],
      [2, 78, 177],
      [12, 74, 155],
      [2, 66, 154],
    ]);
    patch(0xffc990, [
      [7, 76, 154],
      [2, 77, 177],
      [0, 118, 156],
    ]);
    const lipStart = root.children.length;
    {
      const w = id === 3 ? 63 : id === 0 ? 37 : 47;
      patch(
        0x6e1930,
        [
          [-w, 51, 148],
          [0, 50, 156],
          [w, 54, 148],
          [25, 26, 148],
          [6, 11, 143],
          [-16, 13, 143],
          [-33, 29, 148],
        ],
        true,
      );
      patch(
        0xfffbea,
        [
          [-w + 4, 50, 153],
          [0, 48, 161],
          [w - 3, 54, 153],
          [w - 12, 40, 153],
          [0, 38, 159],
          [-w + 11, 39, 153],
        ],
        true,
      );
      ball(0xff6462, 0, 21, 149, 19, 7, 3, 0, true);
    }
    call.add(...root.children.slice(lipStart));
    chain(
      0x7e2636,
      [
        [-31, 44, 151],
        [0, 36, 154],
        [39, 47, 150],
      ],
      6,
      true,
    );
    smile.add(...root.children.slice(lipStart));
    root.add(smile, call);
  }
  function mainHair() {
    lathe(
      hair,
      [
        [124, 150, 155, -12],
        [207, 165, 177, -15],
        [278, 147, 155, -15],
        [343, 108, 112, -10],
        [375, 43, 53, -3],
        [380, 0, 0, 0],
      ],
      (p, a, i) => [p[0], p[1] + (i === 0 ? 90 * cos(a) : 0), p[2]],
    );
    const long = id === 0,
      bob = id === 2,
      blond = id === 1;
    // Radiating layers with flicked tips and a dark undercut on the back.
    for (let i = 0; i <= 12; i++) {
      const a = 0.96 + (i * (TAU - 1.92)) / 12;
      const sx = sin(a),
        sz = cos(a),
        q = i % 3,
        k = sin(i * 16.32),
        z0 = long ? -55 : 0;
      const bottom = long ? -228 + k * 69 : bob ? 13 + k * 28 : 47 + k * 34;
      const arc = (long ? -1 : bob ? 1 : 1) * (26 + 13 * k);
      const norm = [sx, 0, sz];
      const end = long ? 255 : bob ? 190 : 173;
      const from = root.children.length;
      const path = [
        [sx * 54, 348, -11 + sz * 56, 30],
        [sx * 144, 280, sz * 143 - 16, 56],
        [sx * 162, 153, sz * 167 - 19, 52],
        [sx * (end - 17) - arc * sz, bottom + 70, sz * end - 21 + arc * sx + z0, 39],
        [sx * end + sz * arc, bottom, sz * end - 21 - sx * arc + z0, 0],
      ];
      if (long) {
        // A wave from the crown to the loose ends, with a separate reflected band.
        const lateral = 29 + 22 * k;
        path.splice(
          3,
          2,
          [sx * 202 + 43 * sz, 65, sz * 210 - 37 - 43 * sx, 51],
          [sx * (227 + 11 * k) - lateral * sz, -57 + 26 * k, sz * 237 - 74 + lateral * sx, 47],
          [sx * 248 - 23 * sz, bottom + 63, sz * 248 - 98, 39],
          [sx * (254 + k * 27) + 49 * sz, bottom, sz * 249 - 146 - 49 * sx, 0],
        );
      }
      if (bob) path.splice(3, 1, [sx * 191 + 26 * sz, 64 + 14 * k, sz * 178 - 48, 38]);
      lock(q === 1 ? hd : hair, q === 0 ? hl : hair, path, norm, 0.65);
      if (long && q !== 1) {
        lock(
          hl,
          shine,
          [
            [sx * 172 + 36 * sz, 134, sz * 184 - 24 - 35 * sx, 1],
            [sx * 222 + 24 * sz, 100 + 11 * k, sz * 228 - 42 - 24 * sx, 13],
            [sx * 230 + 25 * sz, 73 + 19 * k, sz * 242 - 47 - 32 * sx, 1],
          ],
          norm,
          0.68,
        );
      }
      if (long || bob) {
        for (const layer of root.children.slice(from)) {
          const attr = layer.geometry.attributes.position;
          tresses.push({ attr, original: attr.array.slice(), phase: i * 0.61 });
        }
      }
      if (q !== 1)
        lock(
          hl,
          shine,
          [
            [sx * 149, 285, sz * 157 - 13, 1],
            [sx * 179, 214, sz * 183 - 19, 9],
            [sx * 186, 187, sz * 188 - 19, 0],
          ],
          norm,
          0.5,
        );
    }
    if (lady || blond) {
      // Locks curled away from the cheeks.
      for (const s of [-1, 1]) {
        lock(
          hair,
          hl,
          [
            [s * 107, 259, 123, 32],
            [s * 140, 161, 97, 36],
            [s * 125, 79, 93, 19],
            [s * (bob ? 164 : 146), bob ? 29 : 8, 63, 0],
          ],
          [s * 0.41, 0, 0.92],
        );
        if (long)
          lock(
            hd,
            hl,
            [
              [s * 132, 141, 68, 22],
              [s * 157, 60, 77, 26],
              [s * 147, -34, 81, 17],
              [s * 95, -120, 129, 0],
            ],
            [s * 0.4, 0, 0.92],
          );
      }
      const fringe = [
        [
          [33, 325, 88, 34],
          [26, 264, 149, 52],
          [1, 194, 175, 37],
          [-22, 157, 174, 0],
        ],
        [
          [1, 325, 104, 34],
          [-45, 260, 158, 49],
          [-87, 192, 152, 37],
          [-143, 126, 95, 0],
        ],
        [
          [40, 327, 96, 20],
          [73, 264, 149, 40],
          [74, 204, 151, 28],
          [66, 171, 158, 0],
        ],
        [
          [52, 326, 91, 23],
          [105, 271, 127, 44],
          [127, 191, 119, 31],
          [158, 122, 72, 0],
        ],
        [
          [-17, 324, 107, 30],
          [-97, 243, 134, 37],
          [-148, 197, 99, 24],
          [-186, 149, 67, 0],
        ],
      ];
      if (bob) {
        fringe.unshift([
          [-17, 317, 75, 38],
          [-89, 289, 122, 39],
          [-166, 242, 110, 25],
          [-209, 207, 87, 0],
        ]);
        lock(hair, hl, [
          [35, 348, 0, 13],
          [76, 404, -10, 10],
          [123, 388, 16, 4],
          [135, 360, 50, 0],
        ]);
      }
      for (let i = 0; i < fringe.length; i++) lock(i % 3 === 1 ? hl : hair, i % 2 === 1 ? hair : hl, fringe[i]);
      if (bob) {
        lock(hl, shine, [
          [8, 315, 166, 0],
          [-11, 252, 189, 8],
          [-35, 219, 183, 0],
        ]);
        lock(hl, shine, [
          [-91, 285, 169, 0],
          [-113, 252, 161, 10],
          [-130, 229, 147, 0],
        ]);
      }
    } else {
      // Split forelock, swept-back hair, sideburns.
      for (const s of [-1, 1]) {
        lock(
          hd,
          hair,
          [
            [s * 121, 186, 71, 43],
            [s * 127, 94, 70, 28],
            [s * 114, 29, 87, 0],
          ],
          [s * 0.67, 0, 0.75],
        );
        for (let j = 0; j < 4; j++) {
          const ax = s * (30 + j * 17),
            decay = j * 21;
          lock(
            j === 2 ? hair : hd,
            j % 2 === 0 ? hair : hl,
            [
              [ax * 0.4, 211 + decay * 0.48, 152 - j * 10, 9],
              [ax, 288 - decay, 146 - j * 5, 44],
              [s * (101 + j * 17), 347 - decay, 88 - j * 12, 45],
              [s * (156 + j * 11), 358 - decay, -76, 34],
              [s * (170 + j * 11), 315 - decay, -213, 0],
            ],
            [s * 0.33, 0.58, 0.78],
          );
        }
      }
      lock(hair, hl, [
        [6, 268, 142, 14],
        [-66, 250, 165, 25],
        [-99, 187, 155, 17],
        [-92, 111, 136, 0],
      ]);
      lock(hd, hl, [
        [18, 272, 134, 10],
        [89, 273, 156, 29],
        [141, 216, 135, 20],
        [161, 121, 90, 0],
      ]);
      if (id === 3) {
        ball(darkGold, 0, 275, -176, 75, 70, 106);
        for (let j = -2; j <= 2; j++)
          lock(
            hair,
            j % 2 === 0 ? hl : hd,
            [
              [j * 13, 262, -149, 41],
              [j * 28, 380, -207, 72],
              [j * 45, 406, -282, 58],
              [j * 49, 307, -370, 40],
              [j * 52, 128 - 30 * (j % 2), -367, 0],
            ],
            [j * 0.46, 1, -0.36],
          );
      }
      if (id === 4) {
        for (const s of [-1, 1])
          lock(
            hair,
            hl,
            [
              [s * 107, 267, -100, 30],
              [s * 165, 293, -175, 41],
              [s * 198, 237, -312, 0],
            ],
            [s * 0.5, 1, -0.3],
          );
        lock(hd, hl, [
          [38, 218, 127, 13],
          [118, 255, 153, 20],
          [172, 179, 166, 13],
          [165, 71, 163, 0],
        ]);
      }
      // Jawline and moustache.
      const broad = id === 3;
      for (const s of [-1, 1]) {
        lock(hd, hair, [
          [s * 144, 85, 55, 12],
          [s * 123, 32, 90, broad ? 32 : 15],
          [s * 87, 3, 119, broad ? 41 : 18],
          [s * 46, -14, 125, broad ? 32 : 13],
          [0, broad ? -51 : -24, 111, 0],
        ]);
        lock(hd, hair, [
          [0, 64, 158, 8],
          [s * 30, 68, 159, broad ? 17 : 10],
          [s * 60, 57, 151, broad ? 11 : 7],
          [s * 85, 41, 142, 0],
        ]);
        if (broad)
          for (let j = 1; j <= 3; j++)
            lock(hd, hair, [
              [s * j * 32, 21, 139, 13],
              [s * j * 29, -8, 151 - j * 6, 24],
              [s * j * 33, -91 + j * 16, 126 - j * 8, 0],
            ]);
      }
      lock(hd, hair, [
        [0, 18, 147, 11],
        [0, -17, 149, broad ? 48 : 29],
        [0, broad ? -101 : -52, 104, 0],
      ]);
    }
  }
  function wizardHat() {
    const witch = id === 0;
    const [felt, velvet, trim, belt] = witch
      ? [0x511388, 0x22093f, 0xac43ec, 0x8826c8]
      : [0x9c0f31, 0x360827, 0xff3745, 0x4d0a36];
    // An upturned, wave-edged brim with a solid contrasting underside.
    const warp = (p, a, j) => {
      const t = j < 2 ? 0.25 : 1;
      const edge = j < 2 ? 1 : 0.82;
      p[0] *= edge;
      p[2] *= edge;
      p[1] += 12;
      return [p[0], p[1] + t * (20 * cos(a) + 27 * sin(2 * a + 0.5) + 28 * sin(a + 0.8)), p[2]];
    };
    lathe(
      velvet,
      [
        [231, 4, 4],
        [228, 180, 180],
        [209, 344, 301],
        [240, 408, 352],
      ],
      warp,
      24,
    );
    lathe(
      felt,
      [
        [278, 172, 163],
        [265, 196, 193],
        [229, 345, 299],
        [245, 403, 346],
      ],
      warp,
      24,
    );
    lathe(
      gold,
      [
        [240, 411, 354],
        [255, 406, 349],
        [255, 383, 339],
      ],
      (p, a, j) => warp(p, a, j + 2),
      24,
    );
    lathe(
      velvet,
      [
        [236, 192, 188],
        [328, 179, 154, -14],
        [431, 128, 105, -36, 0],
        [497, 81, 80, -66, -30],
        [548, 54, 50, -120, -79],
        [542, 32, 32, -182, -146],
        [491, 0, 0, -219, -208],
      ],
      null,
      12,
    );
    lathe(
      felt,
      [
        [275, 191, 177],
        [311, 201, 178],
        [363, 166, 149, -16],
        [437, 123, 107, -40],
        [474, 110, 98, -50, 0],
        [504, 85, 82, -63, -31],
        [558, 59, 57, -122, -80],
        [542, 35, 34, -182, -146],
        [490, 1, 1, -224, -211],
      ],
      null,
      12,
    );
    lathe(
      belt,
      [
        [274, 198, 192],
        [372, 167, 149, -22],
      ],
      null,
      20,
    );
    lathe(
      gold,
      [
        [271, 201, 199],
        [295, 197, 188, -4],
      ],
      null,
      20,
    );
    lathe(
      gold,
      [
        [355, 176, 164, -19],
        [370, 172, 157, -21],
      ],
      null,
      20,
    );
    lathe(
      trim,
      [
        [430, 126, 113, -34],
        [447, 124, 106, -43],
      ],
      null,
      12,
    );
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4;
      const p = (v, r, h) => [sin(v) * r, h, cos(v) * r - 16];
      patch(gold, [p(a - 0.099, 195, 320), p(a, 184, 353), p(a + 0.099, 195, 320), p(a, 205, 293)]);
    }
    // Crossed golden prongs and a single cut stone on the brow.
    for (const s of [-1, 1]) {
      lock(gold, light, [
        [s * 13, 287, 201, 24],
        [s * 59, 360, 181, 16],
        [s * 114, 402, 151, 0],
      ]);
      lock(darkGold, gold, [
        [s * 18, 291, 204, 16],
        [s * 90, 314, 186, 14],
        [s * 174, 361, 103, 0],
      ]);
      star(s * 165, 308, 99, 23);
      const shift = s === -1 ? -28 : 33;
      const x = s * 254,
        y = 214 + shift,
        z = 163;
      chain(
        gold,
        [
          [x, y, z],
          [x + 13 * s, y - 84, z + 7],
          [x + s * 5, y - 125, z + 8],
        ],
        4.5,
      );
      star(x + s * 5, y - 128, z + 8, 41);
    }
    gem(darkGold, 0, 320, 196, 63, 87, 34);
    gem(light, 0, 322, 209, 57, 79, 26);
    gem(witch ? 0x006399 : 0x920033, 0, 323, 224, 40, 57, 18);
    gem(witch ? 0x00d7ff : 0xff3d15, 0, 331, 233, 31, 43, 16, true);
    gem(0xffffff, -10, 339, 245, 10, 19, 4, true);
    star(-209, 473, -221, 35);
  }
  function paladin() {
    const curve = (p, a) => [p[0], p[1] + 35 * cos(a) - 21 * abs(sin(a)), p[2]];
    lathe(
      steel,
      [
        [175, 209, 229, -16],
        [229, 203, 216, -19],
        [327, 179, 171, -17],
        [371, 105, 119, -21],
        [405, 0, 0, -24],
      ],
      curve,
      20,
    );
    lathe(
      metal,
      [
        [198, 207, 221, -19],
        [311, 182, 190, -17],
        [372, 118, 147, -17],
        [408, 0, 0, -13],
      ],
      curve,
      20,
    );
    lathe(
      gold,
      [
        [177, 212, 234, -16],
        [195, 211, 230, -19],
      ],
      curve,
      20,
    );
    // Raised visor. Narrow dark cut-outs follow the helmet curvature.
    const line = (a, y, d = 0) => [
      (209 + d) * sin(a),
      y + 36 * cos(a) - 14 * abs(sin(a)),
      (218 + d) * cos(a) - 7,
    ];
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.245,
        l = a - 0.123,
        r = a + 0.123;
      patch(i % 2 === 0 ? 0xbbc9dd : 0xebf5ff, [line(l, 185), line(r, 185), line(r, 290), line(l, 290)]);
      patch(gold, [line(l, 174, 3), line(r, 174, 3), line(r, 193, 3), line(l, 193, 3)]);
      patch(gold, [line(l, 285, 2), line(r, 285, 2), line(r, 298, 2), line(l, 298, 2)]);
      if (i % 2 === 0)
        patch(0x222342, [
          line(a - 0.062, 208, 4),
          line(a + 0.062, 208, 4),
          line(a + 0.062, 275, 4),
          line(a - 0.062, 275, 4),
        ]);
    }
    chain(
      gold,
      [
        [0, 324, 209],
        [0, 391, 144],
        [0, 443, 20],
        [0, 386, -140],
        [0, 311, -195],
        [0, 129, -252],
      ],
      12,
    );
    for (const s of [-1, 1]) {
      ball(darkGold, s * 192, 193, 48, 37, 54, 54);
      gem(gold, s * 204, 196, 50, 51, 49, 44);
      gem(0x0b6cc8, s * 230, 196, 51, 33, 24, 25, true);
      for (let j = 0; j < 3; j++) {
        const z0 = 42 - j * 30;
        lock(
          darkGold,
          gold,
          [
            [s * 202, 184, z0, 21],
            [s * (220 + j * 8), 283 - j * 40, z0 - 109, 37],
            [s * (215 + j * 17), 423 - j * 58, z0 - 174 - j * 22, 0],
          ],
          [s * 0.85, 0, 0.55],
          0.65,
        );
        lock(
          gold,
          light,
          [
            [s * 211, 215, z0, 9],
            [s * (232 + j * 8), 290 - j * 40, z0 - 93, 15],
            [s * (217 + j * 17), 423 - j * 58, z0 - 171 - j * 22, 0],
          ],
          [s * 0.85, 0, 0.55],
        );
      }
    }
  }
  function skull() {
    const bone = 0xf2d5ac,
      ivory = 0xffe8c9,
      shadow = 0x996959;
    lathe(bone, [
      [44, 73, 95, 12],
      [91, 104, 115, 10],
      [145, 146, 144, 5],
      [215, 158, 147, 0],
      [271, 139, 134, -6],
      [335, 75, 80, -9],
      [349, 1, 1, -7],
    ]);
    lathe(ivory, [
      [-21, 24, 38, 87],
      [-9, 71, 86, 46],
      [16, 82, 86, 53],
      [36, 81, 76, 64],
    ]);
    ball(0x21121c, 0, 48, 122, 84, 38, 35, 0, true);
    for (const s of [-1, 1]) {
      ball(bone, 99 * s, 64, 20, 34, 53, 38, s * 0.4);
      ball(ivory, 98 * s, 115, 74, 42, 25, 46, s * 0.65);
      ball(shadow, 64 * s, 149, 132, 65, 58, 26, 0.22 * s).rotation.y = 0.38 * s;
      ball(jet, 64 * s, 151, 143, 63, 49, 28, 0.29 * s, true).rotation.y = 0.38 * s;
      lock(bone, ivory, [
        [s * 5, 164, 169, 19],
        [s * 68, 197, 160, 26],
        [s * 132, 222, 90, 13],
        [s * 154, 191, 33, 0],
      ]);
      ball(gemstone, 61 * s, 149, 176, 30, 23, 11, 0.3 * s, true);
      ball(0xffffcc, 58 * s, 152, 184, 11, 14, 6, 0.3 * s, true);
      patch(
        INK,
        [
          [s * 7, 132, 170],
          [s * 23, 83, 159],
          [0, 95, 168],
        ],
        true,
      );
    }
    for (let j = -3; j <= 3; j++) {
      const x = 22 * j,
        z = 162 - 4.8 * j * j;
      ball(ivory, x, 68 + abs(j) * 2, z, 10.5, 17, 13);
      ball(bone, x, 26 + abs(j) * 2, z - 4, 9.5, 12, 12);
    }
  }
  function viking() {
    const curve = (p, a) => [p[0], p[1] + 31 * cos(a) - 18 * abs(sin(a)), p[2]];
    lathe(
      0x3e3246,
      [
        [161, 190, 181, -4],
        [232, 195, 196, -5],
        [316, 183, 169, -8],
        [355, 118, 132, -8],
        [391, 1, 1, -7],
      ],
      curve,
      20,
    );
    lathe(
      0x72657b,
      [
        [221, 201, 201, -4],
        [316, 189, 173, -9],
        [373, 123, 133, -9],
        [398, 1, 1, -7],
      ],
      curve,
      20,
    );
    lathe(
      gold,
      [
        [157, 196, 192, -4],
        [174, 199, 191, -4],
      ],
      curve,
      20,
    );
    chain(
      gold,
      [
        [0, 211, 199],
        [0, 318, 191],
        [0, 412, 93],
        [0, 417, -40],
        [0, 347, -165],
        [0, 258, -194],
        [0, 139, -192],
      ],
      15,
    );
    gem(gold, 0, 232, 198, 45, 74, 24);
    gem(0x99482e, 0, 235, 211, 26, 44, 14);
    for (const s of [-1, 1]) {
      const seg = [
        [s * 143, 201, 0, 77],
        [s * 241, 220, 0, 73],
        [s * 299, 274, 13, 62],
        [s * 331, 347, 24, 46],
        [s * 342, 409, 36, 27],
        [s * 322, 474, 57, 1],
      ];
      for (let i = 0; i < seg.length - 1; i++) {
        const p = seg[i],
          q = seg[i + 1];
        rod(i === 0 ? gold : 0xdcb891, p, q, p[3], q[3], false, 10);
        if (i > 0)
          rod(
            i === 1 ? 0x4b2539 : 0x9d6049,
            p,
            V(...p)
              .lerp(V(...q), 0.115)
              .toArray(),
            p[3] + 2,
            p[3] + 1,
            false,
            10,
          );
      }
      ball(0x4b3a52, s * 159, 69, -8, 28, 109, 63, s * 0.1);
      chain(
        gold,
        [
          [s * 169, 126, 81],
          [s * 166, 42, 66],
          [s * 175, -17, 53],
        ],
        9,
      );
    }
  }
  function cowl() {
    lathe(
      0x69102d,
      [
        [4, 207, 185, -55],
        [157, 220, 194, -47],
        [275, 195, 168, -37],
        [376, 101, 113, -31],
        [405, 17, 27, -42],
      ],
      (p, a, i) => [p[0], p[1] + (i <= 1 ? 205 : 54) * Math.max(cos(a), 0), p[2]],
    );
    const around = (a, l) => [sin(a) * (210 + 27 * l), 65 + 245 * cos(a) + l * 20, 154 - 123 * l];
    for (let i = -7; i < 7; i++) {
      const a = (i * PI) / 13,
        b = ((i + 1) * PI) / 13;
      const A = around(a, 0),
        B = around(b, 0),
        C = around(b, 1),
        D = around(a, 1);
      patch(i % 4 === 1 ? 0x771438 : 0x99163a, [A, B, C, D]);
      rod(gold, A, B, 8);
      rod(0xe84558, C, D, 8);
    }
    for (const s of [-1, 1]) {
      lock(0x481636, 0x9c1a35, [
        [s * 197, 113, 90, 42],
        [s * 179, 40, 84, 51],
        [s * 124, -68, 120, 0],
      ]);
    }
    lock(
      0x461027,
      0x921943,
      [
        [0, 335, 6, 81],
        [0, 308, -179, 112],
        [0, 174, -282, 69],
        [0, 125, -373, 0],
      ],
      [0, 1, 0.15],
    );
    gem(gold, 0, 311, 152, 29, 43, 22);
    gem(0x42eee9, 0, 312, 164, 16, 22, 17, true);
  }
  if (nonhuman) skull();
  else {
    human();
    const start = root.children.length;
    mainHair();
    if (id === 1)
      for (const m of root.children.slice(start)) {
        m.scale.set(0.935, 0.92, 0.94);
        m.position.y -= 4;
      }
    if (id === 0) {
      for (const s of [-1, 1]) {
        chain(
          gold,
          [
            [s * 152, 112, 109],
            [s * 148, 45, 138],
            [s * 135, -7, 149],
          ],
          5,
          true,
        );
        star(s * 135, -8, 149, 26);
      }
    }
  }
  if (bigHat) {
    const from = root.children.length;
    wizardHat();
    const cap = new T.Group();
    cap.add(...root.children.slice(from));
    cap.scale.y = 0.83;
    cap.position.y = 48;
    root.add(cap);
  }
  if (id === 1) paladin();
  if (id === 6) viking();
  if (id === 7) cowl();

  // Rotate the eyebrows and part the lips for the overhead strike.
  // Long locks trail behind the moving head, with more lag toward the tips.
  obj.userData.expression = (pose, u) => {
    const smash = pose === 'smash';
    const focus = smash ? Math.max(0, 1 - ((u - 0.48) / 0.32) ** 2) : 0;
    const exertion = smash && u >= 0.34 && u < 0.69;
    call.visible =
      exertion ||
      pose === 'win' ||
      (id === 2 && pose === 'taunt') ||
      (id === 3 && !smash) ||
      (id === 2 && pose === 'idle');
    smile.visible = !call.visible;
    for (const brow of brows) brow.position.y = -focus * 8;
    const trail = smash ? sin(PI * u) ** 2 : pose === 'run' ? 0.52 : 0;
    for (const { attr, original, phase } of tresses) {
      for (let i = 0; i < attr.count; i++) {
        const j = 3 * i,
          x = original[j],
          y = original[j + 1],
          z = original[j + 2];
        const q = Math.max(0, (160 - y) / 440);
        const bend = sin(2 * PI * u - 3 * q + phase) * q;
        const amount = id === 0 ? 1 : 0.4;
        attr.setXYZ(
          i,
          x + amount * bend * (23 + 47 * trail),
          y + (95 * trail * q * q + 12 * bend) * amount,
          z - (q * trail * 150 + 9 * bend) * amount,
        );
      }
    }
  };
};
