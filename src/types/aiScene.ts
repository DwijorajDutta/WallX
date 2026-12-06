export type AiCelestialType =
  | 'none'
  | 'sun'
  | 'moon'
  | 'crescent'
  | 'eclipse'
  | 'planet_ringed'
  | 'nebula';

export type AiShapeType =
  | 'mountain_ridge'
  | 'wave_ribbon'
  | 'arch'
  | 'pillar'
  | 'sphere'
  | 'ring'
  | 'polygon'
  | 'beam'
  | 'tree_silhouette'
  | 'torii_gate'
  | 'organic_blob'
  | 'contour_ring'
  | 'horizon_line';

export interface AiSceneShape {
  type: AiShapeType;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number; // normalized 0..1.5
  height: number; // normalized 0..1.5
  rotationDeg: number;
  color: string;
  secondaryColor?: string;
  opacity: number; // 0.05..1
  strokeOnly?: boolean;
  strokeWidth?: number; // 1..12
  blurPx?: number; // 0..40
  points?: Array<{ x: number; y: number }>;
}

export interface AiWallpaperScene {
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  gradientAngleDeg: number;
  glowX: number;
  glowY: number;
  glowRadius: number;
  glowColor: string;
  glowOpacity: number;
  starCount: number;
  mistBands: number;
  grainIntensity: number;
  celestial: {
    type: AiCelestialType;
    x: number;
    y: number;
    radius: number;
    color: string;
    glowColor: string;
  };
  shapes: AiSceneShape[];
  palette: [string, string, string];
  curatorialNote: string;
}
