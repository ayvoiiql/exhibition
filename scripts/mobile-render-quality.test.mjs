import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import path from "node:path";
import sharp from "sharp";

async function loadRenderQuality() {
  try {
    return await import("../src/renderQuality.ts");
  } catch {
    return {};
  }
}

test("mobile rendering keeps high-density edges antialiased", async () => {
  const quality = await loadRenderQuality();

  assert.equal(
    typeof quality.getRenderQuality,
    "function",
    "getRenderQuality must define the mobile rendering profile",
  );

  assert.deepEqual(quality.getRenderQuality(true), {
    dpr: [1, 1.5],
    antialias: true,
  });
});

test("artwork texture filtering uses available anisotropy up to eight", async () => {
  const quality = await loadRenderQuality();

  assert.equal(
    typeof quality.getTextureAnisotropy,
    "function",
    "getTextureAnisotropy must define the texture filtering profile",
  );

  assert.equal(quality.getTextureAnisotropy(16), 8);
  assert.equal(quality.getTextureAnisotropy(4), 4);
  assert.equal(quality.getTextureAnisotropy(0), 1);
});

test("the high-resolution Room A derivative is generated at 1536px", async () => {
  const imagePath = path.resolve("public/artworks/artwork-a-02.webp");
  await access(imagePath);
  const metadata = await sharp(imagePath).metadata();

  assert.equal(Math.max(metadata.width ?? 0, metadata.height ?? 0), 1536);
});

test("Room A keeps all decoded pixels of the small hero original", async () => {
  const { detailImage } = await loadRenderQuality();
  const image = "/artworks/artwork-a-01.webp";
  assert.equal(detailImage(image), image);
  const original = await sharp("../A/artwork-a-01.jpg").rotate().raw().toBuffer();
  const hero = await sharp("public" + image).raw().toBuffer();
  assert.ok(original.equals(hero), "the hero WebP must be lossless");
});

test("Room A detail files retain the source aspect ratio without upscaling", async () => {
  const { detailImage } = await loadRenderQuality();
  for (let i = 2; i <= 8; i++) {
    const id = `artwork-a-0${i}`;
    const url = detailImage(`/artworks/${id}.webp`);
    assert.equal(detailImage(url), url);
    const source = await sharp(`../A/${id}.jpg`).metadata();
    const detail = await sharp("public" + url).metadata();
    assert.equal(Math.max(detail.width, detail.height), 2048);
    assert.ok(detail.width <= source.width && detail.height <= source.height);
    assert.ok(Math.abs(detail.width - detail.height * source.width / source.height) <= 1);
  }
  for (const room of ["b", "c"]) {
    const url = `/artworks/artwork-${room}-02.webp`;
    assert.equal(detailImage(url), url);
  }
});
