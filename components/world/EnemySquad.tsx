"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useSphere } from "@react-three/cannon";
import * as THREE from "three";

const enemyPresets = [
  { position: new THREE.Vector3(6, 3, -6), color: "#ff6d8a", orbitSpeed: 0.6 },
  { position: new THREE.Vector3(-4, 2.5, 5), color: "#ffd76d", orbitSpeed: 0.45 },
  { position: new THREE.Vector3(0, 4, 12), color: "#8b9dff", orbitSpeed: 0.72 }
];

const FloatingEnemy = ({ origin, color, orbitSpeed }: { origin: THREE.Vector3; color: string; orbitSpeed: number }) => {
  const [ref, api] = useSphere<THREE.Group>(() => ({ type: "Kinematic", args: [0.9], position: origin.toArray() }));
  const radius = useMemo(() => 4 + Math.random() * 3, []);
  const heightOffset = useMemo(() => Math.random() * 2, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * orbitSpeed;
    const x = origin.x + Math.cos(t) * radius;
    const z = origin.z + Math.sin(t) * radius;
    const y = origin.y + Math.sin(t * 1.5) * 1.5 + heightOffset;
    api.position.set(x, y, z);
    api.rotation.set(0, t, 0);
    if (ref.current) {
      ref.current.rotation.x = Math.sin(t * 2) * 0.4;
      ref.current.rotation.z = Math.cos(t * 2) * 0.4;
    }
  });

  return (
    <group ref={ref}>
      <mesh>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>
      <mesh scale={[1.6, 0.2, 1.6]} position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.8, 48]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} transparent opacity={0.6} />
      </mesh>
      <pointLight position={[0, 0.6, 0]} intensity={1.6} color={color} distance={8} decay={2} />
    </group>
  );
};

const EnemySquad = () => (
  <group>
    {enemyPresets.map((preset, index) => (
      <FloatingEnemy key={`enemy-${index}`} origin={preset.position} color={preset.color} orbitSpeed={preset.orbitSpeed} />
    ))}
  </group>
);

export default EnemySquad;
