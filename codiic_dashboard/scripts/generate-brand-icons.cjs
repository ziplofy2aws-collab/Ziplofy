const sharp = require("sharp");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const source = path.join(root, "public", "codiic-favicon.svg");

async function main() {
  const makePng = (size) => sharp(source).resize(size, size).png().toBuffer();
  const outputs = [
    [512, ["public/codiic-icon.png", "src/app/icon.png"]],
    [180, ["public/apple-touch-icon.png", "src/app/apple-icon.png"]],
  ];
  for (const [size, files] of outputs) {
    const buffer = await makePng(size);
    await Promise.all(files.map((file) => fs.writeFile(path.join(root, file), buffer)));
  }

  const sizes = [16, 32, 48];
  const images = await Promise.all(sizes.map(makePng));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  for (let i = 0; i < sizes.length; i++) {
    const entry = 6 + 16 * i;
    header[entry] = sizes[i];
    header[entry + 1] = sizes[i];
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(images[i].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += images[i].length;
  }
  const ico = Buffer.concat([header, ...images]);
  await Promise.all(["public/favicon.ico", "src/app/favicon.ico"].map((file) => fs.writeFile(path.join(root, file), ico)));
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
