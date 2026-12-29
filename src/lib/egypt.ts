export interface Governorate {
  value: string;
  en: string;
  ar: string;
}

export const governorates: Governorate[] = [
  { value: "cairo", en: "Cairo", ar: "القاهرة" },
  { value: "giza", en: "Giza", ar: "الجيزة" },
  { value: "alexandria", en: "Alexandria", ar: "الإسكندرية" },
  { value: "qalyubia", en: "Qalyubia", ar: "القليوبية" },
  { value: "port-said", en: "Port Said", ar: "بورسعيد" },
  { value: "suez", en: "Suez", ar: "السويس" },
  { value: "dakahlia", en: "Dakahlia", ar: "الدقهلية" },
  { value: "sharqia", en: "Sharqia", ar: "الشرقية" },
  { value: "gharbia", en: "Gharbia", ar: "الغربية" },
  { value: "monufia", en: "Monufia", ar: "المنوفية" },
  { value: "beheira", en: "Beheira", ar: "البحيرة" },
  { value: "kafr-el-sheikh", en: "Kafr El Sheikh", ar: "كفر الشيخ" },
  { value: "damietta", en: "Damietta", ar: "دمياط" },
  { value: "ismailia", en: "Ismailia", ar: "الإسماعيلية" },
  { value: "fayoum", en: "Fayoum", ar: "الفيوم" },
  { value: "beni-suef", en: "Beni Suef", ar: "بني سويف" },
  { value: "minya", en: "Minya", ar: "المنيا" },
  { value: "assiut", en: "Assiut", ar: "أسيوط" },
  { value: "sohag", en: "Sohag", ar: "سوهاج" },
  { value: "qena", en: "Qena", ar: "قنا" },
  { value: "luxor", en: "Luxor", ar: "الأقصر" },
  { value: "aswan", en: "Aswan", ar: "أسوان" },
  { value: "red-sea", en: "Red Sea", ar: "البحر الأحمر" },
  { value: "new-valley", en: "New Valley", ar: "الوادي الجديد" },
  { value: "matrouh", en: "Matrouh", ar: "مطروح" },
  { value: "north-sinai", en: "North Sinai", ar: "شمال سيناء" },
  { value: "south-sinai", en: "South Sinai", ar: "جنوب سيناء" },
];

// اقتراحات للمدن/المناطق الأكثر طلبًا (الحقل نفسه يقبل أي نص)
export const citySuggestions: Record<string, { en: string; ar: string }[]> = {
  cairo: [
    { en: "New Cairo", ar: "القاهرة الجديدة" },
    { en: "Nasr City", ar: "مدينة نصر" },
    { en: "Maadi", ar: "المعادي" },
    { en: "Heliopolis", ar: "مصر الجديدة" },
    { en: "El Shorouk", ar: "الشروق" },
    { en: "Zamalek", ar: "الزمالك" },
    { en: "Downtown", ar: "وسط البلد" },
  ],
  giza: [
    { en: "6th of October", ar: "6 أكتوبر" },
    { en: "Sheikh Zayed", ar: "الشيخ زايد" },
    { en: "Dokki", ar: "الدقي" },
    { en: "Mohandessin", ar: "المهندسين" },
    { en: "Haram", ar: "الهرم" },
    { en: "Faisal", ar: "فيصل" },
  ],
  alexandria: [
    { en: "Smouha", ar: "سموحة" },
    { en: "Sidi Gaber", ar: "سيدي جابر" },
    { en: "Stanley", ar: "ستانلي" },
    { en: "Miami", ar: "ميامي" },
    { en: "Agami", ar: "العجمي" },
    { en: "Montaza", ar: "المنتزه" },
  ],
  qalyubia: [
    { en: "Shubra El Kheima", ar: "شبرا الخيمة" },
    { en: "Banha", ar: "بنها" },
    { en: "Obour", ar: "العبور" },
  ],
};
