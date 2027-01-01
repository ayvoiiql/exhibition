import { fileURLToPath } from "node:url";
import sharp from "sharp";
const atlas = new URL("atlas.png", import.meta.url);
await sharp(fileURLToPath(atlas)).blur(1.35).webp({quality: 96}).toFile(
  fileURLToPath(new URL("../../public/materials/room-a-cycles.webp", import.meta.url))
);
