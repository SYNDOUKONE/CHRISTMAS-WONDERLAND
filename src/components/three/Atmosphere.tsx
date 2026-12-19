import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const random = (seed: number) => {
  const value = Math.sin(seed * 91.17) * 47453.5453;
  return value - Math.floor(value);
};

export function Snow({ amount, reducedMotion }: { amount: number; reducedMotion: boolean }) {
  const count = Math.max(40, Math.floor(420 * amount));
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values[index * 3] = (random(index + 1) - 0.5) * 22;
      values[index * 3 + 1] = random(index + 1000) * 13 - 1;
      values[index * 3 + 2] = (random(index + 2000) - 0.5) * 16;
    }
    return values;
  }, [count]);
  const points = useRef<THREE.Points>(null);

  useFrame((_, delta) => {
    if (reducedMotion || !points.current) return;
    const attribute = points.current.geometry.attributes.position;
    for (let index = 0; index < count; index += 1) {
      const yIndex = index * 3 + 1;
      attribute.array[yIndex] = Number(attribute.array[yIndex]) - delta * (0.35 + random(index + 3000) * 0.45);
      attribute.array[index * 3] = Number(attribute.array[index * 3]) + Math.sin(Date.now() * 0.0002 + index) * delta * 0.035;
      if (Number(attribute.array[yIndex]) < -1) attribute.array[yIndex] = 12;
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#FFFFFF" size={0.055} transparent opacity={0.8} depthWrite={false} />
    </points>
  );
}

export function GoldParticles({ density, reducedMotion }: { density: number; reducedMotion: boolean }) {
  const count = Math.max(20, Math.floor(150 * density));
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const angle = random(index + 4000) * Math.PI * 2;
      const radius = 2 + random(index + 5000) * 4;
      values[index * 3] = Math.cos(angle) * radius;
      values[index * 3 + 1] = random(index + 6000) * 8;
      values[index * 3 + 2] = Math.sin(angle) * radius;
    }
    return values;
  }, [count]);
  const points = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    if (!points.current) return;
    points.current.rotation.y = reducedMotion ? 0 : clock.elapsedTime * 0.035;
    points.current.position.y = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.35) * 0.15;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#FFD700" size={0.045} transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export function StarField() {
  const positions = useMemo(() => {
    const values = new Float32Array(180 * 3);
    for (let index = 0; index < 180; index += 1) {
      values[index * 3] = (random(index + 7000) - 0.5) * 45;
      values[index * 3 + 1] = random(index + 8000) * 22 + 3;
      values[index * 3 + 2] = -8 - random(index + 9000) * 18;
    }
    return values;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#F5D98B" size={0.07} transparent opacity={0.75} depthWrite={false} />
    </points>
  );
}
