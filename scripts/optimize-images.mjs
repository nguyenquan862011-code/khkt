/**
 * Sinh bản WebP + AVIF cho ảnh trong public/images để <picture> trong SmartImage
 * tự chọn định dạng nhẹ nhất. Bản JPEG gốc được giữ làm phương án dự phòng.
 *
 * Chạy: npm run optimize:images
 */
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOTS = ["public/images"];
const MAX_WIDTH = 1800;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (/\.(jpe?g|png)$/i.test(entry.name)) files.push(full);
  }
  return files;
}

async function convert(file) {
  const base = file.replace(/\.(jpe?g|png)$/i, "");
  const webp = `${base}.webp`;
  const avif = `${base}.avif`;

  const source = sharp(file).rotate();
  const metadata = await source.metadata();
  const pipeline = () =>
    sharp(file)
      .rotate()
      .resize({ width: Math.min(metadata.width ?? MAX_WIDTH, MAX_WIDTH), withoutEnlargement: true });

  let made = 0;
  const webpExists = await stat(webp).catch(() => null);
  if (!webpExists || webpExists.mtimeMs < (await stat(file)).mtimeMs) {
    await pipeline().webp({ quality: 80, effort: 5 }).toFile(webp);
    made += 1;
  }

  const avifExists = await stat(avif).catch(() => null);
  if (!avifExists || avifExists.mtimeMs < (await stat(file)).mtimeMs) {
    await pipeline().avif({ quality: 58, effort: 4 }).toFile(avif);
    made += 1;
  }

  if (made > 0) {
    const [w, a] = await Promise.all([stat(webp), stat(avif)]);
    console.log(`✓ ${path.basename(file)} → webp ${(w.size / 1024).toFixed(0)} kB, avif ${(a.size / 1024).toFixed(0)} kB`);
  }
  return made;
}

const all = [];
for (const root of ROOTS) {
  all.push(...(await walk(root)));
}

console.log(`Đang tối ưu ${all.length} ảnh…`);
let changed = 0;
for (const file of all) {
  try {
    changed += await convert(file);
  } catch (error) {
    console.warn(`Bỏ qua ${file}: ${error.message}`);
  }
}
console.log(`Hoàn tất: ${changed} tệp WebP/AVIF được tạo hoặc cập nhật.`);
