export interface ParallaxTargets {
  rigRotX: number;
  rigRotY: number;
  cameraOffsetX: number;
  cameraOffsetY: number;
}

export interface PupilOffset {
  x: number;
  y: number;
}

export interface ResponsiveRigLayout {
  scale: number;
  yOffset: number;
  cameraZ: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function computeParallaxTargets(
  pointerX: number,
  pointerY: number,
  interactive: boolean,
): ParallaxTargets {
  const nx = clamp(pointerX, -1, 1);
  const ny = clamp(pointerY, -1, 1);
  const factor = interactive ? 1 : 0.45;
  return {
    rigRotY: nx * 0.14 * factor,
    rigRotX: -ny * 0.08 * factor,
    cameraOffsetX: nx * 0.34 * factor,
    cameraOffsetY: ny * 0.2 * factor,
  };
}

export function computeMugPupilOffset(
  pointerX: number,
  pointerY: number,
  interactive: boolean,
  maxRadius = 0.042,
): PupilOffset {
  if (!interactive) {
    return { x: 0, y: 0 };
  }
  const nx = clamp(pointerX, -1, 1);
  const ny = clamp(pointerY, -1, 1);
  const len = Math.hypot(nx, ny);
  if (len <= 0.0001) {
    return { x: 0, y: 0 };
  }
  const normalizedScale = Math.min(1, len);
  return {
    x: (nx / len) * maxRadius * normalizedScale,
    y: (ny / len) * maxRadius * normalizedScale * 0.85,
  };
}

export function computeBlinkScaleY(
  elapsedSeconds: number,
  blinkPeriod = 3.8,
  blinkDuration = 0.12,
): number {
  if (blinkPeriod <= blinkDuration || elapsedSeconds < 0) {
    return 1;
  }
  const cyclePos = elapsedSeconds % blinkPeriod;
  const blinkStart = blinkPeriod - blinkDuration;
  if (cyclePos < blinkStart) {
    return 1;
  }
  const t = (cyclePos - blinkStart) / blinkDuration;
  // Smooth symmetric dip down to 0.1 at midpoint
  const dip = Math.sin(t * Math.PI);
  return clamp(1 - 0.9 * dip, 0.1, 1);
}

export function computeBounceOffset(bounceElapsed: number, duration = 0.48): {
  offsetY: number;
  scaleY: number;
  scaleXZ: number;
} {
  if (bounceElapsed < 0 || bounceElapsed >= duration) {
    return { offsetY: 0, scaleY: 1, scaleXZ: 1 };
  }
  const p = bounceElapsed / duration;
  const env = Math.exp(-5.2 * p);
  const wave = Math.sin(p * Math.PI * 2.5);
  const offsetY = Math.max(0, wave) * env * 0.22;
  const stretch = wave * env * 0.06;
  return {
    offsetY,
    scaleY: 1 + stretch,
    scaleXZ: 1 - stretch * 0.45,
  };
}

export function computeResponsiveRigLayout(
  width: number,
  height: number,
): ResponsiveRigLayout {
  const safeW = Math.max(320, width);
  const safeH = Math.max(480, height);
  const aspect = safeW / safeH;

  if (safeW < 640) {
    // Fit the full 5.0-unit wide platform (including mug and green sphere) inside portrait width
    const mobileScale = clamp(aspect * 0.9, 0.38, 0.54);
    return {
      scale: mobileScale,
      yOffset: -0.22,
      cameraZ: 9.2,
    };
  }

  if (safeW < 1024) {
    return {
      scale: 0.68,
      yOffset: -0.42,
      cameraZ: 8.6,
    };
  }

  const desktopScale = aspect < 1.35 ? 0.74 : 0.82;
  return {
    scale: desktopScale,
    yOffset: -0.52,
    cameraZ: 8.2,
  };
}
