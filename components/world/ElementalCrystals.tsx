"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { useSphere } from "@react-three/cannon";
import * as THREE from "three";

const CRYSTAL_POSITIONS: [number, number, number, string][] = [
  [4, 1.2, 4, "#8f9bff"],
  [-6, 1.4, -2, "#ff87d6"],
  [-3, 1.2, 9, "#71ffd8"],
  [9, 1.3, -5, "#ffc55e"],
  [14, 1.5, 6, "#8fffcd"]
];

const Crystal = ({ position, color }: { position: [number, number, number]; color: string }) => {
  const [ref] = useSphere<THREE.Group>(() => ({ type: "Static", args: [1], position }));
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const rotationAxis = useMemo(() => new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = (Math.sin(t * 4) + 1) / 2;
    meshRef.current?.setRotationFromAxisAngle(rotationAxis, t * 0.9);
    if (glowRef.current) {
      glowRef.current.scale.setScalar(1 + pulse * 0.35);
      (glowRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + pulse * 0.8;
    }
  });

  return (
    <group ref={ref}>
      <mesh ref={meshRef} castShadow>
        <octahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial
          color={color}
          roughness={0.2}
          metalness={0.5}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </mesh>
      <mesh ref={glowRef} scale={1.6}>
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.4}
          emissive={color}
          emissiveIntensity={0.6}
        />
      </mesh>
      <pointLight position={[0, 1.2, 0]} intensity={1.4} distance={12} color={color} />
    </group>
  );
};

const ElementalCrystals = () => (
  <group>
    {CRYSTAL_POSITIONS.map(([x, y, z, color], index) => (
      <Crystal key={`crystal-${index}`} position={[x, y, z]} color={color} />
    ))}
  </group>
);

export default ElementalCrystals;
