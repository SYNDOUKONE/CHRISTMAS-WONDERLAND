import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperienceStore } from '../../store/experienceStore';
import { audioElementRef } from '../../lib/audioPlayer';
import SpecialDecorations from './SpecialDecorations';
import type { Gift, TreeSettings } from '../../types';

interface OrnamentItem {
  position: [number, number, number];
  color: string;
  size: number;
}

const seeded = (value: number) => {
  const result = Math.sin(value * 12.9898) * 43758.5453;
  return result - Math.floor(result);
};

const palettes: Record<string, string[]> = {
  traditionnel: ['#B71C2C', '#FFD700', '#F5F5F5'],
  doré: ['#FFD700', '#F5D98B', '#FFF3C4'],
  argent: ['#F5F5F5', '#B9C6D8', '#FFD700'],
  rougeVert: ['#B71C2C', '#0B5D43', '#FFD700'],
  futuriste: ['#65E8FF', '#B388FF', '#FFD700'],
};

function Ornament({ item }: { item: OrnamentItem }) {
  const mesh = useRef<THREE.Mesh>(null);
  const [lit, setLit] = useState(false);
  const showPhotoBauble = useExperienceStore((state) => state.showPhotoBauble);
  const decorationPulse = useExperienceStore((state) => state.decorationPulse);

  useEffect(() => {
    if (decorationPulse > 0) setLit(true);
  }, [decorationPulse]);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const target = lit ? 1.45 + Math.sin(clock.elapsedTime * 5) * 0.12 : 1;
    const next = THREE.MathUtils.lerp(mesh.current.scale.x, target, 0.12);
    mesh.current.scale.setScalar(next);
  });

  const select = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    setLit(true);
    showPhotoBauble();
  };

  return (
    <mesh ref={mesh} position={item.position} onClick={select}>
      <sphereGeometry args={[item.size, 16, 16]} />
      <meshStandardMaterial
        color={item.color}
        metalness={0.72}
        roughness={0.2}
        emissive={lit ? item.color : '#000000'}
        emissiveIntensity={lit ? 1.8 : 0}
      />
    </mesh>
  );
}

function Ornaments({ settings }: { settings: TreeSettings }) {
  const colors = palettes[settings.ornamentPalette] ?? palettes.traditionnel;
  const ornaments = useMemo<OrnamentItem[]>(
    () =>
      Array.from({ length: 38 }, (_, index) => {
        const layer = index % 10;
        const angle = index * 2.39 + seeded(index) * 0.5;
        const y = 1.1 + layer * 0.51 + seeded(index + 40) * 0.2;
        const radius = Math.max(0.3, 2.35 * (1 - (y - 0.8) / 6.2)) + seeded(index + 20) * 0.12;
        return {
          position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
          color: colors[index % colors.length],
          size: 0.12 + seeded(index + 60) * 0.07,
        };
      }),
    [colors],
  );

  return (
    <group>
      {ornaments.map((item, index) => (
        <Ornament key={`${item.color}-${index}`} item={item} />
      ))}
    </group>
  );
}

function Garland({ settings }: { settings: TreeSettings }) {
  const lights = useRef<Array<THREE.Mesh | null>>([]);
  const count = 54;
  const positions = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const progress = index / count;
        const angle = index * 0.72;
        const radius = 2.45 * (1 - progress) + 0.25;
        return {
          position: [Math.cos(angle) * radius, 0.9 + progress * 5.7, Math.sin(angle) * radius] as [number, number, number],
          phase: seeded(index + 100) * Math.PI * 2,
        };
      }),
    [],
  );

  useFrame(({ clock }) => {
    const audio = audioElementRef.current;
    const playing = Boolean(audio && !audio.paused && useExperienceStore.getState().isPlaying);
    const audioTime = audio?.currentTime ?? clock.elapsedTime;
    const beat = Math.pow((Math.sin(audioTime * Math.PI * 4) + 1) / 2, 3);
    lights.current.forEach((mesh, index) => {
      if (!mesh) return;
      const material = mesh.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = playing
        ? settings.lightIntensity * (0.25 + beat * 1.75)
        : settings.lightIntensity * (0.55 + Math.sin(clock.elapsedTime * 2.4 + positions[index].phase) * 0.15);
    });
  });

  return (
    <group>
      {positions.map((item, index) => (
        <mesh
          key={index}
          ref={(element) => {
            lights.current[index] = element;
          }}
          position={item.position}
        >
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial
            color={settings.garlandColor}
            emissive={settings.garlandColor}
            emissiveIntensity={settings.lightIntensity}
            toneMapped={false}
          />
        </mesh>
      ))}
      <pointLight position={[0, 3.5, 2]} color={settings.garlandColor} intensity={settings.lightIntensity * 18} distance={10} />
    </group>
  );
}

