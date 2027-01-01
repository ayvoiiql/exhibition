import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {
  ARTWORK_MAX_DIMENSION,
  ARTWORK_WEBP_QUALITY,
  ROOM_A_DETAIL_DIMENSION,
  detailImage,
} from "../src/renderQuality.ts";

const files = Array.from({ length: 8 }, (_, index) =>
  `artwork-a-${String(index + 1).padStart(2, "0")}.jpg`,
);
const sourceDir = path.resolve("../A");
const outputDir = path.resolve("public/artworks");

await mkdir(path.join(outputDir, "detail"), { recursive: true });

for (const file of files) {
  const source = path.join(sourceDir, file);
  const output = path.join(outputDir, file.replace(/\.jpg$/i, ".webp"));

  const detail = detailImage("/artworks/" + path.basename(output));
  const hero = file === "artwork-a-01.jpg";
  await sharp(source)
    .rotate()
    .resize({
      width: ARTWORK_MAX_DIMENSION,
      height: ARTWORK_MAX_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp(hero ? { lossless: true, effort: 5 } : { quality: ARTWORK_WEBP_QUALITY, effort: 5 })
    .toFile(output);

  if (!hero) {
    const info = await sharp(source)
      .rotate()
      .resize(ROOM_A_DETAIL_DIMENSION, ROOM_A_DETAIL_DIMENSION, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 93, effort: 5, smartSubsample: true })
      .toFile(path.join("public", detail));
    console.log(`${detail}: ${info.width}x${info.height}`);
  }

  const metadata = await sharp(output).metadata();
  console.log(`${path.basename(output)}: ${metadata.width}x${metadata.height}`);
}
