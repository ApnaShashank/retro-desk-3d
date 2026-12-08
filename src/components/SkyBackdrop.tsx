const SKY_SPARKLES = [
  { top: '11%', left: '16%', size: 11, delay: '0s' },
  { top: '18%', left: '84%', size: 13, delay: '1.1s' },
  { top: '29%', left: '11%', size: 9, delay: '2.2s' },
  { top: '25%', left: '91%', size: 8, delay: '0.6s' },
  { top: '9%', left: '72%', size: 8, delay: '1.8s' },
  { top: '34%', left: '26%', size: 7, delay: '2.9s' },
  { top: '16%', left: '31%', size: 10, delay: '1.4s' },
  { top: '39%', left: '79%', size: 9, delay: '0.3s' },
  { top: '48%', left: '9%', size: 7, delay: '2.5s' },
  { top: '44%', left: '93%', size: 10, delay: '1.7s' },
];

const MARQUEE_PHRASE = 'CODING • CREATING • DESIGNING • ';

export function SkyBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Very soft, blurred white cloud wisps drifting slowly across the upper half */}
      <div
        className="cloud-wisp-a absolute top-[2%] left-[2%] h-[160px] w-[420px] rounded-full opacity-55 blur-2xl sm:h-[200px] sm:w-[580px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.48) 46%, rgba(255,255,255,0) 74%)',
        }}
      />
      <div
        className="cloud-wisp-b absolute top-[10%] right-[-2%] h-[170px] w-[460px] rounded-full opacity-50 blur-2xl sm:h-[220px] sm:w-[640px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.92) 0%, rgba(242,246,255,0.42) 50%, rgba(255,255,255,0) 76%)',
        }}
      />
      <div
        className="cloud-wisp-c absolute top-[24%] left-[24%] h-[135px] w-[380px] rounded-full opacity-38 blur-2xl sm:h-[170px] sm:w-[520px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.32) 48%, rgba(255,255,255,0) 75%)',
        }}
      />

      {/* Tiny white 4-point sparkle dots in the background sky */}
      {SKY_SPARKLES.map((s, idx) => (
        <svg
          key={`sky-sparkle-${idx}`}
          className="sky-sparkle absolute text-white"
          style={{
            top: s.top,
            left: s.left,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: s.delay,
          }}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z" />
        </svg>
      ))}

      {/* Giant outlined background marquee positioned across the middle, BEHIND the 3D computer */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-[44%] overflow-hidden opacity-[0.35]">
        <div className="animate-marquee">
          <div className="flex shrink-0 items-center whitespace-nowrap">
            <span className="font-marquee text-[clamp(86px,17vw,270px)] leading-none pr-6">
              {MARQUEE_PHRASE}
            </span>
            <span className="font-marquee text-[clamp(86px,17vw,270px)] leading-none pr-6">
              {MARQUEE_PHRASE}
            </span>
          </div>
          <div className="flex shrink-0 items-center whitespace-nowrap">
            <span className="font-marquee text-[clamp(86px,17vw,270px)] leading-none pr-6">
              {MARQUEE_PHRASE}
            </span>
            <span className="font-marquee text-[clamp(86px,17vw,270px)] leading-none pr-6">
              {MARQUEE_PHRASE}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
