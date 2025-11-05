"use client";

import { useMemo } from "react";
import { usePlane } from "@react-three/cannon";
import * as THREE from "three";

const Terrain = () => {
  const [ref] = usePlane<THREE.Mesh>(() => ({ rotation: [-Math.PI / 2, 0, 0], position: [0, 0, 0] }));

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(160, 160, 120, 120);
    geo.rotateX(-Math.PI / 2);
    const position = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const noise = Math.sin(x * 0.08) * Math.cos(z * 0.08) * 1.6 + Math.sin(x * 0.15) * 0.8;
      position.setY(i, noise);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group>
      <mesh ref={ref} geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial
          color="#23334d"
          roughness={0.9}
          metalness={0.1}
          emissive="#0d182d"
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial
          color="#223358"
          transparent
          opacity={0.25}
          emissive="#0d2347"
          emissiveIntensity={0.7}
        />
      </mesh>
    </group>
  );
};

export default Terrain;
