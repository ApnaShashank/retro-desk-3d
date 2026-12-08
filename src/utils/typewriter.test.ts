import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCREEN_MESSAGES,
  advanceTypewriter,
  createInitialTypewriterState,
  cycleMessage,
  getVisibleText,
  splitChars,
} from './typewriter';

test('splitChars preserves emoji as single grapheme unit', () => {
  const chars = splitChars('Hello 👋');
  assert.equal(chars.length, 7);
  assert.equal(chars[6], '👋');
});

test('typewriter types out characters, pauses, erases, and loops cleanly', () => {
  let state = createInitialTypewriterState(0);
  assert.equal(getVisibleText(state), '');

  const fullLen = splitChars(SCREEN_MESSAGES[0]).length;

  // Advance enough to finish typing the first message
  for (let i = 0; i < fullLen + 2; i++) {
    const res = advanceTypewriter(state, 0.1);
    state = res.state;
  }
  assert.equal(getVisibleText(state), SCREEN_MESSAGES[0]);
  assert.equal(state.phase, 'pausing');

  // Advance past pause duration
  for (let i = 0; i < 25; i++) {
    state = advanceTypewriter(state, 0.1).state;
  }
  assert.equal(state.phase, 'erasing');

  // Advance until fully erased and in waiting phase
  let guard = 0;
  while (state.phase === 'erasing' && guard < 100) {
    state = advanceTypewriter(state, 0.045).state;
    guard += 1;
  }
  assert.equal(getVisibleText(state), '');
  assert.equal(state.phase, 'waiting');

  // Advance past waitDuration and verify typing resumes cleanly
  for (let i = 0; i < 8; i++) {
    state = advanceTypewriter(state, 0.1).state;
  }
  assert.equal(state.phase, 'typing');
  assert.ok(getVisibleText(state).length > 0);
});

test('cycleMessage advances through all 3 requested messages and wraps around', () => {
  let state = createInitialTypewriterState(5);
  assert.equal(state.messageIndex, 0);

  state = cycleMessage(state);
  assert.equal(state.messageIndex, 1);
  assert.equal(getVisibleText(state), 'I');

  state = cycleMessage(state);
  assert.equal(state.messageIndex, 2);
  assert.equal(getVisibleText(state), 'L');

  state = cycleMessage(state);
  assert.equal(state.messageIndex, 0);
  assert.equal(getVisibleText(state), 'H');
});

test('advanceTypewriter reports changed=false between character and blink ticks', () => {
  const state = createInitialTypewriterState(4);
  const res = advanceTypewriter(state, 0.01);
  assert.equal(res.changed, false);
});
