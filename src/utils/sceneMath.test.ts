import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBlinkScaleY,
  computeBounceOffset,
  computeMugPupilOffset,
  computeParallaxTargets,
  computeResponsiveRigLayout,
} from './sceneMath';

test('computeMugPupilOffset tracks pointer when interactive and stays bounded', () => {
  const active = computeMugPupilOffset(1, 1, true, 0.042);
  const dist = Math.hypot(active.x, active.y);
  assert.ok(dist > 0.02);
  assert.ok(dist <= 0.043);

  const disabled = computeMugPupilOffset(1, 1, false, 0.042);
  assert.deepEqual(disabled, { x: 0, y: 0 });
});

test('computeBlinkScaleY dips to 0.1 during 120ms blink window', () => {
  assert.equal(computeBlinkScaleY(1.0, 3.8, 0.12), 1);
  const midBlink = computeBlinkScaleY(3.74, 3.8, 0.12);
  assert.ok(midBlink <= 0.12, `Expected midBlink <= 0.12, got ${midBlink}`);
});

test('computeParallaxTargets scales with pointer and dampens when interactive is off', () => {
  const on = computeParallaxTargets(1, 0, true);
  const off = computeParallaxTargets(1, 0, false);
  assert.ok(on.rigRotY > 0);
  assert.ok(off.rigRotY > 0 && off.rigRotY < on.rigRotY);
});

test('computeBounceOffset lifts and settles back to neutral', () => {
  const start = computeBounceOffset(0.08);
  const done = computeBounceOffset(0.6);
  assert.ok(start.offsetY > 0);
  assert.deepEqual(done, { offsetY: 0, scaleY: 1, scaleXZ: 1 });
});

test('computeResponsiveRigLayout scales down smoothly on mobile', () => {
  const desktop = computeResponsiveRigLayout(1440, 900);
  const mobile = computeResponsiveRigLayout(390, 844);
  assert.ok(mobile.scale < desktop.scale);
  assert.ok(mobile.cameraZ > desktop.cameraZ);
});
