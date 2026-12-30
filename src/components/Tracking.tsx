"use client";

import { useEffect } from "react";
import { captureUtm, initTracking, track } from "@/lib/analytics";

export default function Tracking() {
  useEffect(() => {
    captureUtm();
    initTracking();
  }, []);
  return null;
}

export function TrackView({ slug, name, price }: { slug: string; name: string; price: number }) {
  useEffect(() => {
    track("view", [{ slug, name, price, qty: 1 }], price);
  }, [slug, name, price]);
  return null;
}
