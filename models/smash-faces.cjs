// The close-up uses three independently drawn cels. The head pivot follows
// the posed neck joint in camera space. Keep the racket and near arm in front.
const sharp = require('sharp');
const path = require('node:path');
const size = 256;
// Neck anchors in design coordinates (443 units per cell) and the width of
// the cell in model units. Fit the jaw to the collar and keep the head
// proportional to the shoulders, including when a hat extends past them.
const set = [
  [
    'ready',
    [
      [248, 327, 0.795],
      [232, 338, 0.723],
      [220, 331, 0.727],
      [235, 322, 0.687],
      [215, 326, 0.662],
      [246, 314, 0.756],
      [236, 323, 0.745],
      [238, 313, 0.717],
    ],
  ],
  [
    'strike',
    [
      [246, 328, 0.795],
      [241, 344, 0.723],
      [222, 338, 0.727],
      [239, 331, 0.687],
      [215, 331, 0.662],
      [247, 329, 0.756],
      [233, 329, 0.745],
      [237, 323, 0.717],
    ],
  ],
  [
    'through',
    [
      [291, 341, 0.795],
      [266, 342, 0.737],
      [262, 339, 0.734],
      [270, 331, 0.687],
      [244, 336, 0.683],
      [280, 326, 0.77],
      [275, 334, 0.781],
      [269, 324, 0.738],
    ],
  ],
];
async function readFaces(id) {
  return Promise.all(
    set.map(async ([name, anchors]) => {
      const pixels = await sharp(path.join(__dirname, name + '.webp'))
        .extract({ left: (id % 4) * size, top: (id >> 2) * size, width: size, height: size })
        .ensureAlpha()
        .raw()
        .toBuffer();
      // A few wind-swept tips on the masters extend into neighbouring cells.
      const xMin = name === 'through' && id === 1 ? 4 : 1;
      const xMax = id === 2 ? 246 : id === 6 || id === 1 ? 253 : 255;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < xMin; x++) pixels[4 * (y * size + x) + 3] = 0;
        for (let x = xMax; x < size; x++) pixels[4 * (y * size + x) + 3] = 0;
      }
      const [ax, ay, scale] = anchors[id];
      return { pixels, ax: (ax * size) / 443, ay: (ay * size) / 443, scale };
    }),
  );
}
// Roll of the skull in the screen plane, sampled with the same twenty
// intervals as the swing. Change to the profile as the racket reaches the ball.
const bank = [-4, -5, -7, -9, -10, -9, -7, -5, -3, -1, -3, -9, 4, 13, 20, 24, 22, 18, 13, 9, 5];
function drawFace({ faces, phase, neck, unit, pixels, zbuff, w, h, x0, y0 }) {
  const k = Math.round(phase * 20);
  const cel = faces[k < 7 ? 0 : k < 11 ? 1 : 2];
  const X = x0 + neck.x * unit,
    Y = y0 - neck.y * unit,
    Z = neck.z * unit;
  const theta = (bank[k] * Math.PI) / 180;
  const a = Math.cos(theta),
    b = Math.sin(theta),
    s = (unit * cel.scale) / size;
  const extent = Math.ceil(size * s * 1.14);
  // Inverse sample in a rigid local frame. Bilinear interpolation of the four nearest
  // texels retains eye reflections when downsampling the inked artwork.
  const src = cel.pixels;
  for (let y = Math.max(1, Math.floor(Y - extent)); y < Math.min(h - 1, Y + extent); y++) {
    for (let x = Math.max(1, Math.floor(X - extent)); x < Math.min(w - 1, X + extent); x++) {
      const dx = (x - X) / s,
        dy = (y - Y) / s;
      const u = cel.ax + dx * a + dy * b,
        v = cel.ay - dx * b + dy * a;
      if (u < 1 || v < 1 || u >= size - 1 || v >= size - 1) continue;
      const i = Math.floor(u),
        j = Math.floor(v),
        pos = (j * size + i) * 4,
        at = y * w + x;
      const fu = u - i,
        fv = v - j;
      const p = pos + 4,
        q = pos + 4 * size,
        r = q + 4;
      const w0 = (1 - fu) * (1 - fv) * src[pos + 3],
        w1 = fu * (1 - fv) * src[p + 3],
        w2 = (1 - fu) * fv * src[q + 3],
        w3 = fu * fv * src[r + 3];
      const alpha = w0 + w1 + w2 + w3;
      if (alpha < 130) continue;
      // Hair trailing the head sits behind the shoulder. The cheek bulges
      // towards the viewer. Compare each pixel with the body's depth buffer.
      const side = (u - cel.ax) / size;
      const depth = Z + unit * (0.14 + 0.085 * Math.cos((v / size - 0.57) * 4) - Math.max(0, -side) * 0.75);
      if (zbuff[at] > depth) continue;
      zbuff[at] = depth;
      for (let c = 0; c < 3; c++)
        pixels[at * 4 + c] = Math.round(
          (src[pos + c] * w0 + src[p + c] * w1 + src[q + c] * w2 + src[r + c] * w3) / alpha,
        );
      pixels[at * 4 + 3] = 255;
    }
  }
}
module.exports = { readFaces, drawFace };
