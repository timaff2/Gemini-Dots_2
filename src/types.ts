export interface ArtConfig {
  width: number;
  height: number;
  numDots: number;
  speed: number;
  connectionRadius: number;
  maxConnections: number;
  lineBrightness: number;
  dotBrightness: number;
  dotSize: number;
}

export interface SavedConfig {
  id: string;
  name: string;
  config: ArtConfig;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
