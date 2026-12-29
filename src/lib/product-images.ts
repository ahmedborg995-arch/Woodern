import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// الصور المرفوعة تتحفظ في فولدر uploads بجانب المشروع (خارج public حتى تظهر بعد الـ build)
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const UPLOAD_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

// نحدد النوع من محتوى الملف نفسه وليس من الاسم
function sniff(b: Buffer) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function saveImage(file: File): Promise<string | null> {
  if (file.size > MAX_IMAGE_BYTES) return null;
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) return null;
  const name = `${randomUUID()}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}

export async function removeUploads(urls: string[]) {
  for (const url of urls) {
    const name = url.replace("/uploads/", "");
    if (url.startsWith("/uploads/") && UPLOAD_NAME.test(name)) await unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
  }
}
