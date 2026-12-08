import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createFourPointStarGeometry } from './proceduralGeometries';

interface FloatingSparklesProps {
  burstVersion: number;
}

interface StaticSparkleSpec {
  position: [number, number, number];
  scale: number;
  color: string;
  emissive: string;
  speed: number;
  phase: number;
  bobAmp: number;
}

const FLOATING_SPARKLES: StaticSparkleSpec[] = [
  // Prominent glossy green 4-point star near top-left of monitor
  {
    position: [-1.82, 1.38, 0.38],
    scale: 1.15,
    color: '#7ED957',
    emissive: '#4BBF2E',
    speed: 1.65,
    phase: 0.2,
    bobAmp: 0.09,
  },
  // Prominent glossy pink 4-point star on the right of monitor
  {
    position: [2.05, 0.86, 0.44],
    scale: 1.12,
    color: '#FF7AD9',
    emissive: '#E044B8',
    speed: 1.85,
    phase: 1.9,
    bobAmp: 0.095,
  },
  // Secondary sunny yellow mini-sparkle upper right
  {
    position: [1.56, 1.62, 0.12],
    scale: 0.56,
    color: '#FFD94D',
    emissive: '#E5AE12',
    speed: 2.2,
    phase: 3.1,
    bobAmp: 0.075,
  },
  // Crisp white accent sparkle lower-left above mug
  {
    position: [-2.18, 0.22, 0.55],
    scale: 0.48,
    color: '#FFFFFF',
    emissive: '#D8E5FF',
    speed: 2.05,
    phase: 4.4,
    bobAmp: 0.065,
  },
  // Tiny pastel sky sparkle top-left
  {
    position: [-1.32, 1.72, -0.15],
    scale: 0.42,
    color: '#A5F3FC',
    emissive: '#67E8F9',
    speed: 2.4,
    phase: 0.9,
    bobAmp: 0.06,
  },
];

interface BurstParticleSpec {
  dirX: number;
  dirY: number;
  dirZ: number;
  spin: number;
  color: string;
  baseScale: number;
}

const BURST_PARTICLES: BurstParticleSpec[] = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2 + (idx % 2) * 0.14;
  const palette = ['#7ED957', '#FF7AD9', '#FFD94D', '#FFFFFF', '#A5F3FC', '#D946EF'];
  return {
    dirX: Math.cos(angle) * (1.8 + (idx % 3) * 0.42),
    dirY: Math.sin(angle) * (1.45 + ((idx + 1) % 3) * 0.35),
    dirZ: 0.4 + (idx % 3) * 0.25,
    spin: (idx % 2 === 0 ? 1 : -1) * (3.2 + (idx % 4) * 0.9),
    color: palette[idx % palette.length],
    baseScale: 0.46 + (idx % 3) * 0.14,
  };
});

export function FloatingSparkles({ burstVersion }: FloatingSparklesProps) {
  const starGeo = useMemo(() => createFourPointStarGeometry(0.24, 0.048, 0.055), []);
  const staticRefs = useRef<(THREE.Mesh | null)[]>([]);
  const burstRefs = useRef<(THREE.Mesh | null)[]>([]);
  const burstStartRef = useRef<number>(-10);
  const lastBurstVersionRef = useRef<number>(burstVersion);

  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Trigger burst when version increments
    if (burstVersion !== lastBurstVersionRef.current) {
      lastBurstVersionRef.current = burstVersion;
      burstStartRef.current = t;
    }

    // Idle bobbing, gentle spin, and twinkling pulse on floating stars
    FLOATING_SPARKLES.forEach((spec, idx) => {
      const mesh = staticRefs.current[idx];
      if (!mesh) return;
      mesh.position.y = spec.position[1] + Math.sin(t * spec.speed + spec.phase) * spec.bobAmp;
      mesh.rotation.z = Math.sin(t * (spec.speed * 0.6) + spec.phase) * 0.24;
      mesh.rotation.y = Math.sin(t * 0.9 + spec.phase) * 0.38;

      const twinkle = 0.88 + 0.18 * Math.sin(t * (spec.speed * 1.65) + spec.phase * 1.7);
      mesh.scale.setScalar(spec.scale * twinkle);

      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      if (mat) {
        mat.emissiveIntensity = 0.16 + 0.22 * (0.5 + 0.5 * Math.sin(t * 3.0 + spec.phase));
      }
    });

    // Sparkle burst animation on interactive click
    const burstAge = t - burstStartRef.current;
    const burstDuration = 0.85;
    const active = burstAge >= 0 && burstAge < burstDuration;

    BURST_PARTICLES.forEach((p, idx) => {
      const mesh = burstRefs.current[idx];
      if (!mesh) return;
      if (!active) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const u = burstAge / burstDuration;
      const easeOut = 1 - Math.pow(1 - u, 3);
      const popScale = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;

      mesh.position.set(
        p.dirX * (0.55 + easeOut * 1.05),
        0.48 + p.dirY * (0.45 + easeOut * 0.95),
        0.55 + p.dirZ * easeOut,
      );
      mesh.rotation.z = burstAge * p.spin;
      mesh.rotation.y = burstAge * p.spin * 0.7;
      mesh.scale.setScalar(Math.max(0.001, p.baseScale * popScale));
    });
  });

  return (
    <group>
      {/* Persistent floating 4-point extruded stars */}
      {FLOATING_SPARKLES.map((spec, idx) => (
        <mesh
          key={`sparkle-${idx}`}
          ref={(el) => {
            staticRefs.current[idx] = el;
          }}
          geometry={starGeo}
          position={spec.position}
          scale={spec.scale}
          castShadow
        >
          <meshPhysicalMaterial
            color={spec.color}
            emissive={spec.emissive}
            emissiveIntensity={0.22}
            roughness={0.16}
            metalness={0.04}
            clearcoat={0.95}
            clearcoatRoughness={0.12}
          />
        </mesh>
      ))}

      {/* Click sparkle burst pool */}
      {BURST_PARTICLES.map((p, idx) => (
        <mesh
          key={`burst-${idx}`}
          ref={(el) => {
            burstRefs.current[idx] = el;
          }}
          geometry={starGeo}
          visible={false}
        >
          <meshPhysicalMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={0.55}
            roughness={0.18}
            clearcoat={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}
