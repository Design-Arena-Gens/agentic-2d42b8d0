"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/lib/store";

const StatBar = ({ label, current, max, color }: { label: string; current: number; max: number; color: string }) => {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100));
  return (
    <div className="status-item ui-card" style={{ padding: "0.75rem 1rem" }}>
      <strong>{label}</strong>
      <span>{Math.round(current)}</span>
      <div
        style={{
          height: "0.4rem",
          width: "100%",
          background: "rgba(255,255,255,0.1)",
          borderRadius: "999px",
          marginTop: "0.4rem",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            transition: "width 0.2s ease",
            background: color,
            boxShadow: `0 0 10px ${color}`
          }}
        />
      </div>
    </div>
  );
};

export default function PlayerHUD() {
  const stats = useGameStore((state) => state.stats);
  const comboLevel = useGameStore((state) => state.comboLevel);
  const [timeOfDay, setTimeOfDay] = useState(6.2);
  const [fps, setFps] = useState(0);

  useEffect(() => {
    let lastTick = performance.now();
    let frames = 0;
    let raf: number;

    const loop = () => {
      const now = performance.now();
      frames++;
      if (now > lastTick + 500) {
        setFps(Math.round((frames * 1000) / (now - lastTick)));
        frames = 0;
        lastTick = now;
      }
      setTimeOfDay((prev) => (prev + 0.001) % 24);
      raf = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="ui-overlay">
      <div className="ui-card">
        <strong>Skybound Realms</strong>
        <p style={{ opacity: 0.7 }}>
          Embark on an elemental sprint. Use <kbd>WASD</kbd> to glide, <kbd>Space</kbd> to soar, <kbd>Shift</kbd> to dash, and click to unleash energy arcs.
        </p>
      </div>
      <div className="controls">
        <div className="ui-card" style={{ flex: 1 }}>
          <div className="status-grid">
            <StatBar label="Vitality" current={stats.health} max={100} color="#ff6d9a" />
            <StatBar label="Stamina" current={stats.stamina} max={100} color="#6df3ff" />
            <StatBar label="Resonance" current={stats.energy} max={100} color="#b87dff" />
          </div>
        </div>
        <div className="ui-card" style={{ minWidth: "220px" }}>
          <strong>Battleflow</strong>
          <p style={{ fontSize: "2.4rem", letterSpacing: "0.08em", color: "#9ee2ff" }}>x{comboLevel}</p>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", opacity: 0.7 }}>
            <span>FPS {fps}</span>
            <span>Cycle {timeOfDay.toFixed(1)}h</span>
          </div>
        </div>
      </div>
    </div>
  );
}
