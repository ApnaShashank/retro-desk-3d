import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { NavSection } from '../../utils/typewriter';
import { computeResponsiveRigLayout } from '../../utils/sceneMath';
import { detectSoftwareWebGL } from '../../utils/webglDetect';
import { RetroComputerRig } from './RetroComputerRig';

interface ComputerSceneProps {
  interactiveMode: boolean;
  activeSection: NavSection;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onMessageCycle: (messageIndex: number, fullMessage: string) => void;
  onSelectSection: (section: NavSection) => void;
  externalTriggerRef: React.MutableRefObject<(() => void) | null>;
}

/**
 * On software WebGL (SwiftShader / llvmpipe), paces R3F frameloop="demand"
 * with fenceSync + 80ms cooldown so CPU rendering never starves the browser.
 */
function SoftwareGlPacer({ enabled }: { enabled: boolean }) {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    let timerId = 0;

    const scheduleNext = () => {
      if (!alive) return;
      const ctx = gl.getContext() as WebGL2RenderingContext | null;
      if (ctx && typeof ctx.fenceSync === 'function') {
        const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        ctx.flush();
        const poll = () => {
          if (!alive) {
            if (sync) ctx.deleteSync(sync);
            return;
          }
          const status = sync ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
          if (status === ctx.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) ctx.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (!alive) return;
              invalidate();
              timerId = window.setTimeout(scheduleNext, 16);
            }, 85);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(() => {
          if (!alive) return;
          invalidate();
          scheduleNext();
        }, 100);
      }
    };

    invalidate();
    timerId = window.setTimeout(scheduleNext, 60);

    return () => {
      alive = false;
      window.clearTimeout(timerId);
    };
  }, [enabled, gl, invalidate]);

  return null;
}

export function ComputerScene({
  interactiveMode,
  activeSection,
  pointerRef,
  onMessageCycle,
  onSelectSection,
  externalTriggerRef,
}: ComputerSceneProps) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const layout = useMemo(
    () => computeResponsiveRigLayout(viewport.w, viewport.h),
    [viewport.w, viewport.h],
  );

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="rounded-2xl bg-white/20 px-6 py-4 text-sm text-white">
          Restoring 3D viewport…
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-full w-full"
      data-testid="retro-computer-stage"
      data-software-gl={isSoftwareGl ? 'true' : 'false'}
    >
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        frameloop={isSoftwareGl ? 'demand' : 'always'}
        camera={{ position: [0, 0.32, layout.cameraZ], fov: 35, near: 0.1, far: 60 }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const dom = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const handleRestored = () => {
            setContextLost(false);
          };
          dom.addEventListener('webglcontextlost', handleLost);
          dom.addEventListener('webglcontextrestored', handleRestored);
        }}
      >
        <SoftwareGlPacer enabled={isSoftwareGl} />

        {/* Zero-network procedural studio reflection environment (drei Environment + Lightformers) */}
        <Environment resolution={256} frames={1}>
          {/* Large warm overhead studio softbox */}
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFF8EE"
            scale={[10, 6, 1]}
            position={[0, 6, 3]}
            rotation={[Math.PI / 2.6, 0, 0]}
          />
          {/* Cool periwinkle left fill panel */}
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#B8D4FF"
            scale={[6, 8, 1]}
            position={[-7, 2, 2]}
            rotation={[0, Math.PI / 2.2, 0]}
          />
          {/* Soft lilac-pink right rim softbox */}
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#FFD6F6"
            scale={[6, 7, 1]}
            position={[7, 2, 1]}
            rotation={[0, -Math.PI / 2.2, 0]}
          />
          {/* Gentle front catchlight strip for glossy mug & CRT glass */}
          <Lightformer
            form="circle"
            intensity={1.5}
            color="#FFFFFF"
            scale={3.5}
            position={[2.5, 2.8, 7]}
            rotation={[0, Math.PI, 0]}
          />
        </Environment>

        {/* Balanced studio 3-point lighting with warm/cool contrast */}
        <hemisphereLight args={['#EEF4FF', '#D9B6F2', 1.15]} />
        <directionalLight
          position={[4.5, 6.8, 6.2]}
          intensity={1.45}
          color="#FFF5EA"
          castShadow={!isSoftwareGl}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={22}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />
        <directionalLight position={[-5.2, 3.2, 3.8]} intensity={0.62} color="#B8D0FF" />
        <directionalLight position={[1.5, 4.5, -5.5]} intensity={0.78} color="#F7C6FF" />

        <RetroComputerRig
          interactiveMode={interactiveMode}
          activeSection={activeSection}
          rigScale={layout.scale}
          rigYOffset={layout.yOffset}
          cameraBaseZ={layout.cameraZ}
          pointerRef={pointerRef}
          onMessageCycle={onMessageCycle}
          onSelectSection={onSelectSection}
          externalTriggerRef={externalTriggerRef}
        />
      </Canvas>
    </div>
  );
}
