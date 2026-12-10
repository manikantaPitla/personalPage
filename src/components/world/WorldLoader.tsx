"use client";

import dynamic from "next/dynamic";
import type { WorldData } from "./types";

// three.js is large and browser-only, so it loads on this route only.
const World = dynamic(() => import("./World"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 grid place-items-center text-sm text-text-muted">
      Building the island…
    </div>
  ),
});

export default function WorldLoader({ data }: { data: WorldData }) {
  return <World data={data} />;
}
