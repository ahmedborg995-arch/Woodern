import Image from "next/image";
import { ShoppingCart, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ProductView } from "@/lib/data";
import AddToCartButton from "./AddToCartButton";
import Price from "./Price";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ product }: { product: ProductView }) {
  const t = useTranslations("Products");
  const filled = Math.round(product.rating);

  return (
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl bg-sand transition duration-300 ease-out hover:-translate-y-2 hover:shadow-xl focus-within:-translate-y-2 focus-within:shadow-xl">
      <div className="relative block aspect-[3/2] overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 22vw, 45vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
        />
      </div>
      <WishlistButton slug={product.slug} className="absolute end-3 top-3 z-10" />

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-sm font-medium text-ink group-hover:text-forest">
          {/* after:inset-0 يجعل الكارت كله رابطًا لصفحة المنتج */}
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-ink/70">
          <span className="flex" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                size={12}
                className={i < filled ? "fill-amber-600 text-amber-600" : "text-amber-600/40"}
              />
            ))}
          </span>
          <span>
            {product.rating.toFixed(1)}
            {product.reviewCount > 0 && ` (${product.reviewCount})`}
          </span>
          <span className="sr-only">{`${product.rating} / 5`}</span>
        </div>
        <Price price={product.price} oldPrice={product.oldPrice} className="text-base font-medium text-ink" />
        <AddToCartButton
          slug={product.slug}
          wood=""
          showAddedText
          className="relative z-10 mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-medium text-cream transition-colors hover:bg-forest-deep"
        >
          <ShoppingCart size={14} aria-hidden="true" />
          {t("addToCart")}
        </AddToCartButton>
      </div>
    </article>
  );
}
