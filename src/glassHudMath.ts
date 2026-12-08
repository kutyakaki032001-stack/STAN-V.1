export const FRONT_GLASS_TRAPEZOID = {
  bottomHalfW: 0.33,
  topHalfW: 0.46,
  halfHeight: Math.hypot(0.92, 0.36) * 0.5, // ~0.4940m
  centerY: 1.26,
  centerZ: -0.44,
  tiltX: Math.atan2(0.36, 0.92), // ~0.3730 rad
} as const;

export function getFrontGlassHalfWidthAtY(localY: number): number {
  const { bottomHalfW, topHalfW, halfHeight } = FRONT_GLASS_TRAPEZOID;
  const span = 2 * halfHeight;
  const t = Math.max(0, Math.min(1, (localY + halfHeight) / span));
  return bottomHalfW + (topHalfW - bottomHalfW) * t;
}

export function clampPointToFrontGlass(
  hx: number,
  hy: number,
  margin = 0.046
): { x: number; y: number; clamped: boolean } {
  const maxY = FRONT_GLASS_TRAPEZOID.halfHeight - margin;
  const cy = Math.max(-maxY, Math.min(maxY, hy));
  const maxX = Math.max(0.02, getFrontGlassHalfWidthAtY(cy) - margin);
  const cx = Math.max(-maxX, Math.min(maxX, hx));
  const clamped = Math.abs(cx - hx) > 1e-5 || Math.abs(cy - hy) > 1e-5;
  return { x: cx, y: cy, clamped };
}

export type EtaMode = 'CLOSING' | 'HOLD' | 'AWAY';

export function computeGlassEtaState(
  surfDistKm: number,
  effectiveSpeedKmS: number,
  dotFwd: number
): { closingKmS: number; etaSec: number; etaMode: EtaMode } {
  const closingKmS = effectiveSpeedKmS * dotFwd;
  if (closingKmS > 0.0005) {
    return {
      closingKmS,
      etaSec: Math.max(0, surfDistKm) / closingKmS,
      etaMode: 'CLOSING',
    };
  }
  if (closingKmS < -0.0005) {
    return {
      closingKmS,
      etaSec: Infinity,
      etaMode: 'AWAY',
    };
  }
  return {
    closingKmS,
    etaSec: Infinity,
    etaMode: 'HOLD',
  };
}
