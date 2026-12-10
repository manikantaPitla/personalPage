/**
 * Design knobs for the "smooth" theme.
 *
 * Change a value here and the whole site follows. The primary (accent) colour is
 * NOT set here: it still comes from the CMS (Settings → Appearance), so you can
 * change it live without touching code.
 */
export const DESIGN = {
  /** Multiplies every corner radius. 0 = sharp, 1 = default, 1.4 = very round. */
  radiusScale: 1,
  /** Frosted-glass blur in px. 0 turns blur off. */
  glassBlur: 18,
  /** How strong the soft coloured glow behind the page is. 0 to 1. */
  auroraStrength: 1,
} as const;

/** CSS variables injected into <head> from the values above. */
export function designCss(): string {
  const { radiusScale, glassBlur, auroraStrength } = DESIGN;
  return `:root{--radius-scale:${radiusScale};--glass-blur:${glassBlur}px;--aurora-strength:${auroraStrength};}`;
}
