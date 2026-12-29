import { governorates } from "./egypt";

export interface ContactForm {
  email: string;
  phone: string;
  fullName: string;
  governorate: string;
  city: string;
  address: string;
}

export type FieldError = "required" | "email" | "phone" | "fullName" | "address";
export type FormErrors = Partial<Record<keyof ContactForm, FieldError>>;

// موبايل مصري: 010 / 011 / 012 / 015 مع أو بدون كود الدولة
const PHONE_RE = /^(?:\+?20|0)?1[0125]\d{8}$/;

export function normalizePhone(raw: string) {
  const digits = raw.replace(/[\s\-()]/g, "");
  const m = digits.match(/^(?:\+?20|0)?(1[0125]\d{8})$/);
  return m ? `0${m[1]}` : digits;
}

// أرقام عربية/هندية → إنجليزية
export function toEnglishDigits(s: string) {
  return s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function validateContact(f: ContactForm): FormErrors {
  const e: FormErrors = {};

  const phone = toEnglishDigits(f.phone).replace(/[\s\-()]/g, "");
  if (!phone) e.phone = "required";
  else if (!PHONE_RE.test(phone)) e.phone = "phone";

  const name = f.fullName.trim();
  if (!name) e.fullName = "required";
  else if (name.length < 3 || name.length > 100) e.fullName = "fullName";

  if (!f.governorate) e.governorate = "required";
  else if (!governorates.some((g) => g.value === f.governorate)) e.governorate = "required";

  if (!f.city.trim()) e.city = "required";

  const address = f.address.trim();
  if (!address) e.address = "required";
  else if (address.length < 8 || address.length > 300) e.address = "address";
  return e;
}
