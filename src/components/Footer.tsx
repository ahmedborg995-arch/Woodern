import Image from "next/image";
import { Leaf } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import NewsletterForm from "./NewsletterForm";
import { FacebookIcon, InstagramIcon, PinterestIcon, YoutubeIcon } from "./SocialIcons";

const quick = [
  { href: "/", key: "home" },
  { href: "/shop", key: "shop" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

const care = [
  { href: "/shipping", key: "shipping" },
  { href: "/returns", key: "returns" },
  { href: "/faqs", key: "faqs" },
  { href: "/contact", key: "support" },
] as const;

const socials = [
  { name: "Facebook", Icon: FacebookIcon },
  { name: "Instagram", Icon: InstagramIcon },
  { name: "YouTube", Icon: YoutubeIcon },
  { name: "Pinterest", Icon: PinterestIcon },
];

export default function Footer() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  const brand = useTranslations("Hero")("title");
  const colTitle = "mb-4 text-sm font-medium text-cream";
  const link = "text-sm text-cream/75 transition-colors hover:text-cream";

  return (
    <footer className="bg-forest-deep text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.4fr]">
        <div>
          <Image src="/images/logo.png" alt="" width={64} height={45} className="brightness-0 invert opacity-80" />
          <p className="font-display mt-2 text-3xl tracking-wide rtl:tracking-normal">{brand}</p>
          <p className="mt-1 text-xs tracking-[0.2em] text-cream/70 rtl:tracking-normal">{t("tagline")}</p>
        </div>

        <nav aria-label={t("quickLinks")}>
          <h2 className={colTitle}>{t("quickLinks")}</h2>
          <ul className="space-y-2.5">
            {quick.map(({ href, key }) => (
              <li key={key}>
                <Link href={href} className={link}>
                  {nav(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("customerCare")}>
          <h2 className={colTitle}>{t("customerCare")}</h2>
          <ul className="space-y-2.5">
            {care.map(({ href, key }) => (
              <li key={key}>
                <Link href={href} className={link}>
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={colTitle}>{t("followUs")}</h2>
          <ul className="flex gap-3">
            {socials.map(({ name, Icon }) => (
              <li key={name}>
                <a
                  href="#"
                  aria-label={name}
                  className="grid size-9 place-items-center rounded-full bg-sand text-forest transition-colors hover:bg-white"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={colTitle}>{t("newsletterTitle")}</h2>
          <p className="mb-3 text-sm text-cream/75">{t("newsletterText")}</p>
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-cream/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-cream/70 sm:px-6 sm:flex-row">
          <p>{t("rights", { year: new Date().getFullYear() })}</p>
          <nav className="flex gap-4">
            <Link href="/privacy" className="underline underline-offset-2 hover:text-cream">
              {t("privacy")}
            </Link>
            <Link href="/terms" className="underline underline-offset-2 hover:text-cream">
              {t("terms")}
            </Link>
          </nav>
          <p className="flex items-center gap-2">
            <Leaf size={14} aria-hidden="true" />
            {t("inspired")}
          </p>
        </div>
      </div>
    </footer>
  );
}
