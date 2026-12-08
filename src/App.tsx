import { useCallback, useRef, useState } from 'react';
import { NavSection, SCREEN_MESSAGES } from './utils/typewriter';
import { SkyBackdrop } from './components/SkyBackdrop';
import { HeroOverlay } from './components/HeroOverlay';
import { ComputerScene } from './components/scene/ComputerScene';

export default function App() {
  const [interactiveMode, setInteractiveMode] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>('Home');
  const [messageIndex, setMessageIndex] = useState(0);
  const [activeMessage, setActiveMessage] = useState<string>(SCREEN_MESSAGES[0]);

  const cardRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const externalTriggerRef = useRef<(() => void) | null>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }, []);

  const handleMessageCycle = useCallback((idx: number, fullMsg: string) => {
    setMessageIndex(idx);
    setActiveMessage(fullMsg);
  }, []);

  const handleToggleInteractiveMode = useCallback(() => {
    setInteractiveMode((prev) => !prev);
  }, []);

  const handleSelectSection = useCallback((section: NavSection) => {
    setActiveSection(section);
    if (section === 'Works') {
      setMessageIndex(1);
      setActiveMessage(SCREEN_MESSAGES[1]);
    } else if (section === 'About me') {
      setMessageIndex(0);
      setActiveMessage(SCREEN_MESSAGES[0]);
    } else if (section === 'Resume') {
      setMessageIndex(2);
      setActiveMessage(SCREEN_MESSAGES[2]);
    }
  }, []);

  return (
    <div className="h-dvh w-screen overflow-hidden bg-[#E9E9EC] p-[10px] sm:p-[16px] md:p-[22px] select-none">
      <main
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        data-interactive={interactiveMode ? 'true' : 'false'}
        data-active-section={activeSection}
        data-message-index={String(messageIndex)}
        data-active-message={activeMessage}
        className="relative h-full w-full overflow-hidden rounded-[20px] md:rounded-[28px]"
        style={{
          background:
            'linear-gradient(180deg, #2E62F2 0%, #7C8CF8 38%, #C5A8EA 72%, #E9CDF2 100%)',
          boxShadow:
            '0 24px 60px -15px rgba(34, 46, 108, 0.24), 0 8px 22px -10px rgba(46, 98, 242, 0.14)',
        }}
      >
        {/* Layer 1: Drifting soft clouds, tiny sky sparkles, and giant outlined marquee BEHIND 3D */}
        <SkyBackdrop />

        {/* Layer 2: Real-time 3D Retro Computer Scene */}
        <div className="absolute inset-0 z-10">
          <ComputerScene
            interactiveMode={interactiveMode}
            activeSection={activeSection}
            pointerRef={pointerRef}
            onMessageCycle={handleMessageCycle}
            onSelectSection={handleSelectSection}
            externalTriggerRef={externalTriggerRef}
          />
        </div>

        {/* Layer 3: Header, Left Vertical Nav + Interactive Mode Toggle, Bottom-Right Badge */}
        <HeroOverlay
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          interactiveMode={interactiveMode}
          onToggleInteractiveMode={handleToggleInteractiveMode}
        />
      </main>
    </div>
  );
}
