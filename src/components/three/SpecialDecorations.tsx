import type { ReactNode } from 'react';
import { useExperienceStore } from '../../store/experienceStore';
import type { TreeSettings } from '../../types';

function DecorativeGroup({ position, children }: { position: [number, number, number]; children: ReactNode }) {
  const showPhotoBauble = useExperienceStore((state) => state.showPhotoBauble);
  return (
    <group position={position} onClick={(event) => {
      event.stopPropagation();
      showPhotoBauble();
    }}>
      {children}
    </group>
  );
}

function Angel() {
  return (
    <group>
      <mesh position={[0, -0.25, 0]}>
        <coneGeometry args={[0.42, 1.1, 16]} />
        <meshPhysicalMaterial color="#BDEFFF" transparent opacity={0.62} roughness={0.08} metalness={0.15} transmission={0.25} iridescence={1} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshPhysicalMaterial color="#E8F7FF" transparent opacity={0.72} roughness={0.08} iridescence={1} />
      </mesh>
      <mesh position={[-0.42, 0.05, 0]} rotation={[0, 0, -0.5]} scale={[0.45, 1, 0.18]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshPhysicalMaterial color="#B388FF" transparent opacity={0.55} roughness={0.08} iridescence={1} />
      </mesh>
      <mesh position={[0.42, 0.05, 0]} rotation={[0, 0, 0.5]} scale={[0.45, 1, 0.18]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshPhysicalMaterial color="#65E8FF" transparent opacity={0.55} roughness={0.08} iridescence={1} />
      </mesh>
      <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.025, 8, 24]} />
        <meshStandardMaterial color="#FFD700" metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.25, 0.36]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.16, 0.16, 0.05]} />
        <meshStandardMaterial color="#F5D98B" metalness={0.5} roughness={0.25} />
      </mesh>
    </group>
  );
}

function GoldenApple() {
  return (
    <group>
      <mesh scale={[1, 0.9, 1]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshPhysicalMaterial color="#FFD700" transparent opacity={0.78} metalness={0.35} roughness={0.12} transmission={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.48, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.035, 0.05, 0.35, 8]} />
        <meshStandardMaterial color="#7A3E18" roughness={0.7} />
      </mesh>
      <mesh position={[0.18, 0.5, 0]} rotation={[0, 0, -0.35]} scale={[0.35, 0.12, 0.18]}>
        <sphereGeometry args={[0.45, 12, 12]} />
        <meshStandardMaterial color="#0B5D43" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.12, 0.02, 8, 20]} />
        <meshStandardMaterial color="#FFD700" metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  );
}

function MiniTrees() {
  const trees = [
    { x: -0.35, color: '#D9F4FF' },
    { x: 0, color: '#65E8A5' },
    { x: 0.35, color: '#B9C6D8' },
  ];
  return (
    <group>
      {trees.map((tree) => <group key={tree.x} position={[tree.x, 0, 0]}>
        <mesh position={[0, 0.35, 0]}>
          <coneGeometry args={[0.28, 0.7, 12]} />
          <meshPhysicalMaterial color={tree.color} transparent opacity={0.62} roughness={0.1} transmission={0.25} iridescence={0.7} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 0.2, 8]} />
          <meshStandardMaterial color="#F5F5F5" roughness={0.5} />
        </mesh>
      </group>)}
    </group>
  );
}

function SnowGlobe() {
  return (
    <group>
      <mesh position={[0, 0.25, 0]}>
        <sphereGeometry args={[0.5, 24, 16]} />
        <meshPhysicalMaterial color="#E8F7FF" transparent opacity={0.22} roughness={0.05} metalness={0.1} transmission={0.5} />
      </mesh>
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.45, 0.5, 0.18, 24]} />
        <meshStandardMaterial color="#F5F5F5" roughness={0.45} />
      </mesh>
      <group position={[0, 0.05, 0.15]} scale={0.65}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.5, 0.22, 0.18]} />
          <meshStandardMaterial color="#17202A" roughness={0.8} />
        </mesh>
        <mesh position={[0.32, 0.28, 0]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial color="#17202A" roughness={0.8} />
        </mesh>
        {[-0.18, 0.18].map((x) => <mesh key={x} position={[x, -0.16, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 0.42, 6]} />
          <meshStandardMaterial color="#17202A" roughness={0.8} />
        </mesh>)}
        {[-0.08, 0.08].map((x) => <mesh key={x} position={[0.32 + x, 0.48, 0]} rotation={[0, 0, x > 0 ? -0.35 : 0.35]}>
          <cylinderGeometry args={[0.018, 0.025, 0.28, 6]} />
          <meshStandardMaterial color="#17202A" roughness={0.8} />
        </mesh>)}
      </group>
      {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[Math.sin(index * 2.1) * 0.32, 0.15 + (index % 4) * 0.12, 0.25 + Math.cos(index) * 0.12]}>
        <sphereGeometry args={[0.018, 6, 6]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>)}
    </group>
  );
}

export default function SpecialDecorations({ settings }: { settings: TreeSettings }) {
  return (
    <group>
      {settings.angelVisible !== false && <DecorativeGroup position={[-1.65, 2.8, 0.9]}><group scale={settings.angelScale ?? 1}><Angel /></group></DecorativeGroup>}
      {settings.appleVisible !== false && <DecorativeGroup position={[1.75, 1.65, 0.85]}><group scale={settings.appleScale ?? 1}><GoldenApple /></group></DecorativeGroup>}
      {settings.miniTreesVisible !== false && <DecorativeGroup position={[1.25, 4.1, 0.45]}><group scale={settings.miniTreesScale ?? 0.75}><MiniTrees /></group></DecorativeGroup>}
      {settings.snowGlobeVisible !== false && <DecorativeGroup position={[-1.25, 1.25, 1.35]}><group scale={settings.snowGlobeScale ?? 1}><SnowGlobe /></group></DecorativeGroup>}
    </group>
  );
}