function Star({ settings }: { settings: TreeSettings }) {
  const star = useRef<THREE.Mesh>(null);
  const shape = useMemo(() => {
    const result = new THREE.Shape();
    for (let index = 0; index < 10; index += 1) {
      const radius = index % 2 === 0 ? 0.58 : 0.25;
      const angle = index * Math.PI / 5 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (index === 0) result.moveTo(x, y);
      else result.lineTo(x, y);
    }
    result.closePath();
    return result;
  }, []);

  useFrame(({ clock }) => {
    if (!star.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 2) * 0.07;
    star.current.scale.setScalar(pulse);
    star.current.rotation.y = clock.elapsedTime * 0.25;
  });

  return (
    <group position={[0, 7.05, 0]}>
      <mesh ref={star}>
        {settings.starType === 'future' ? <octahedronGeometry args={[0.55, 0]} /> : <extrudeGeometry args={[shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2 }]} />}
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={settings.lightIntensity * 1.8} metalness={0.45} roughness={0.2} toneMapped={false} />
      </mesh>
      <pointLight color="#FFD700" intensity={settings.lightIntensity * 24} distance={8} />
    </group>
  );
}

function Ribbons() {
  return (
    <group>
      {[2.1, 3.75, 5.1].map((y, index) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, index * 0.4]}>
          <torusGeometry args={[2.25 - index * 0.55, 0.035, 8, 64]} />
          <meshStandardMaterial color="#F5D98B" metalness={0.65} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function Foliage() {
  const layers = useMemo(
    () =>
      Array.from({ length: 10 }, (_, index) => ({
        y: 1.15 + index * 0.53,
        radius: 2.45 - index * 0.18,
        height: 2.35 - index * 0.1,
        color: index % 2 === 0 ? '#063B2E' : '#0B5D43',
      })),
    [],
  );

  return (
    <group>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.22, 0.34, 1.3, 12]} />
        <meshStandardMaterial color="#6B3F2A" roughness={0.9} />
      </mesh>
      {layers.map((layer, index) => (
        <group key={index}>
          <mesh position={[0, layer.y, 0]}>
            <coneGeometry args={[layer.radius, layer.height, 24]} />
            <meshStandardMaterial color={layer.color} roughness={0.88} metalness={0.04} />
          </mesh>
          {Array.from({ length: 7 }, (_, branch) => {
            const angle = branch * Math.PI * 2 / 7 + index * 0.35;
            return (
              <mesh
                key={branch}
                position={[Math.cos(angle) * layer.radius * 0.48, layer.y - layer.height * 0.22, Math.sin(angle) * layer.radius * 0.48]}
                rotation={[0, -angle, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.025, 0.075, layer.radius * 0.95, 5]} />
                <meshStandardMaterial color="#0B5D43" roughness={0.9} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

function GiftBox({ gift, position, open }: { gift: Gift; position: [number, number, number]; open: boolean }) {
  const lid = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!lid.current) return;
    lid.current.position.y = THREE.MathUtils.lerp(lid.current.position.y, open ? 1.05 : 0.47, delta * 5);
    lid.current.rotation.z = THREE.MathUtils.lerp(lid.current.rotation.z, open ? 0.45 : 0, delta * 5);
  });

  return (
    <group position={position} onClick={(event) => {
      event.stopPropagation();
      useExperienceStore.getState().openGift(gift.id);
    }}>
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[0.85, 0.64, 0.85]} />
        <meshStandardMaterial color={gift.displayOrder % 2 === 0 ? '#B71C2C' : '#0B5D43'} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.32, 0.435]}>
        <boxGeometry args={[0.14, 0.66, 0.02]} />
        <meshStandardMaterial color="#FFD700" metalness={0.5} />
      </mesh>
      <mesh position={[0.435, 0.32, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.14, 0.66, 0.02]} />
        <meshStandardMaterial color="#FFD700" metalness={0.5} />
      </mesh>
      <group ref={lid} position={[0, 0.47, 0]}>
        <mesh>
          <boxGeometry args={[0.95, 0.16, 0.95]} />
          <meshStandardMaterial color="#F5D98B" metalness={0.25} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.15, 0.03, 0.97]} />
          <meshStandardMaterial color="#B71C2C" />
        </mesh>
      </group>
      {open && <pointLight position={[0, 0.8, 0]} color="#FFD700" intensity={12} distance={4} />}
    </group>
  );
}

export default function ChristmasTree({ settings }: { settings: TreeSettings }) {
  const activeGiftId = useExperienceStore((state) => state.activeGiftId);
  const allGifts = useExperienceStore((state) => state.gifts);
  const gifts = useMemo(() => allGifts.filter((gift) => gift.isActive).sort((a, b) => a.displayOrder - b.displayOrder), [allGifts]);
  const giftPositions: Array<[number, number, number]> = [[-2.25, 0, 1.4], [2.1, 0, 1.1], [0.3, 0, 2.35]];

  return (
    <group scale={settings.treeScale}>
      <Foliage />
      <Ornaments settings={settings} />
      <Garland settings={settings} />
      <Ribbons />
      <SpecialDecorations settings={settings} />
      <Star settings={settings} />
      {settings.giftsVisible && gifts.slice(0, 3).map((gift, index) => (
        <GiftBox key={gift.id} gift={gift} position={giftPositions[index]} open={activeGiftId === gift.id} />
      ))}
    </group>
  );
}
