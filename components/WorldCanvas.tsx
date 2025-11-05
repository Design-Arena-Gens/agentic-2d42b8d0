"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls, Loader, type KeyboardControlsEntry } from "@react-three/drei";
import { Physics } from "@react-three/cannon";
import Experience from "./world/Experience";

type Action =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "jump"
  | "dash"
  | "attack";

const keyMap: KeyboardControlsEntry<Action>[] = [
  { name: "forward", keys: ["w", "ArrowUp"] },
  { name: "backward", keys: ["s", "ArrowDown"] },
  { name: "left", keys: ["a", "ArrowLeft"] },
  { name: "right", keys: ["d", "ArrowRight"] },
  { name: "jump", keys: [" "] },
  { name: "dash", keys: ["Shift"] },
  { name: "attack", keys: ["Mouse0"] }
];

export default function WorldCanvas() {
  return (
    <>
      <KeyboardControls map={keyMap}>
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 4, 12], fov: 55 }}>
          <color attach="background" args={["#060b17"]} />
          <fog attach="fog" args={["#060b17", 45, 120]} />
          <Suspense fallback={null}>
            <Physics gravity={[0, -30, 0]} allowSleep={false} broadphase="SAP">
              <Experience />
            </Physics>
          </Suspense>
          <ambientLight intensity={0.4} />
          <directionalLight
            castShadow
            position={[18, 30, 10]}
            intensity={1.4}
            shadow-mapSize={2048}
            shadow-camera-near={1}
            shadow-camera-far={120}
            shadow-camera-top={50}
            shadow-camera-bottom={-35}
            shadow-camera-left={-50}
            shadow-camera-right={50}
            color="#8fb8ff"
          />
          <pointLight position={[-20, 15, -10]} intensity={0.4} color="#3f76ff" />
          <pointLight position={[15, 4, 25]} intensity={0.6} color="#ff6da7" />
        </Canvas>
      </KeyboardControls>
      <Loader />
    </>
  );
}
