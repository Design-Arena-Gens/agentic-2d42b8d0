"use client";

import { useMemo } from "react";
import { useBox } from "@react-three/cannon";
import * as THREE from "three";

const ISLAND_POSITIONS: [number, number, number][] = [
  [12, 6, -8],
  [-16, 8, -14],
  [22, 12, 14],
  [-8, 10, 18],
  [0, 14, -22]
];

const Island = ({ position }: { position: [number, number, number] }) => {
  const [ref] = useBox<THREE.Mesh>(() => ({ type: "Static", args: [6, 1.5, 6], position }));
  const glowIntensity = useMemo(() => 0.4 + Math.random() * 0.3, []);
  const auraOpacity = useMemo(() => 0.3 + Math.random() * 0.2, []);

  return (
    <group>
      <mesh ref={ref} position={position} castShadow receiveShadow>
        <icosahedronGeometry args={[3.6, 1]} />
        <meshStandardMaterial color="#2e4c73" roughness={0.8} metalness={0.05} />
      </mesh>
      <mesh position={[position[0], position[1] + 1.5, position[2]]} castShadow>
        <sphereGeometry args={[2.6, 32, 32]} />
        <meshStandardMaterial color="#66c4ff" emissive="#3ad4ff" emissiveIntensity={glowIntensity} transparent opacity={auraOpacity} />
      </mesh>
      <pointLight position={[position[0], position[1] + 5, position[2]]} intensity={0.6} color="#88c0ff" distance={18} />
    </group>
  );
};

const FloatingIslands = () => (
  <group>
    {ISLAND_POSITIONS.map((position, index) => (
      <Island key={`island-${index}`} position={position} />
    ))}
  </group>
);

export default FloatingIslands;
