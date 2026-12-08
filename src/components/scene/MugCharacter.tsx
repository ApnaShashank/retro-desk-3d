import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { computeBlinkScaleY, computeMugPupilOffset } from '../../utils/sceneMath';
import { createMugLatheGeometry } from './proceduralGeometries';

interface MugCharacterProps {
  position: [number, number, number];
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  interactiveMode: boolean;
}

export function MugCharacter({
  position,
  pointerRef,
  interactiveMode,
}: MugCharacterProps) {
  const leftEyeGroupRef = useRef<THREE.Group>(null);
  const rightEyeGroupRef = useRef<THREE.Group>(null);
  const leftPupilRef = useRef<THREE.Group>(null);
  const rightPupilRef = useRef<THREE.Group>(null);
  const mugBodyRef = useRef<THREE.Group>(null);

  const mugGeo = useMemo(() => createMugLatheGeometry(), []);

  useEffect(() => {
    return () => {
      mugGeo.dispose();
    };
  }, [mugGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.getElapsedTime();

    // Blink every ~3.8s for 120ms
    const blinkY = computeBlinkScaleY(elapsed + 1.1, 3.8, 0.12);
    if (leftEyeGroupRef.current) {
      leftEyeGroupRef.current.scale.y = blinkY;
    }
    if (rightEyeGroupRef.current) {
      rightEyeGroupRef.current.scale.y = blinkY;
    }

    // Pupils smoothly follow cursor when Interactive Mode is ON
    const targetOffset = computeMugPupilOffset(
      pointerRef.current.x,
      pointerRef.current.y,
      interactiveMode,
      0.036,
    );

    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = THREE.MathUtils.damp(
        leftPupilRef.current.position.x,
        targetOffset.x,
        10,
        dt,
      );
      leftPupilRef.current.position.y = THREE.MathUtils.damp(
        leftPupilRef.current.position.y,
        targetOffset.y,
        10,
        dt,
      );
      rightPupilRef.current.position.x = THREE.MathUtils.damp(
        rightPupilRef.current.position.x,
        targetOffset.x,
        10,
        dt,
      );
      rightPupilRef.current.position.y = THREE.MathUtils.damp(
        rightPupilRef.current.position.y,
        targetOffset.y,
        10,
        dt,
      );
    }

    // Subtle curious head tilt toward cursor when interactive
    if (mugBodyRef.current) {
      const targetRotY = interactiveMode ? 0.18 + pointerRef.current.x * 0.14 : 0.18;
      mugBodyRef.current.rotation.y = THREE.MathUtils.damp(
        mugBodyRef.current.rotation.y,
        targetRotY,
        6,
        dt,
      );
    }
  });

  return (
    <group position={position} ref={mugBodyRef} rotation={[0, 0.18, 0]}>
      {/* Glossy red ceramic mug body */}
      <mesh geometry={mugGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#EA3546"
          roughness={0.14}
          metalness={0.02}
          clearcoat={0.95}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Dark warm coffee inside the mug */}
      <mesh position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.268, 28]} />
        <meshPhysicalMaterial
          color="#3A1F18"
          roughness={0.12}
          clearcoat={0.9}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Chunky torus mug handle on the left (-X) */}
      <mesh
        position={[-0.32, 0.35, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
        receiveShadow
      >
        <torusGeometry args={[0.165, 0.055, 16, 28, Math.PI * 1.15]} />
        <meshPhysicalMaterial
          color="#EA3546"
          roughness={0.14}
          metalness={0.02}
          clearcoat={0.95}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Cute face on front (+Z) of the mug */}
      {/* Left Eye */}
      <group ref={leftEyeGroupRef} position={[-0.105, 0.39, 0.325]} rotation={[0, -0.28, 0]}>
        <mesh scale={[1, 1.12, 0.55]}>
          <sphereGeometry args={[0.086, 22, 22]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.15}
            clearcoat={0.85}
          />
        </mesh>
        <group ref={leftPupilRef} position={[0, 0, 0.042]}>
          <mesh scale={[1, 1.05, 0.6]}>
            <sphereGeometry args={[0.044, 18, 18]} />
            <meshPhysicalMaterial color="#151722" roughness={0.12} clearcoat={1} />
          </mesh>
          {/* Specular catchlight dot */}
          <mesh position={[0.015, 0.016, 0.024]}>
            <sphereGeometry args={[0.012, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      </group>

      {/* Right Eye */}
      <group ref={rightEyeGroupRef} position={[0.105, 0.39, 0.325]} rotation={[0, 0.28, 0]}>
        <mesh scale={[1, 1.12, 0.55]}>
          <sphereGeometry args={[0.086, 22, 22]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.15}
            clearcoat={0.85}
          />
        </mesh>
        <group ref={rightPupilRef} position={[0, 0, 0.042]}>
          <mesh scale={[1, 1.05, 0.6]}>
            <sphereGeometry args={[0.044, 18, 18]} />
            <meshPhysicalMaterial color="#151722" roughness={0.12} clearcoat={1} />
          </mesh>
          {/* Specular catchlight dot */}
          <mesh position={[0.015, 0.016, 0.024]}>
            <sphereGeometry args={[0.012, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      </group>

      {/* Soft rosy cheek blushes */}
      <mesh position={[-0.175, 0.28, 0.295]} rotation={[0, -0.45, 0]} scale={[1.25, 0.72, 0.3]}>
        <sphereGeometry args={[0.036, 12, 12]} />
        <meshStandardMaterial color="#FF8FA3" roughness={0.55} />
      </mesh>
      <mesh position={[0.175, 0.28, 0.295]} rotation={[0, 0.45, 0]} scale={[1.25, 0.72, 0.3]}>
        <sphereGeometry args={[0.036, 12, 12]} />
        <meshStandardMaterial color="#FF8FA3" roughness={0.55} />
      </mesh>

      {/* Small "o" mouth */}
      <group position={[0, 0.245, 0.342]}>
        <mesh>
          <torusGeometry args={[0.032, 0.012, 12, 20]} />
          <meshStandardMaterial color="#231217" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, -0.005]}>
          <circleGeometry args={[0.028, 16]} />
          <meshBasicMaterial color="#2D1017" />
        </mesh>
      </group>
    </group>
  );
}
