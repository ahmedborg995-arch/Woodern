// وصف كل لقطة (alt)، ومفتاحه اسم ملف الصورة. أضف سطرًا لكل صورة جديدة
const alts: Record<string, { ar: string; en: string }> = {
  "a3ca5cf3-81a2-4374-a23a-b595dab420d1.png": {
    ar: "الترابيزة أمام كنبة خضراء، عليها مج ومناديل وكتب",
    en: "The table in front of a green sofa, with a mug, tissues and books",
  },
  "c45bd6aa-d423-490d-a287-b305cc0458e2.png": {
    ar: "الترابيزة في ليفنج بإضاءة دافئة وكنبة بيج",
    en: "The table in a warmly lit living room with a beige sofa",
  },
  "8ec2b74e-4c9a-4def-9861-59e09959306e.png": {
    ar: "الترابيزة في ليفنج جنب الكنبة وكرسي فوتيه",
    en: "The table in a living room next to a sofa and an armchair",
  },
  "be1e4c86-be1b-4ba8-8bf3-d49c60534f12.png": {
    ar: "الترابيزة في ليفنج مع كنبة ركنة رمادي ووحدة تلفزيون",
    en: "The table with a grey corner sofa and a TV unit",
  },
  "fb952741-afb0-4c98-8624-7231737eaf37.png": {
    ar: "الترابيزة في ريسبشن مكتب",
    en: "The table in an office reception",
  },
  "d2aac248-6fa5-4c25-bae3-3d9f4a9ced35.png": {
    ar: "مقاسات الترابيزة: الطول 94 سم، العرض 55 سم، الارتفاع 40 سم",
    en: "Table dimensions: 94 cm long, 55 cm wide, 40 cm high",
  },
};

export function imageAlt(src: string, locale: string, fallback: string) {
  const entry = alts[src.split("/").pop() ?? ""];
  return entry ? entry[locale === "ar" ? "ar" : "en"] : fallback;
}
