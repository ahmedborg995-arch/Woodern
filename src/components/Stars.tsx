import { Star } from "lucide-react";

// نجوم بتقييم كسري (مثلًا 4.9 → أربع نجوم ونصف تقريبًا)
export default function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  const pct = (Math.round(rating * 2) / 2 / 5) * 100;
  const row = (cls: string) => (
    <span className="flex">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={size} className={cls} />
      ))}
    </span>
  );
  return (
    <span className="relative inline-flex" aria-hidden="true">
      {row("text-amber-600/35")}
      <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${pct}%` }}>
        {row("fill-amber-600 text-amber-600 shrink-0")}
      </span>
    </span>
  );
}
