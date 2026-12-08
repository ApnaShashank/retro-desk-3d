import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  NavSection,
  advanceTypewriter,
  createInitialTypewriterState,
  cycleMessage,
  getVisibleText,
  setMessageIndex,
} from '../../utils/typewriter';
import {
  createPillLabelCanvas,
  createStickyNoteCanvas,
  drawRetroDesktop,
} from '../../utils/retroDesktopCanvas';
import {
  computeBounceOffset,
  computeParallaxTargets,
} from '../../utils/sceneMath';
import {
  createCurvedScreenGeometry,
  createSoftShadowTexture,
} from './proceduralGeometries';
import { MugCharacter } from './MugCharacter';
import { FloatingSparkles } from './FloatingSparkles';

interface RetroComputerRigProps {
  interactiveMode: boolean;
  activeSection: NavSection;
  rigScale: number;
  rigYOffset: number;
  cameraBaseZ: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onMessageCycle: (messageIndex: number, fullMessage: string) => void;
  onSelectSection: (section: NavSection) => void;
  externalTriggerRef: React.MutableRefObject<(() => void) | null>;
}

const PLATFORM_TOP_Y = -1.1;

export function RetroComputerRig({
  interactiveMode,
  activeSection,
  rigScale,
  rigYOffset,
  cameraBaseZ,
  pointerRef,
  onMessageCycle,
  onSelectSection,
  externalTriggerRef,
}: RetroComputerRigProps) {
  const { gl, camera } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const computerBounceGroupRef = useRef<THREE.Group>(null);
  const purpleBlobRef = useRef<THREE.Group>(null);
  const greenBallRef = useRef<THREE.Mesh>(null);
  const sidePinkBtnRef = useRef<THREE.Mesh>(null);
  const sideYellowBtnRef = useRef<THREE.Mesh>(null);

  const [burstVersion, setBurstVersion] = useState(0);
  const [hovered, setHovered] = useState(false);

  const typewriterRef = useRef(createInitialTypewriterState(16));
  const lastRenderedKeyRef = useRef<string>('');
  const bounceStartRef = useRef<number>(-10);
  const clockElapsedRef = useRef<number>(0);
  const activeSectionRef = useRef<NavSection>(activeSection);
  const interactiveRef = useRef<boolean>(interactiveMode);
  const pinkPressRef = useRef<number>(0);
  const yellowPressRef = useRef<number>(0);

  activeSectionRef.current = activeSection;
  interactiveRef.current = interactiveMode;

  // Procedural geometries
  const screenGeo = useMemo(() => createCurvedScreenGeometry(1.9, 1.4, 0.075, 32, 24), []);
  const glassSheenGeo = useMemo(() => createCurvedScreenGeometry(1.92, 1.42, 0.08, 24, 18), []);
  const softShadowTex = useMemo(() => createSoftShadowTexture(), []);

  // Offscreen canvas + CanvasTexture for the live CRT retro desktop
  const { screenCanvas, screenCtx, screenTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return { screenCanvas: canvas, screenCtx: ctx, screenTexture: texture };
  }, [gl]);

  // Crisp textures for the red "VIEW RESUME" pill and sticky notes
  const resumePillTexture = useMemo(() => {
    const c = createPillLabelCanvas('VIEW RESUME');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    return t;
  }, [gl]);

  const topStickyTexture = useMemo(() => {
    const c = createStickyNoteCanvas('top');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const bottomStickyTexture = useMemo(() => {
    const c = createStickyNoteCanvas('bottom');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  // Helper to redraw CanvasTexture ONLY when displayed text/cursor/section changes
  const redrawScreenIfChanged = (force = false) => {
    if (!screenCtx) return;
    const state = typewriterRef.current;
    const visibleText = getVisibleText(state);
    const key = `${state.messageIndex}|${visibleText}|${state.cursorVisible ? 1 : 0}|${activeSectionRef.current}`;
    if (!force && key === lastRenderedKeyRef.current) {
      return;
    }
    lastRenderedKeyRef.current = key;
    drawRetroDesktop(screenCtx, screenCanvas.width, screenCanvas.height, {
      typedText: visibleText,
      cursorVisible: state.cursorVisible,
      activeSection: activeSectionRef.current,
      messageIndex: state.messageIndex,
    });
    screenTexture.needsUpdate = true;
  };

  // Initial screen paint and re-paint when nav section changes
  useEffect(() => {
    if (activeSection === 'Works') {
      typewriterRef.current = setMessageIndex(typewriterRef.current, 1);
    } else if (activeSection === 'About me') {
      typewriterRef.current = setMessageIndex(typewriterRef.current, 0);
    } else if (activeSection === 'Resume') {
      typewriterRef.current = setMessageIndex(typewriterRef.current, 2);
    }
    redrawScreenIfChanged(true);
  }, [activeSection]);

  // Cursor pointer feedback
  useEffect(() => {
    document.body.style.cursor = hovered && interactiveMode ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, interactiveMode]);

  // Dispose procedural resources on unmount
  useEffect(() => {
    return () => {
      screenGeo.dispose();
      glassSheenGeo.dispose();
      softShadowTex.dispose();
      screenTexture.dispose();
      resumePillTexture.dispose();
      topStickyTexture.dispose();
      bottomStickyTexture.dispose();
    };
  }, [
    screenGeo,
    glassSheenGeo,
    softShadowTex,
    screenTexture,
    resumePillTexture,
    topStickyTexture,
    bottomStickyTexture,
  ]);

  const triggerComputerReaction = () => {
    if (!interactiveRef.current) return;
    const next = cycleMessage(typewriterRef.current);
    typewriterRef.current = next;
    redrawScreenIfChanged(true);
    bounceStartRef.current = clockElapsedRef.current;
    setBurstVersion((v) => v + 1);
    const messages = [
      'Hello There, Visitor 👋',
      'I build web experiences',
      "Let's work together!",
    ];
    onMessageCycle(next.messageIndex, messages[next.messageIndex]);
  };

  // Expose trigger ref so parent / accessible hooks can also verify or fire it cleanly
  useEffect(() => {
    externalTriggerRef.current = triggerComputerReaction;
    return () => {
      externalTriggerRef.current = null;
    };
  });

  const handleComputerClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    triggerComputerReaction();
  };

  const handleResumePillClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!interactiveRef.current) return;
    onSelectSection('Resume');
    bounceStartRef.current = clockElapsedRef.current;
    setBurstVersion((v) => v + 1);
  };

  const handleSideButtonClick = (which: 'pink' | 'yellow') => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!interactiveRef.current) return;
    if (which === 'pink') {
      pinkPressRef.current = 1;
    } else {
      yellowPressRef.current = 1;
    }
    triggerComputerReaction();
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    clockElapsedRef.current = t;

    // 1. Advance typewriter and redraw CanvasTexture ONLY when text or cursor changes
    const step = advanceTypewriter(typewriterRef.current, dt);
    typewriterRef.current = step.state;
    if (step.changed) {
      redrawScreenIfChanged(false);
    }

    // 2. Smooth parallax rotation on entire rig + gentle camera drift + idle 3s float (~4px)
    const targets = computeParallaxTargets(
      pointerRef.current.x,
      pointerRef.current.y,
      interactiveRef.current,
    );

    const idleFloatY = Math.sin((t * Math.PI * 2) / 3.0) * 0.052;

    if (rootGroupRef.current) {
      rootGroupRef.current.position.y = THREE.MathUtils.damp(
        rootGroupRef.current.position.y,
        rigYOffset + idleFloatY,
        6,
        dt,
      );
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        targets.rigRotY,
        5.5,
        dt,
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.x,
        targets.rigRotX + 0.04,
        5.5,
        dt,
      );
      const nextScale = THREE.MathUtils.damp(rootGroupRef.current.scale.x, rigScale, 8, dt);
      rootGroupRef.current.scale.setScalar(nextScale);
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targets.cameraOffsetX, 4.2, dt);
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      0.26 + targets.cameraOffsetY,
      4.2,
      dt,
    );
    camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraBaseZ, 5, dt);
    camera.lookAt(0, -0.15, 0);

    // 3. Happy bounce on monitor/computer after click
    const bounce = computeBounceOffset(t - bounceStartRef.current, 0.48);
    if (computerBounceGroupRef.current) {
      computerBounceGroupRef.current.position.y = bounce.offsetY;
      computerBounceGroupRef.current.scale.set(bounce.scaleXZ, bounce.scaleY, bounce.scaleXZ);
    }

    // 4. Gently swaying magenta-purple blob hugging behind the monitor
    if (purpleBlobRef.current) {
      purpleBlobRef.current.rotation.z = Math.sin(t * 1.15) * 0.055;
      purpleBlobRef.current.position.y = 0.56 + Math.sin(t * 1.4 + 0.6) * 0.04;
      purpleBlobRef.current.position.x = Math.cos(t * 0.9) * 0.03;
    }

    // 5. Subtle cheerful bob/wobble on the green sphere when bouncing
    if (greenBallRef.current) {
      const ballBounce = bounce.offsetY * 0.5;
      greenBallRef.current.position.y = PLATFORM_TOP_Y + 0.33 + ballBounce;
    }

    // 6. Tactile return on right-side buttons
    if (sidePinkBtnRef.current) {
      pinkPressRef.current = THREE.MathUtils.damp(pinkPressRef.current, 0, 12, dt);
      sidePinkBtnRef.current.position.x = 1.3 + (1 - pinkPressRef.current * 0.45) * 0.035;
    }
    if (sideYellowBtnRef.current) {
      yellowPressRef.current = THREE.MathUtils.damp(yellowPressRef.current, 0, 12, dt);
      sideYellowBtnRef.current.position.x = 1.3 + (1 - yellowPressRef.current * 0.45) * 0.035;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, rigYOffset, 0]} scale={rigScale}>
      {/* 1. WIDE WHITE ROUNDED DESK / PLATFORM */}
      <group position={[0, -1.27, 0]}>
        <RoundedBox
          args={[4.95, 0.34, 2.55]}
          radius={0.14}
          smoothness={6}
          receiveShadow
          castShadow
        >
          <meshPhysicalMaterial
            color="#F8F9FE"
            roughness={0.34}
            metalness={0.02}
            clearcoat={0.42}
            clearcoatRoughness={0.25}
          />
        </RoundedBox>

        {/* Subtle underside plinth lip for premium 3D craft */}
        <RoundedBox
          args={[4.5, 0.08, 2.15]}
          radius={0.035}
          smoothness={4}
          position={[0, -0.18, 0]}
        >
          <meshStandardMaterial color="#E5E9F6" roughness={0.55} />
        </RoundedBox>

        {/* Soft ambient shadow disc hovering slightly beneath the platform */}
        <mesh position={[0, -0.34, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.1, 3.4]} />
          <meshBasicMaterial
            map={softShadowTex}
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Baked ContactShadows right on the white platform surface so every prop grounds cleanly */}
      <ContactShadows
        position={[0, PLATFORM_TOP_Y + 0.008, 0.05]}
        opacity={0.42}
        scale={6.4}
        blur={2.1}
        far={2.6}
        resolution={256}
        frames={1}
        color="#3D3175"
      />

      {/* 8. GLOSSY MAGENTA-PURPLE BLOB PEEKING & HUGGING FROM BEHIND THE MONITOR (smooth sculptural metaball lobes) */}
      <group ref={purpleBlobRef} position={[0, 0.56, -0.58]}>
        {/* Central plump core behind monitor */}
        <mesh scale={[1.42, 1.05, 0.65]} castShadow>
          <sphereGeometry args={[1.02, 36, 36]} />
          <meshPhysicalMaterial
            color="#D946EF"
            roughness={0.14}
            metalness={0.03}
            clearcoat={0.96}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Upper-left scalloped lobe peeking cleanly below header */}
        <mesh position={[-1.08, 0.86, 0.05]} scale={[1.05, 0.92, 0.72]} castShadow>
          <sphereGeometry args={[0.64, 32, 32]} />
          <meshPhysicalMaterial
            color="#D946EF"
            roughness={0.14}
            metalness={0.03}
            clearcoat={0.96}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Upper-right scalloped lobe peeking cleanly below header */}
        <mesh position={[1.06, 0.84, 0.02]} scale={[1.04, 0.9, 0.72]} castShadow>
          <sphereGeometry args={[0.62, 32, 32]} />
          <meshPhysicalMaterial
            color="#D946EF"
            roughness={0.14}
            metalness={0.03}
            clearcoat={0.96}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Mid-left lower lobe */}
        <mesh position={[-1.38, -0.22, -0.04]} scale={[0.92, 0.76, 0.68]} castShadow>
          <sphereGeometry args={[0.58, 32, 32]} />
          <meshPhysicalMaterial
            color="#D946EF"
            roughness={0.14}
            metalness={0.03}
            clearcoat={0.96}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Mid-right lower lobe */}
        <mesh position={[1.38, -0.18, -0.04]} scale={[0.92, 0.76, 0.68]} castShadow>
          <sphereGeometry args={[0.56, 32, 32]} />
          <meshPhysicalMaterial
            color="#D946EF"
            roughness={0.14}
            metalness={0.03}
            clearcoat={0.96}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Left hugging arm lobe wrapping around left side of CRT */}
        <mesh position={[-1.44, 0.24, 0.54]} rotation={[0.14, 0.22, 0.42]} scale={[1.02, 0.68, 0.76]} castShadow>
          <capsuleGeometry args={[0.25, 0.36, 18, 28]} />
          <meshPhysicalMaterial
            color="#E04BF5"
            roughness={0.13}
            metalness={0.03}
            clearcoat={0.96}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Right hugging arm lobe wrapping around right side of CRT */}
        <mesh position={[1.45, 0.16, 0.5]} rotation={[0.12, -0.24, -0.44]} scale={[1.0, 0.66, 0.76]} castShadow>
          <capsuleGeometry args={[0.24, 0.34, 18, 28]} />
          <meshPhysicalMaterial
            color="#E04BF5"
            roughness={0.13}
            metalness={0.03}
            clearcoat={0.96}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </group>

      {/* INTERACTIVE COMPUTER GROUP (Base + CRT Monitor + Details) */}
      <group
        ref={computerBounceGroupRef}
        onClick={handleComputerClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* 4. BASE UNIT / CONSOLE (flush on white platform) */}
        <group position={[0, PLATFORM_TOP_Y + 0.28, 0.08]}>
          {/* Tiny dark rubber feet */}
          {([-1.08, 1.08] as const).map((fx) =>
            ([-0.66, 0.66] as const).map((fz) => (
              <mesh key={`foot-${fx}-${fz}`} position={[fx, -0.275, fz]}>
                <cylinderGeometry args={[0.095, 0.105, 0.03, 16]} />
                <meshStandardMaterial color="#6D768E" roughness={0.75} />
              </mesh>
            )),
          )}

          {/* Main matching light-blue/periwinkle console chassis */}
          <RoundedBox
            args={[2.76, 0.54, 1.76]}
            radius={0.13}
            smoothness={6}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#B9C8FA"
              roughness={0.34}
              metalness={0.02}
              clearcoat={0.55}
              clearcoatRoughness={0.22}
            />
          </RoundedBox>

          {/* Subtle recessed front faceplate trim */}
          <RoundedBox
            args={[2.52, 0.36, 0.05]}
            radius={0.06}
            smoothness={4}
            position={[0, -0.01, 0.865]}
          >
            <meshPhysicalMaterial
              color="#A5B7F5"
              roughness={0.42}
              clearcoat={0.3}
            />
          </RoundedBox>

          {/* Long horizontal royal-blue slot line on the front */}
          <RoundedBox
            args={[1.82, 0.055, 0.06]}
            radius={0.022}
            smoothness={4}
            position={[0.08, -0.055, 0.89]}
          >
            <meshStandardMaterial color="#4164E6" roughness={0.35} />
          </RoundedBox>

          {/* Small floppy eject / indicator detail left of slot */}
          <mesh position={[-1.02, -0.055, 0.892]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 0.04, 20]} />
            <meshPhysicalMaterial color="#7C8EF2" roughness={0.3} clearcoat={0.6} />
          </mesh>
          <mesh position={[-0.87, -0.055, 0.896]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial
              color="#6EE7B7"
              emissive="#34D399"
              emissiveIntensity={0.85}
              roughness={0.2}
            />
          </mesh>

          {/* Small RED pill label on top of the slot reading "VIEW RESUME" */}
          <group position={[0.08, 0.058, 0.916]} onClick={handleResumePillClick}>
            <RoundedBox args={[0.82, 0.2, 0.045]} radius={0.095} smoothness={6} castShadow>
              <meshPhysicalMaterial
                color="#EB3349"
                roughness={0.22}
                clearcoat={0.78}
                clearcoatRoughness={0.14}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.025]}>
              <planeGeometry args={[0.72, 0.175]} />
              <meshBasicMaterial
                map={resumePillTexture}
                transparent
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>
          </group>
        </group>

        {/* Monitor Swivel Pedestal Neck */}
        <mesh position={[0, PLATFORM_TOP_Y + 0.62, -0.02]} castShadow receiveShadow>
          <cylinderGeometry args={[0.6, 0.75, 0.22, 32]} />
          <meshPhysicalMaterial
            color="#96A8ED"
            roughness={0.38}
            clearcoat={0.45}
          />
        </mesh>

        {/* 2. MONITOR BODY (Chunky Retro CRT) */}
        <group position={[0, PLATFORM_TOP_Y + 1.68, 0.04]}>
          {/* Front chunky rounded CRT enclosure */}
          <RoundedBox
            args={[2.56, 2.0, 1.04]}
            radius={0.22}
            smoothness={6}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#AEBDF7"
              roughness={0.33}
              metalness={0.02}
              clearcoat={0.58}
              clearcoatRoughness={0.2}
            />
          </RoundedBox>

          {/* Tapered CRT rear shell (mid step) */}
          <RoundedBox
            args={[2.08, 1.58, 0.66]}
            radius={0.18}
            smoothness={5}
            position={[0, 0.02, -0.66]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#9FAFF2"
              roughness={0.36}
              clearcoat={0.48}
            />
          </RoundedBox>

          {/* Tapered CRT rear cathode hump */}
          <RoundedBox
            args={[1.44, 1.1, 0.42]}
            radius={0.14}
            smoothness={5}
            position={[0, 0.0, -1.02]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#91A2EA"
              roughness={0.38}
              clearcoat={0.42}
            />
          </RoundedBox>

          {/* Top ventilation grooves on monitor crown */}
          {[-0.65, -0.39, -0.13, 0.13, 0.39, 0.65].map((vx) => (
            <RoundedBox
              key={`vent-${vx}`}
              args={[0.16, 0.025, 0.42]}
              radius={0.01}
              smoothness={2}
              position={[vx, 1.0, -0.14]}
            >
              <meshStandardMaterial color="#8798DF" roughness={0.65} />
            </RoundedBox>
          ))}

          {/* Front darker grey bezel framing the screen (#6E7686) — proud & clearly visible */}
          <RoundedBox
            args={[2.24, 1.7, 0.14]}
            radius={0.15}
            smoothness={6}
            position={[0, 0.04, 0.495]}
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#6E7686"
              roughness={0.52}
              metalness={0.06}
              clearcoat={0.22}
              clearcoatRoughness={0.35}
            />
          </RoundedBox>

          {/* Inner dark bezel shadow recess */}
          <RoundedBox
            args={[1.98, 1.48, 0.08]}
            radius={0.09}
            smoothness={5}
            position={[0, 0.04, 0.542]}
          >
            <meshStandardMaterial color="#3A4252" roughness={0.64} />
          </RoundedBox>

          {/* Tiny molded chin details under the bezel */}
          <RoundedBox
            args={[0.42, 0.04, 0.03]}
            radius={0.015}
            smoothness={2}
            position={[0, -0.87, 0.525]}
          >
            <meshStandardMaterial color="#8898DF" roughness={0.5} />
          </RoundedBox>
          <mesh position={[0.92, -0.87, 0.532]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial
              color="#7ED957"
              emissive="#4CD964"
              emissiveIntensity={0.9}
              roughness={0.2}
            />
          </mesh>

          {/* 3. SLIGHTLY BULGED CURVED CRT GLASS SCREEN WITH LIVE CANVAS TEXTURE */}
          <mesh
            geometry={screenGeo}
            position={[0, 0.04, 0.568]}
          >
            <meshStandardMaterial
              map={screenTexture}
              emissiveMap={screenTexture}
              emissive="#FFFFFF"
              emissiveIntensity={0.28}
              roughness={0.14}
              metalness={0.02}
            />
          </mesh>

          {/* Subtle glossy curved glass specular overlay */}
          <mesh
            geometry={glassSheenGeo}
            position={[0, 0.04, 0.576]}
            renderOrder={2}
          >
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.11}
              roughness={0.05}
              metalness={0.05}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
              depthWrite={false}
            />
          </mesh>

          {/* 5. SIDE DETAILS ON THE RIGHT SIDE OF THE MONITOR (+X) */}
          {/* Pink round physical button */}
          <group position={[0, 0.34, 0.16]}>
            <mesh position={[1.27, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.15, 0.05, 24]} />
              <meshStandardMaterial color="#8A9CE3" roughness={0.48} />
            </mesh>
            <mesh
              ref={sidePinkBtnRef}
              position={[1.315, 0, 0]}
              rotation={[0, 0, -Math.PI / 2]}
              castShadow
              onClick={handleSideButtonClick('pink')}
            >
              <cylinderGeometry args={[0.115, 0.122, 0.09, 24]} />
              <meshPhysicalMaterial
                color="#FF7AD9"
                roughness={0.22}
                clearcoat={0.85}
                clearcoatRoughness={0.12}
              />
            </mesh>
          </group>

          {/* Yellow round physical button */}
          <group position={[0, -0.02, 0.16]}>
            <mesh position={[1.27, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.15, 0.05, 24]} />
              <meshStandardMaterial color="#8A9CE3" roughness={0.48} />
            </mesh>
            <mesh
              ref={sideYellowBtnRef}
              position={[1.315, 0, 0]}
              rotation={[0, 0, -Math.PI / 2]}
              castShadow
              onClick={handleSideButtonClick('yellow')}
            >
              <cylinderGeometry args={[0.115, 0.122, 0.09, 24]} />
              <meshPhysicalMaterial
                color="#FFD94D"
                roughness={0.22}
                clearcoat={0.85}
                clearcoatRoughness={0.12}
              />
            </mesh>
          </group>

          {/* Small round dial knob below the two buttons */}
          <group position={[1.3, -0.44, 0.16]} rotation={[0, 0, -Math.PI / 2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.105, 0.12, 0.13, 24]} />
              <meshPhysicalMaterial
                color="#7E8AA8"
                roughness={0.42}
                metalness={0.1}
                clearcoat={0.45}
              />
            </mesh>
            {/* Indicator ridge on knob face */}
            <mesh position={[0.04, 0.072, 0]}>
              <boxGeometry args={[0.065, 0.02, 0.022]} />
              <meshStandardMaterial color="#E7ECFA" roughness={0.4} />
            </mesh>
          </group>

          {/* 6. STICKY NOTES (two tilted pale-yellow matte paper notes with tiny shadows) */}
          {/* Top-left bezel sticky note */}
          <group position={[-1.04, 0.78, 0.595]} rotation={[0.05, -0.05, 0.18]}>
            <mesh position={[0.014, -0.016, -0.012]}>
              <planeGeometry args={[0.37, 0.37]} />
              <meshBasicMaterial color="#1E2538" transparent opacity={0.22} depthWrite={false} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.36, 0.36, 0.012]} />
              <meshStandardMaterial
                map={topStickyTexture}
                color="#FFFFFF"
                roughness={0.94}
                metalness={0}
              />
            </mesh>
          </group>

          {/* Lower-right bezel sticky note */}
          <group position={[0.98, -0.68, 0.595]} rotation={[-0.05, 0.06, -0.15]}>
            <mesh position={[0.012, -0.016, -0.012]}>
              <planeGeometry args={[0.35, 0.35]} />
              <meshBasicMaterial color="#1E2538" transparent opacity={0.22} depthWrite={false} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.34, 0.34, 0.012]} />
              <meshStandardMaterial
                map={bottomStickyTexture}
                color="#FFFFFF"
                roughness={0.94}
                metalness={0}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* 7. RED MUG CHARACTER (left of the base, flush on platform) */}
      <MugCharacter
        position={[-1.82, PLATFORM_TOP_Y, 0.34]}
        pointerRef={pointerRef}
        interactiveMode={interactiveMode}
      />

      {/* 9. GLOSSY GREEN SPHERE (resting flush on platform at right of base) */}
      <mesh
        ref={greenBallRef}
        position={[1.82, PLATFORM_TOP_Y + 0.33, 0.36]}
        castShadow
        receiveShadow
        onClick={handleComputerClick}
      >
        <sphereGeometry args={[0.33, 36, 36]} />
        <meshPhysicalMaterial
          color="#7ED957"
          roughness={0.12}
          metalness={0.02}
          clearcoat={0.98}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* 10. FLOATING 4-POINT EXTRUDED SPARKLES & CLICK BURST */}
      <FloatingSparkles burstVersion={burstVersion} />
    </group>
  );
}
