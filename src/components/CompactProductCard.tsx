import Image from "next/image";
import { Plus, ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ProductView } from "@/lib/data";
import AddToCartButton from "./AddToCartButton";
import Price from "./Price";
import WishlistButton from "./WishlistButton";

// كارت مصغّر يُستخدم في "قد يعجبك أيضًا" (صفحة المنتج والسلة)
export default function CompactProductCard({ product }: { product: ProductView }) {
  const t = useTranslations("Product");

  return (
    <article className="relative overflow-hidden rounded-lg border border-forest/10 bg-cream">
      <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3]">
        <Image src={product.image} alt="" fill sizes="(min-width: 1024px) 14vw, 46vw" className="object-cover" />
      </Link>
      <WishlistButton slug={product.slug} className="absolute end-2 top-2 size-7 [&_svg]:size-4" />
      <div className="p-3">
        <h3 className="truncate text-xs text-ink sm:text-sm">
          <Link href={`/product/${product.slug}`} className="hover:text-forest">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Price price={product.price} oldPrice={product.oldPrice} className="text-sm font-semibold text-ink" />
          <AddToCartButton
            slug={product.slug}
            wood=""
            label={`${t("addToCart")}: ${product.name}`}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-forest text-cream hover:bg-forest-deep"
          >
            <ShoppingCart size={15} className="lg:hidden" />
            <Plus size={16} className="hidden lg:block" />
          </AddToCartButton>
        </div>
      </div>
    </article>
  );
}
