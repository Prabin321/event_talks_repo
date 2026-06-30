export type EffectType = 'none' | 'snowflakes' | 'balloons';
export type ParticleSize = 'small' | 'medium' | 'large';
export type ParticleCount = 'low' | 'medium' | 'high';

export interface Particle {
  id: string;
  x: number; // horizontal percentage position, e.g. 5 to 95
  size: number; // size in pixels
  duration: number; // animation duration in seconds
  drift: number; // horizontal wiggle amplitude
  rotation: number; // initial list/spin rotation degrees
  color?: string; // custom color gradient/hex for balloons
  shapeIndex?: number; // variation index
}

