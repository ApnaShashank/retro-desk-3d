import { NavSection } from '../utils/typewriter';

interface HeroOverlayProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  interactiveMode: boolean;
  onToggleInteractiveMode: () => void;
}

const NAV_ITEMS: NavSection[] = ['Home', 'Works', 'About me', 'Resume'];

export function HeroOverlay({
  activeSection,
  onSelectSection,
  interactiveMode,
  onToggleInteractiveMode,
}: HeroOverlayProps) {
  return (
    <>
      {/* Mobile compact top-left nav row (< md) */}
      <nav
        aria-label="Primary navigation"
        className="absolute top-3.5 left-4 z-30 flex items-center gap-3.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item;
          return (
            <button
              key={`mobile-${item}`}
              type="button"
              onClick={() => onSelectSection(item)}
              aria-current={isActive ? 'page' : undefined}
              className={`font-serif-display cursor-pointer whitespace-nowrap py-1 text-[13px] italic transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isActive
                  ? 'text-white underline decoration-white/80 underline-offset-4'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {item}
            </button>
          );
        })}
      </nav>

      {/* Top-center Header */}
      <header className="pointer-events-none absolute inset-x-0 top-12 z-20 flex flex-col items-center px-5 text-center sm:top-9 md:top-7">
        <p className="font-serif-display text-[17px] italic leading-tight text-white/95 drop-shadow-[0_2px_10px_rgba(32,56,148,0.22)] sm:text-[20px]">
          Hi, I&apos;m
        </p>
        <h1 className="font-serif-display mt-0.5 text-[42px] font-normal leading-[1.06] tracking-[-0.015em] text-white drop-shadow-[0_4px_18px_rgba(26,48,136,0.25)] sm:text-[54px] md:text-[64px]">
          Shashank
        </h1>
        <p className="font-sans-clean mt-2 max-w-[310px] text-[11.5px] font-normal leading-[1.45] text-white/95 drop-shadow-[0_1px_6px_rgba(32,56,148,0.2)] sm:max-w-[680px] sm:text-[13px]">
          A Frontend Developer experienced in building products, with a problem solving and creative mindset.
        </p>
      </header>

      {/* Desktop bottom-left vertical nav + Interactive Mode switch */}
      <div className="absolute bottom-4 left-4 z-30 flex flex-col items-start gap-3 md:bottom-8 md:left-9 md:gap-4">
        <nav
          aria-label="Portfolio sections"
          className="hidden flex-col items-start gap-1.5 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item;
            return (
              <button
                key={`desktop-${item}`}
                type="button"
                onClick={() => onSelectSection(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`font-serif-display group flex cursor-pointer items-center gap-2 py-0.5 text-[16px] italic tracking-[0.01em] transition-transform duration-150 ease-out hover:translate-x-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? 'text-white'
                    : 'text-white/90 hover:text-white'
                }`}
                style={{ textShadow: '0 1px 10px rgba(56, 46, 128, 0.45)' }}
              >
                <span
                  className={`inline-block h-[1px] bg-white transition-all duration-150 ${
                    isActive ? 'w-3.5 opacity-95' : 'w-0 opacity-0 group-hover:w-2.5 group-hover:opacity-75'
                  }`}
                />
                <span>{item}</span>
              </button>
            );
          })}
        </nav>

        {/* Interactive Mode toggle switch */}
        <div className="flex items-center gap-2.5">
          <span
            id="interactive-mode-label"
            className="font-sans-clean text-[11.5px] font-medium tracking-[0.01em] text-white sm:text-[12.5px]"
            style={{ textShadow: '0 1px 10px rgba(56, 46, 128, 0.5)' }}
          >
            Interactive Mode
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={interactiveMode}
            aria-labelledby="interactive-mode-label"
            onClick={onToggleInteractiveMode}
            className={`relative inline-flex h-[24px] w-[44px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              interactiveMode
                ? 'bg-gradient-to-r from-[#4C63F5] to-[#8A5CF6] shadow-[0_3px_12px_rgba(76,99,245,0.45)]'
                : 'bg-[#7A779A]/85 shadow-inner'
            }`}
          >
            <span
              className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_4px_rgba(24,32,74,0.3)] transition-transform duration-200 ease-out ${
                interactiveMode ? 'translate-x-[20px]' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Bottom-right pill badge inside the card */}
      <div className="pointer-events-none absolute right-4 bottom-4 z-30 md:right-7 md:bottom-7">
        <div className="font-sans-clean inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-medium tracking-[-0.01em] text-[#283152] shadow-[0_6px_18px_rgba(44,54,116,0.16)] sm:text-[11.5px]">
          <span className="text-[#5B6CF6]" aria-hidden="true">
            ✦
          </span>
          <span>Made in AI Studio</span>
        </div>
      </div>
    </>
  );
}
