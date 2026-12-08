export const SCREEN_MESSAGES = [
  'Hello There, Visitor 👋',
  'I build web experiences',
  "Let's work together!",
] as const;

export type NavSection = 'Home' | 'Works' | 'About me' | 'Resume';

export type TypewriterPhase = 'typing' | 'pausing' | 'erasing' | 'waiting';

export interface TypewriterState {
  messageIndex: number;
  charCount: number;
  phase: TypewriterPhase;
  phaseTimer: number;
  cursorTimer: number;
  cursorVisible: boolean;
}

export interface TypewriterConfig {
  typeInterval: number;
  eraseInterval: number;
  pauseDuration: number;
  waitDuration: number;
  cursorBlinkInterval: number;
}

export const DEFAULT_TYPEWRITER_CONFIG: TypewriterConfig = {
  typeInterval: 0.085,
  eraseInterval: 0.045,
  pauseDuration: 2.1,
  waitDuration: 0.45,
  cursorBlinkInterval: 0.52,
};

export function splitChars(text: string): string[] {
  return Array.from(text);
}

export function createInitialTypewriterState(startChars = 12): TypewriterState {
  const firstChars = splitChars(SCREEN_MESSAGES[0]);
  const clamped = Math.max(0, Math.min(startChars, firstChars.length));
  return {
    messageIndex: 0,
    charCount: clamped,
    phase: clamped >= firstChars.length ? 'pausing' : 'typing',
    phaseTimer: 0,
    cursorTimer: 0,
    cursorVisible: true,
  };
}

export function getFullMessage(messageIndex: number): string {
  const len = SCREEN_MESSAGES.length;
  const safeIndex = ((messageIndex % len) + len) % len;
  return SCREEN_MESSAGES[safeIndex];
}

export function getVisibleText(state: TypewriterState): string {
  const chars = splitChars(getFullMessage(state.messageIndex));
  return chars.slice(0, Math.max(0, Math.min(state.charCount, chars.length))).join('');
}

export function cycleMessage(state: TypewriterState): TypewriterState {
  const nextIndex = (state.messageIndex + 1) % SCREEN_MESSAGES.length;
  return {
    messageIndex: nextIndex,
    charCount: 1,
    phase: 'typing',
    phaseTimer: 0,
    cursorTimer: 0,
    cursorVisible: true,
  };
}

export function setMessageIndex(state: TypewriterState, targetIndex: number): TypewriterState {
  const len = SCREEN_MESSAGES.length;
  const safeIndex = ((targetIndex % len) + len) % len;
  return {
    ...state,
    messageIndex: safeIndex,
    charCount: 1,
    phase: 'typing',
    phaseTimer: 0,
    cursorTimer: 0,
    cursorVisible: true,
  };
}

export function advanceTypewriter(
  state: TypewriterState,
  dtSeconds: number,
  config: TypewriterConfig = DEFAULT_TYPEWRITER_CONFIG,
): { state: TypewriterState; changed: boolean } {
  const dt = Math.max(0, Math.min(dtSeconds, 0.25));
  const chars = splitChars(getFullMessage(state.messageIndex));

  let { messageIndex, charCount, phase, phaseTimer, cursorTimer, cursorVisible } = state;
  let changed = false;

  cursorTimer += dt;
  if (cursorTimer >= config.cursorBlinkInterval) {
    const flips = Math.floor(cursorTimer / config.cursorBlinkInterval);
    cursorTimer -= flips * config.cursorBlinkInterval;
    if (flips % 2 === 1) {
      cursorVisible = !cursorVisible;
      changed = true;
    }
  }

  phaseTimer += dt;

  if (phase === 'typing') {
    while (phaseTimer >= config.typeInterval && charCount < chars.length) {
      phaseTimer -= config.typeInterval;
      charCount += 1;
      cursorVisible = true;
      cursorTimer = 0;
      changed = true;
    }
    if (charCount >= chars.length) {
      phase = 'pausing';
      phaseTimer = 0;
    }
  } else if (phase === 'pausing') {
    if (phaseTimer >= config.pauseDuration) {
      phase = 'erasing';
      phaseTimer = 0;
    }
  } else if (phase === 'erasing') {
    while (phaseTimer >= config.eraseInterval && charCount > 0) {
      phaseTimer -= config.eraseInterval;
      charCount -= 1;
      cursorVisible = true;
      cursorTimer = 0;
      changed = true;
    }
    if (charCount <= 0) {
      phase = 'waiting';
      phaseTimer = 0;
    }
  } else if (phase === 'waiting') {
    if (phaseTimer >= config.waitDuration) {
      phase = 'typing';
      phaseTimer = 0;
      charCount = 0;
    }
  }

  return {
    state: {
      messageIndex,
      charCount,
      phase,
      phaseTimer,
      cursorTimer,
      cursorVisible,
    },
    changed,
  };
}
