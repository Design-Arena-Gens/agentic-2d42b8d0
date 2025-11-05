"use client";

import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Stars } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import PlayerController from "./PlayerController";
import Terrain from "./Terrain";
import FloatingIslands from "./FloatingIslands";
import EnemySquad from "./EnemySquad";
import ElementalCrystals from "./ElementalCrystals";

export default function Experience() {
  const skyRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (skyRef.current) {
      skyRef.current.rotation.y = elapsed * 0.02;
    }
  });

  return (
    <group>
      <Environment preset="sunset" background={false}>
        <Lightformer form="ring" intensity={1.2} rotation-x={Math.PI / 2} position={[0, 15, -20]} scale={20} />
        <Lightformer form="rect" intensity={3} position={[10, 4, -10]} scale={6} color="#a964ff" />
      </Environment>
      <group ref={skyRef}>
        <Stars radius={120} depth={50} factor={3} count={5000} fade speed={0.8} />
      </group>
      <hemisphereLight args={["#6da9ff", "#1a2040", 1]} position={[0, 30, 0]} />
      <Terrain />
      <FloatingIslands />
      <ElementalCrystals />
      <EnemySquad />
      <PlayerController />
    </group>
  );
}
