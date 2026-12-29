import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ProductView, ViewMode } from "@/lib/data";
import AddToCartButton from "./AddToCartButton";
import Price from "./Price";
import WishlistButton from "./WishlistButton";

export default function ShopProductCard({ product, view }: { product: ProductView; view: ViewMode }) {
  const t = useTranslations("Shop");
  const p = useTranslations("Products");
  const href = `/product/${product.slug}`;

  const badge = product.badge ? (
    <span className="absolute start-3 top-3 rounded-full bg-forest px-3 py-1 text-xs font-medium text-amber-100">
      {t(`badge.${product.badge}` as "badge.best-seller")}
    </span>
  ) : null;

  const cartBtn = (
    <AddToCartButton
      slug={product.slug}
      wood=""
      label={`${p("addToCart")}: ${product.name}`}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-forest text-cream transition-colors hover:bg-forest-deep"
    >
      <ShoppingCart size={20} />
    </AddToCartButton>
  );

  if (view === "list") {
    return (
      <article className="relative flex overflow-hidden rounded-xl border border-forest/10 bg-cream shadow-sm">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block w-36 shrink-0 sm:w-56">
          <Image src={product.image} alt="" fill sizes="224px" className="object-cover" />
          {badge}
        </Link>
        <div className="flex flex-1 flex-col justify-between gap-3 p-4 pe-14 sm:p-5">
          <div>
            <h3 className="font-medium text-ink">
              <Link href={href} className="hover:text-forest">
                {product.name}
              </Link>
            </h3>
            <p className="mt-1 line-clamp-2 hidden text-sm text-ink/70 sm:block">{product.desc}</p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Price price={product.price} oldPrice={product.oldPrice} className="text-lg font-semibold text-ink" />
            {cartBtn}
          </div>
        </div>
        <WishlistButton slug={product.slug} className="absolute end-3 top-3 bg-sand" />
      </article>
    );
  }

  return (
    <article className="group relative overflow-hidden rounded-xl border border-forest/10 bg-cream shadow-sm">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden">
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 28vw, 46vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>
      {badge}
      <WishlistButton slug={product.slug} className="absolute end-3 top-3" />
      <div className="flex items-end justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm text-ink sm:text-base">
            <Link href={href} className="hover:text-forest">
              {product.name}
            </Link>
          </h3>
          <Price price={product.price} oldPrice={product.oldPrice} className="mt-2 text-lg font-semibold text-ink" />
        </div>
        {cartBtn}
      </div>
    </article>
  );
}
