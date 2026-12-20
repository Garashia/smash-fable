// Convert a 4 by 2 sheet of transparent full-body poses to the selection art.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
async function generate(input) {
  if (!input) throw Error('Pass the path of a transparent 4 by 2 PNG sheet.');
  const image = sharp(input);
  const { width, height, hasAlpha } = await image.metadata();
  if (width !== height * 2 || !hasAlpha) throw Error('Use a 2:1 source image with transparency.');
  // Reduce all eight together so they share the same 256-colour palette.
  // Small highlights on the eyes and metallic trim need sharp, undithered edges.
  const palette = await image.resize(1280, 640)
    .sharpen({ sigma: 0.65, m1: 0.7, m2: 1.2 })
    .png({ palette: true, colours: 256, effort: 6, dither: 0 })
    .toBuffer();
  const dir = path.join(__dirname, 'build', 'assets');
  fs.mkdirSync(dir, { recursive: true });
  await sharp(palette).webp({ lossless: true, effort: 5 }).toFile(path.join(dir, 'lineup.webp'));
}
generate(process.argv[2]).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
