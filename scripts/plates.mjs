// npm run plates -- vault source.png (also works for the other shots)
import sharp from "sharp";
const [name, input] = process.argv.slice(2);
if (
  ![
    "vault",
    "vault-tall",
    "hall",
    "hall-tall",
    "wheel",
    "rear",
    "cockpit",
    "console",
    "threshold",
    "aero",
    "green",
    "silver",
    "bench",
    "heritage",
    "lounge",
  ].includes(name) ||
  !input
) {
  throw Error("Pass a registered plate name and its source file");
}
const result = await sharp(input)
  .webp({ quality: 92, effort: 6 })
  .toFile(`public/collection/${name}.webp`);
console.log(name, result.width, result.height, result.size);
