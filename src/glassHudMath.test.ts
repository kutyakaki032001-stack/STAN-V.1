import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FRONT_GLASS_TRAPEZOID,
  getFrontGlassHalfWidthAtY,
  clampPointToFrontGlass,
  computeGlassEtaState,
} from './glassHudMath';

test('trapezoid half-width interpolates linearly from bottom sill to top header', () => {
  const { bottomHalfW, topHalfW, halfHeight } = FRONT_GLASS_TRAPEZOID;
  assert.ok(Math.abs(getFrontGlassHalfWidthAtY(-halfHeight) - bottomHalfW) < 1e-6);
  assert.ok(Math.abs(getFrontGlassHalfWidthAtY(halfHeight) - topHalfW) < 1e-6);
  assert.ok(Math.abs(getFrontGlassHalfWidthAtY(0) - (bottomHalfW + topHalfW) * 0.5) < 1e-6);
});

test('clampPointToFrontGlass keeps points inside the trapezoid glass perimeter', () => {
  const inside = clampPointToFrontGlass(0.1, -0.1, 0.046);
  assert.equal(inside.clamped, false);
  assert.equal(inside.x, 0.1);
  assert.equal(inside.y, -0.1);

  // Near bottom sill where trapezoid is narrower (0.33 half-width)
  const clampedBottom = clampPointToFrontGlass(0.42, -0.44, 0.046);
  assert.equal(clampedBottom.clamped, true);
  assert.ok(clampedBottom.x < 0.33);
  assert.ok(clampedBottom.y >= -(FRONT_GLASS_TRAPEZOID.halfHeight - 0.046) - 1e-6);
});

test('computeGlassEtaState classifies closing, hold, and receding targets', () => {
  const closing = computeGlassEtaState(1000, 100, 1.0);
  assert.equal(closing.etaMode, 'CLOSING');
  assert.equal(closing.etaSec, 10);

  const hold = computeGlassEtaState(1000, 100, 0);
  assert.equal(hold.etaMode, 'HOLD');
  assert.equal(hold.etaSec, Infinity);

  const away = computeGlassEtaState(1000, 100, -0.8);
  assert.equal(away.etaMode, 'AWAY');
  assert.equal(away.etaSec, Infinity);
});
