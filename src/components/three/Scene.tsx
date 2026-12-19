import { Component, useEffect, useMemo, useRef } from 'react';
import type { ComponentRef, ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import ChristmasTree from './ChristmasTree';
import { GoldParticles, Snow, StarField } from './Atmosphere';
import { useExperienceStore } from '../../store/experienceStore';

const detectWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
};

const detectQuality = () => {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency || 4;
  return memory >= 8 && cores >= 8 ? 'high' : memory >= 4 && cores >= 4 ? 'medium' : 'low';
};

function FallbackTree() {
  return (
    <div className="relative grid h-full min-h-[520px] place-items-center overflow-hidden bg-night">
      <div className="absolute inset-0 opacity-60" style={{ background: 'radial-gradient(circle at 50% 20%, #0b5d43 0, #08152e 55%)' }} />
      <div className="relative flex flex-col items-center" aria-label="Sapin de Noël en aperçu 2D">
        <div className="mb-2 text-6xl text-gold">★</div>
        <div className="fallback-tree" />
        <div className="mt-3 h-5 w-16 rounded-b bg-[#6b3f2a]" />
      </div>
      <p className="absolute bottom-6 max-w-sm px-6 text-center text-sm text-champagne">Aperçu 2D : WebGL est indisponible. La galerie et les contenus restent accessibles.</p>
    </div>
  );
}

function ZoomController() {
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    const onZoom = (event: Event) => {
      const direction = (event as CustomEvent<number>).detail;
      const target = new THREE.Vector3(0, 3, 0);
      const offset = camera.position.clone().sub(target);
      const nextLength = THREE.MathUtils.clamp(offset.length() * (direction > 0 ? 0.88 : 1.12), 6, 20);
      camera.position.copy(target.add(offset.setLength(nextLength)));
      camera.lookAt(0, 3, 0);
    };
    window.addEventListener('wonderland:zoom', onZoom);
    return () => window.removeEventListener('wonderland:zoom', onZoom);
  }, [camera]);

  return null;
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <FallbackTree />;
    return this.props.children;
  }
}

export default function Scene({ reducedMotion }: { reducedMotion: boolean }) {
  const publishedSettings = useExperienceStore((state) => state.settings);
  const previewSettings = useExperienceStore((state) => state.previewSettings);
  const settings = previewSettings ?? publishedSettings;
  const autoRotate = useExperienceStore((state) => state.autoRotate);
  const interactionPaused = useExperienceStore((state) => state.interactionPaused);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const webgl = useMemo(detectWebGL, []);
  const quality = useMemo(detectQuality, []);

  if (!webgl) return <FallbackTree />;

  return (
    <SceneBoundary>
      <div className="h-full w-full" onDoubleClick={() => controls.current?.reset()}>
        <Canvas
          camera={{ position: [0, 4.2, 12], fov: 45, near: 0.1, far: 100 }}
          dpr={quality === 'high' ? [1, 2] : [1, 1.5]}
          gl={{ antialias: quality === 'high', alpha: false, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#08152E']} />
          <fog attach="fog" args={['#08152E', 13, 32]} />
          <ambientLight intensity={0.32} />
          <directionalLight position={[5, 10, 6]} intensity={1.2} color="#F5D98B" />
          <spotLight position={[-6, 8, 4]} angle={0.5} penumbra={0.8} intensity={35} color="#FFD700" />
          <ChristmasTree settings={settings} />
          <Snow amount={settings.snowAmount} reducedMotion={reducedMotion || interactionPaused} />
          <GoldParticles density={settings.particleDensity} reducedMotion={reducedMotion || interactionPaused} />
          <StarField />
          <ZoomController />
          <OrbitControls
            ref={controls}
            makeDefault
            target={[0, 3.2, 0]}
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            autoRotate={autoRotate && !reducedMotion && !interactionPaused}
            autoRotateSpeed={settings.rotationSpeed}
            minDistance={6}
            maxDistance={20}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 1.75}
          />
        </Canvas>
      </div>
    </SceneBoundary>
  );
}
