// الأقسام الأساسية: تُستخدم للـ seed وكنسخة احتياطية. المنتجات تُضاف من لوحة الأدمن فقط.

export interface CatalogCategory {
  slug: string;
  nameEn: string;
  nameAr: string;
  image: string;
  order: number;
}

export const categories: CatalogCategory[] = [
  { slug: "desk-accessories", nameEn: "Desk Accessories", nameAr: "إكسسوارات المكتب", image: "/images/cat-desk.jpg", order: 1 },
  { slug: "home-decor", nameEn: "Home Décor", nameAr: "ديكور المنزل", image: "/images/cat-decor.jpg", order: 2 },
  { slug: "storage-organization", nameEn: "Storage & Organization", nameAr: "التخزين والتنظيم", image: "/images/cat-storage.jpg", order: 3 },
  { slug: "office-essentials", nameEn: "Office Essentials", nameAr: "مستلزمات المكتب", image: "/images/cat-office.jpg", order: 4 },
  { slug: "gift-sets", nameEn: "Gift Sets", nameAr: "أطقم الهدايا", image: "/images/cat-gift.jpg", order: 5 },
];
