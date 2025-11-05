"use client";

import dynamic from "next/dynamic";
import PlayerHUD from "@/components/PlayerHUD";

const WorldCanvas = dynamic(() => import("@/components/WorldCanvas"), { ssr: false });

export default function Page() {
  return (
    <main style={{ width: "100vw", height: "100vh" }}>
      <WorldCanvas />
      <PlayerHUD />
    </main>
  );
}
