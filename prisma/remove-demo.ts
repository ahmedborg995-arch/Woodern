// يتشغل مرة واحدة: يمسح المنتجات الافتراضية وصورها
// أضف --orders لمسح الطلبات التجريبية التي تحتوي على منتجات افتراضية فقط
import { rm } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";

const slugs = [
  "desk-organizer-box", "wooden-phone-stand", "wooden-pen-holder", "wooden-tissue-box",
  "wooden-storage-box", "wooden-file-holder", "wooden-serving-tray", "wooden-calendar",
];
const images = [
  "organizer-1", "p-organizer", "p-phone-stand", "p-pen-holder", "p-tissue-box",
  "p-storage-box", "p-file-holder", "p-serving-tray", "p-calendar",
];

const prisma = new PrismaClient();

async function main() {
  const { count } = await prisma.product.deleteMany({ where: { slug: { in: slugs } } });
  console.log(`Deleted ${count} demo products.`);

  if (process.argv.includes("--orders")) {
    const res = await prisma.order.deleteMany({ where: { items: { every: { productSlug: { in: slugs } } } } });
    console.log(`Deleted ${res.count} demo orders.`);
  }

  // لا نمسح صورة يستخدمها منتج متبقي
  const left = await prisma.product.findMany({ select: { image: true, gallery: true } });
  const used = left.map((p) => `${p.image},${p.gallery}`).join(",");
  for (const name of images) {
    if (!used.includes(`/images/${name}.jpg`)) await rm(`public/images/${name}.jpg`, { force: true });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
