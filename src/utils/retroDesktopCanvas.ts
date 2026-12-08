import { NavSection } from './typewriter';

export interface RetroDesktopDrawOptions {
  typedText: string;
  cursorVisible: boolean;
  activeSection: NavSection;
  messageIndex: number;
}

const DESKTOP_ICONS = [
  { label: 'My PC', accent: '#62A8FF', secondary: '#E8F1FF', kind: 'pc' as const },
  { label: 'Works', accent: '#FFB84D', secondary: '#FFE39E', kind: 'folder' as const },
  { label: 'About', accent: '#A88BFF', secondary: '#E5DCFF', kind: 'doc' as const },
  { label: 'Resume', accent: '#FF6B7A', secondary: '#FFD6DA', kind: 'resume' as const },
  { label: 'Music', accent: '#5CD68D', secondary: '#D7F9E4', kind: 'music' as const },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDesktopIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  icon: (typeof DESKTOP_ICONS)[number],
  selected: boolean,
) {
  if (selected) {
    drawRoundedRect(ctx, x - 14, y - 8, 92, 92, 10);
    ctx.fillStyle = 'rgba(46, 98, 242, 0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Subtle icon drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(20, 42, 92, 0.25)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;

  if (icon.kind === 'pc') {
    drawRoundedRect(ctx, x + 6, y + 2, 52, 40, 7);
    ctx.fillStyle = icon.secondary;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#395287';
    ctx.stroke();

    drawRoundedRect(ctx, x + 13, y + 9, 38, 24, 4);
    ctx.fillStyle = icon.accent;
    ctx.fill();

    ctx.fillStyle = '#395287';
    ctx.fillRect(x + 24, y + 43, 16, 6);
    ctx.fillRect(x + 14, y + 49, 36, 5);
  } else if (icon.kind === 'folder') {
    drawRoundedRect(ctx, x + 6, y + 12, 52, 38, 7);
    ctx.fillStyle = icon.accent;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#8F5A12';
    ctx.stroke();

    drawRoundedRect(ctx, x + 6, y + 5, 24, 12, 4);
    ctx.fillStyle = icon.secondary;
    ctx.fill();
    ctx.stroke();
  } else if (icon.kind === 'doc') {
    drawRoundedRect(ctx, x + 12, y + 4, 40, 48, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#5B4A99';
    ctx.stroke();

    ctx.fillStyle = icon.accent;
    ctx.fillRect(x + 20, y + 16, 24, 5);
    ctx.fillStyle = '#C9BEEB';
    ctx.fillRect(x + 20, y + 26, 20, 4);
    ctx.fillRect(x + 20, y + 35, 24, 4);
  } else if (icon.kind === 'resume') {
    drawRoundedRect(ctx, x + 12, y + 4, 40, 48, 6);
    ctx.fillStyle = icon.secondary;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#9E2A38';
    ctx.stroke();

    ctx.fillStyle = icon.accent;
    ctx.beginPath();
    ctx.arc(x + 32, y + 18, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 20, y + 31, 24, 4);
    ctx.fillRect(x + 20, y + 39, 18, 4);
  } else {
    drawRoundedRect(ctx, x + 8, y + 6, 48, 44, 12);
    ctx.fillStyle = icon.accent;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#267847';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + 25, y + 35, 6, 0, Math.PI * 2);
    ctx.arc(x + 41, y + 31, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 29, y + 16, 4, 19);
    ctx.fillRect(x + 45, y + 13, 4, 18);
    ctx.fillRect(x + 29, y + 13, 20, 5);
  }
  ctx.restore();

  // Icon label
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(18, 34, 72, 0.55)';
  ctx.fillText(icon.label, x + 33, y + 61);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(icon.label, x + 32, y + 59);
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.arc(46, -12, 52, 0, Math.PI * 2);
  ctx.arc(98, 2, 40, 0, Math.PI * 2);
  ctx.arc(54, 16, 44, 0, Math.PI * 2);
  ctx.arc(16, 16, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRetroDesktop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: RetroDesktopDrawOptions,
): void {
  ctx.clearRect(0, 0, width, height);

  // 1. Classic nostalgic sky-blue gradient wallpaper
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.72);
  skyGrad.addColorStop(0, '#3C93F8');
  skyGrad.addColorStop(0.55, '#72C2FF');
  skyGrad.addColorStop(1, '#BDE6FF');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft sunlit sky bloom
  const sunGlow = ctx.createRadialGradient(width * 0.78, height * 0.18, 12, width * 0.78, height * 0.18, 240);
  sunGlow.addColorStop(0, 'rgba(255, 253, 224, 0.55)');
  sunGlow.addColorStop(1, 'rgba(255, 253, 224, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, width, height);

  // Fluffy white clouds (old-Windows Bliss feel)
  drawCloud(ctx, width * 0.58, height * 0.2, 1.05, 0.92);
  drawCloud(ctx, width * 0.25, height * 0.26, 0.72, 0.72);
  drawCloud(ctx, width * 0.82, height * 0.34, 0.65, 0.6);

  // Rolling green hills
  const backHillGrad = ctx.createLinearGradient(0, height * 0.52, 0, height);
  backHillGrad.addColorStop(0, '#74D654');
  backHillGrad.addColorStop(1, '#3CA634');
  ctx.fillStyle = backHillGrad;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.68);
  ctx.bezierCurveTo(width * 0.25, height * 0.5, width * 0.55, height * 0.52, width, height * 0.66);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  const frontHillGrad = ctx.createLinearGradient(0, height * 0.6, 0, height);
  frontHillGrad.addColorStop(0, '#62CC47');
  frontHillGrad.addColorStop(1, '#2F942B');
  ctx.fillStyle = frontHillGrad;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.74);
  ctx.bezierCurveTo(width * 0.34, height * 0.62, width * 0.68, height * 0.56, width, height * 0.73);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // 2. Left column of colorful desktop icons
  const selectedIconLabel =
    options.activeSection === 'Works'
      ? 'Works'
      : options.activeSection === 'About me'
        ? 'About'
        : options.activeSection === 'Resume'
          ? 'Resume'
          : 'My PC';

  DESKTOP_ICONS.forEach((icon, index) => {
    drawDesktopIcon(ctx, 44, 40 + index * 124, icon, icon.label === selectedIconLabel);
  });

  // 3. Centered retro OS window
  const winW = 670;
  const winH = 380;
  const winX = Math.round((width - winW) / 2 + 44);
  const winY = Math.round((height - winH) / 2 - 20);

  // Soft window shadow
  ctx.save();
  ctx.shadowColor = 'rgba(20, 32, 74, 0.32)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, winX, winY, winW, winH, 16);
  ctx.fillStyle = '#F7F9FD';
  ctx.fill();
  ctx.restore();

  // Window crisp outer border
  drawRoundedRect(ctx, winX, winY, winW, winH, 16);
  ctx.strokeStyle = '#9CA7BE';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Grey title bar
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(winX + 16, winY);
  ctx.lineTo(winX + winW - 16, winY);
  ctx.quadraticCurveTo(winX + winW, winY, winX + winW, winY + 16);
  ctx.lineTo(winX + winW, winY + 58);
  ctx.lineTo(winX, winY + 58);
  ctx.lineTo(winX, winY + 16);
  ctx.quadraticCurveTo(winX, winY, winX + 16, winY);
  ctx.closePath();
  const titleGrad = ctx.createLinearGradient(winX, winY, winX, winY + 58);
  titleGrad.addColorStop(0, '#E3E7F0');
  titleGrad.addColorStop(1, '#CCD3E2');
  ctx.fillStyle = titleGrad;
  ctx.fill();
  ctx.restore();

  // Title bar bottom hairline
  ctx.fillStyle = '#AAB4C9';
  ctx.fillRect(winX + 2, winY + 57, winW - 4, 2);

  // Three window control dots
  const dotColors = ['#FF5F6D', '#FFC84A', '#4CD97B'];
  dotColors.forEach((color, idx) => {
    ctx.beginPath();
    ctx.arc(winX + 30 + idx * 28, winY + 29, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.stroke();
  });

  // Title bar label
  const windowTitles: Record<NavSection, string> = {
    Home: 'welcome.exe',
    Works: 'works_showcase.exe',
    'About me': 'about_shashank.txt',
    Resume: 'shashank_resume.pdf',
  };
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#4B556B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(windowTitles[options.activeSection], winX + winW / 2, winY + 30);

  // Inner white viewport subtle border
  drawRoundedRect(ctx, winX + 18, winY + 74, winW - 36, winH - 92, 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E1E6F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Small retro greeting header strip inside window
  const sectionSubline: Record<NavSection, string> = {
    Home: 'shashank.dev — Interactive Terminal',
    Works: 'Selected Frontend Products & 3D Experiments',
    'About me': 'Frontend Developer • Creative Problem Solver',
    Resume: 'Experience, UI Systems & Interactive Engineering',
  };
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#7E8AA6';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(sectionSubline[options.activeSection], winX + 42, winY + 104);

  // Main live typed message
  const mainTextY = winY + 194;
  ctx.font = '700 44px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#1E2742';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const textX = winX + 42;
  ctx.fillText(options.typedText, textX, mainTextY);

  // Blinking retro cursor right after typed text
  if (options.cursorVisible) {
    const measured = ctx.measureText(options.typedText).width;
    ctx.fillStyle = '#3B64F5';
    drawRoundedRect(ctx, textX + measured + 6, mainTextY - 24, 14, 48, 3);
    ctx.fill();
  }

  // Subtle status hint at bottom of window body
  ctx.font = '500 17px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#9AA5BE';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const promptDots = `Message ${options.messageIndex + 1} / 3`;
  ctx.fillText(promptDots, winX + 42, winY + winH - 46);

  // 4. Bottom retro taskbar
  const barH = 56;
  const barY = height - barH;
  const barGrad = ctx.createLinearGradient(0, barY, 0, height);
  barGrad.addColorStop(0, '#DCE4F4');
  barGrad.addColorStop(1, '#BFCBE4');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, barY, width, barH);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, barY, width, 2);

  // Start button
  drawRoundedRect(ctx, 14, barY + 9, 114, 38, 8);
  const startGrad = ctx.createLinearGradient(14, barY + 9, 14, barY + 47);
  startGrad.addColorStop(0, '#59C963');
  startGrad.addColorStop(1, '#37A543');
  ctx.fillStyle = startGrad;
  ctx.fill();
  ctx.strokeStyle = '#2B8735';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Start', 71, barY + 29);

  // Active app tab in taskbar
  drawRoundedRect(ctx, 142, barY + 10, 236, 36, 7);
  ctx.fillStyle = '#EFF4FF';
  ctx.fill();
  ctx.strokeStyle = '#9BA9C7';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#2C3A5E';
  ctx.textAlign = 'left';
  ctx.fillText(windowTitles[options.activeSection], 162, barY + 29);

  // System tray clock
  drawRoundedRect(ctx, width - 122, barY + 10, 108, 36, 7);
  ctx.fillStyle = '#C9D5EC';
  ctx.fill();
  ctx.strokeStyle = '#A0AFCB';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#2E3B5C';
  ctx.textAlign = 'center';
  ctx.fillText('11:00 AM', width - 68, barY + 29);

  // Subtle CRT scanline sheen (very delicate so text stays crisp)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let y = 0; y < height; y += 6) {
    ctx.fillRect(0, y, width, 1);
  }
}

