"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useSphere } from "@react-three/cannon";
import * as THREE from "three";
import { useGameStore } from "@/lib/store";

const PLAYER_RADIUS = 0.7;
const BASE_SPEED = 13;
const DASH_SPEED = 25;
const JUMP_FORCE = 11.5;

type Action =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "jump"
  | "dash"
  | "attack";

export default function PlayerController() {
  const { camera } = useThree();
  const velocity = useRef(new THREE.Vector3());
  const direction = useMemo(() => new THREE.Vector3(), []);
  const frontVector = useMemo(() => new THREE.Vector3(), []);
  const sideVector = useMemo(() => new THREE.Vector3(), []);
  const scaleVector = useMemo(() => new THREE.Vector3(), []);
  const playerMesh = useRef<THREE.Group>(null);
  const grounded = useRef(false);
  const dashCooldown = useRef(0);
  const dashTimer = useRef(0);
  const attackTimer = useRef(0);

  const consumeStamina = useGameStore((state) => state.consumeStamina);
  const regenStamina = useGameStore((state) => state.regenStamina);
  const setCombo = useGameStore((state) => state.setCombo);
  const stamina = useGameStore((state) => state.stats.stamina);

  const [subscribeKeys, getKeys] = useKeyboardControls<Action>();

  const [ref, api] = useSphere<THREE.Group>(
    () => ({
      mass: 1,
      args: [PLAYER_RADIUS],
      position: [0, 4, 0],
      angularDamping: 0.9,
      linearDamping: 0.1,
      allowSleep: false
    })
  );

  useEffect(() => api.velocity.subscribe((v) => velocity.current.fromArray(v)), [api.velocity]);

  useEffect(
    () =>
      subscribeKeys(
        (state) => state.jump,
        (pressed) => {
          if (!pressed || !grounded.current) return;
          api.velocity.set(velocity.current.x, JUMP_FORCE, velocity.current.z);
          consumeStamina(12);
          grounded.current = false;
        }
      ),
    [subscribeKeys, api.velocity, consumeStamina]
  );

  useEffect(
    () =>
      subscribeKeys(
        (state) => state.dash,
        (pressed) => {
          if (!pressed) return;
          if (dashCooldown.current > 0 || stamina < 20) return;
          dashTimer.current = 0.25;
          dashCooldown.current = 1.5;
          consumeStamina(20);
        }
      ),
    [subscribeKeys, consumeStamina, stamina]
  );

  useEffect(
    () =>
      subscribeKeys(
        (state) => state.attack,
        (pressed) => {
          if (!pressed) return;
          attackTimer.current = 0.35;
          setCombo(Math.min(4, Math.floor(Math.random() * 4) + 1));
          consumeStamina(6);
        }
      ),
    [subscribeKeys, setCombo, consumeStamina]
  );

  useFrame((_, delta) => {
    if (!ref.current) return;

    dashCooldown.current = Math.max(0, dashCooldown.current - delta);
    dashTimer.current = Math.max(0, dashTimer.current - delta);
    attackTimer.current = Math.max(0, attackTimer.current - delta);

    const isGrounded = Math.abs(velocity.current.y) < 0.5 && ref.current.position.y <= PLAYER_RADIUS + 0.35;
    grounded.current = isGrounded;

    if (isGrounded) {
      regenStamina(delta * 10);
    }

    const { forward, backward, left, right } = getKeys();
    frontVector.set(0, 0, Number(backward) - Number(forward));
    sideVector.set(Number(left) - Number(right), 0, 0);
    direction.subVectors(frontVector, sideVector);

    const currentSpeed = dashTimer.current > 0 ? DASH_SPEED : BASE_SPEED;
    if (direction.lengthSq() > 0.0001) {
      direction.normalize().multiplyScalar(currentSpeed);
    } else {
      direction.set(0, 0, 0);
    }

    if (direction.lengthSq() > 0.01) {
      const angle = Math.atan2(direction.x, direction.z);
      camera.position.lerp(
        new THREE.Vector3(
          ref.current.position.x + Math.sin(angle) * -6,
          ref.current.position.y + 4,
          ref.current.position.z + Math.cos(angle) * -6
        ),
        0.1
      );
      camera.lookAt(ref.current.position);
      playerMesh.current?.quaternion.slerp(
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle),
        0.2
      );
    } else {
      camera.position.lerp(
        new THREE.Vector3(ref.current.position.x - 2, ref.current.position.y + 4, ref.current.position.z + 6),
        0.08
      );
      camera.lookAt(ref.current.position);
    }

    if (direction.lengthSq() > 0.02) {
      api.velocity.set(direction.x, velocity.current.y, direction.z);
    } else {
      api.velocity.set(velocity.current.x * 0.9, velocity.current.y, velocity.current.z * 0.9);
    }

    if (playerMesh.current) {
      const base = 1 + (dashTimer.current > 0 ? 0.25 : 0);
      const attackPulse = attackTimer.current > 0 ? 0.15 * Math.sin((0.35 - attackTimer.current) * 18) : 0;
      const scale = base + attackPulse;
      scaleVector.set(scale, scale, scale);
      playerMesh.current.scale.lerp(scaleVector, 0.2);
    }
  });

  return (
    <group ref={ref} castShadow>
      <group ref={playerMesh} position={[0, -PLAYER_RADIUS, 0]} castShadow>
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[0.55, 1.4, 12, 24]} />
          <meshStandardMaterial color="#5cd4ff" metalness={0.3} roughness={0.2} emissive="#1c4ea8" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0.9, 0]} castShadow>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshStandardMaterial color="#d9ecff" roughness={0.4} metalness={0.1} />
        </mesh>
        <mesh position={[0, 1.4, 0]}>
          <torusGeometry args={[0.55, 0.1, 16, 48]} />
          <meshStandardMaterial color="#8fffd6" emissive="#1efab0" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0.4, 0.5, 0]}>
          <boxGeometry args={[0.2, 0.7, 0.2]} />
          <meshStandardMaterial color="#ff8ae2" emissive="#b640a5" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[-0.4, 0.5, 0]}>
          <boxGeometry args={[0.2, 0.7, 0.2]} />
          <meshStandardMaterial color="#ff8ae2" emissive="#b640a5" emissiveIntensity={0.5} />
        </mesh>
      </group>
      <pointLight position={[0, 1.5, 0]} intensity={1.2} color="#61d4ff" distance={6} />
    </group>
  );
}
