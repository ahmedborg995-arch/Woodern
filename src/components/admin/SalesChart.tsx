"use client";

import { useAdminLang } from "./AdminLang";

interface Point {
  label: string;
  revenue: number;
  orders: number;
}

const W = 760;
const H = 300;
const L = 52;
const R = 40;
const T = 16;
const B = 32;

function niceMax(v: number, step = 5) {
  if (v <= 0) return step;
  const exp = 10 ** Math.floor(Math.log10(v));
  const f = v / exp;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return Math.max(step, Math.ceil((nf * exp) / step) * step);
}

// منحنى ناعم لا يتجاوز القيم (monotone cubic)
function smooth(pts: [number, number][]) {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  const t: number[] = new Array(n);
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = t[i + 1] = 0;
    } else {
      const a = t[i] / m[i];
      const b = t[i + 1] / m[i];
      const s = a * a + b * b;
      if (s > 9) {
        const tau = 3 / Math.sqrt(s);
        t[i] = tau * a * m[i];
        t[i + 1] = tau * b * m[i];
      }
    }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    d += `C${pts[i][0] + dx[i] / 3},${pts[i][1] + (t[i] * dx[i]) / 3} ${pts[i + 1][0] - dx[i] / 3},${pts[i + 1][1] - (t[i + 1] * dx[i]) / 3} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

const tick = (v: number) => (v >= 1000 ? `${Number((v / 1000).toFixed(1))}K` : String(Math.round(v)));

export default function SalesChart({ data }: { data: Point[] }) {
  const { tr } = useAdminLang();
  const iw = W - L - R;
  const ih = H - T - B;
  const maxRev = niceMax(Math.max(0, ...data.map((d) => d.revenue)));
  const maxOrd = niceMax(Math.max(0, ...data.map((d) => d.orders)));
  const x = (i: number) => L + (data.length <= 1 ? iw / 2 : (i * iw) / (data.length - 1));
  const base = T + ih;
  const yRev = (v: number) => base - (v / maxRev) * ih;
  const yOrd = (v: number) => base - (v / maxOrd) * ih;

  const rev: [number, number][] = data.map((d, i) => [x(i), yRev(d.revenue)]);
  const ord: [number, number][] = data.map((d, i) => [x(i), yOrd(d.orders)]);
  const revPath = smooth(rev);
  const area = data.length > 1 ? `${revPath}L${x(data.length - 1)},${base}L${x(0)},${base}Z` : "";
  const step = Math.max(1, Math.ceil(data.length / 7));
  const empty = data.every((d) => d.revenue === 0 && d.orders === 0);

  return (
    <div dir="ltr">
      <div className="mb-2 flex justify-end gap-5 text-xs text-ink/80">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-6 bg-forest" aria-hidden="true" />
          {tr("Revenue (EGP)")}
        </span>
        <span className="flex items-center gap-2">
          <span className="w-6 border-t-2 border-dotted border-wood" aria-hidden="true" />
          {tr("Orders")}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr("Revenue and orders per day for the selected period")} className="h-auto w-full">
        <defs>
          <linearGradient id="rev-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2f4a2f" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#2f4a2f" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3, 4, 5].map((i) => {
          const y = base - (i / 5) * ih;
          return (
            <g key={i}>
              <line x1={L} x2={W - R} y1={y} y2={y} stroke="#2f4a2f" strokeOpacity="0.1" />
              <text x={L - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#2b2a26" fillOpacity="0.7">
                {tick((maxRev * i) / 5)}
              </text>
              <text x={W - R + 8} y={y + 4} textAnchor="start" fontSize="11" fill="#2b2a26" fillOpacity="0.7">
                {tick((maxOrd * i) / 5)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) =>
          i % step === 0 ? (
            <text key={d.label + i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#2b2a26" fillOpacity="0.7">
              {d.label}
            </text>
          ) : null,
        )}

        {area && <path d={area} fill="url(#rev-fill)" />}
        <path d={revPath} fill="none" stroke="#2f4a2f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <path d={smooth(ord)} fill="none" stroke="#b4722f" strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" />

        {empty && (
          <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="14" fill="#2b2a26" fillOpacity="0.6">
            {tr("No sales in this period")}
          </text>
        )}
      </svg>

      <table className="sr-only">
        <caption>{tr("Daily revenue and orders")}</caption>
        <thead>
          <tr>
            <th>{tr("Date")}</th>
            <th>{tr("Revenue (EGP)")}</th>
            <th>{tr("Orders")}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={d.label + i}>
              <td>{d.label}</td>
              <td>{d.revenue}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