export function createPillLabelCanvas(text: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '700 48px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  }
  return canvas;
}

export function createStickyNoteCanvas(variant: 'top' | 'bottom'): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#FFF6AC');
    grad.addColorStop(1, '#FCE97E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle adhesive top band
    ctx.fillStyle = 'rgba(235, 208, 86, 0.35)';
    ctx.fillRect(0, 0, 256, 36);

    // Hand-drawn subtle note lines
    ctx.strokeStyle = 'rgba(130, 112, 54, 0.38)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    if (variant === 'top') {
      ctx.beginPath();
      ctx.moveTo(34, 78);
      ctx.lineTo(188, 74);
      ctx.moveTo(34, 118);
      ctx.lineTo(212, 114);
      ctx.moveTo(34, 158);
      ctx.lineTo(154, 156);
      ctx.stroke();

      // Cute tiny star doodle
      ctx.fillStyle = 'rgba(232, 106, 152, 0.65)';
      ctx.beginPath();
      ctx.arc(204, 198, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(36, 86);
      ctx.lineTo(176, 84);
      ctx.moveTo(36, 130);
      ctx.lineTo(208, 128);
      ctx.moveTo(36, 174);
      ctx.lineTo(142, 172);
      ctx.stroke();
    }
  }
  return canvas;
}
