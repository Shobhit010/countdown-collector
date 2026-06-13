export type GameMode = 'ENDLESS' | 'GOLDEN' | 'THIEF' | 'COLLAPSE' | 'TEN_SEC';

export type ClockType = 'COMMON' | 'RARE' | 'GOLDEN' | 'DECAYING' | 'PHANTOM' | 'CURSED';

export interface Clock {
  id: string;
  type: ClockType;
  x: number;
  y: number;
  radius: number;
  value: number; // original time added in seconds
  currentValue: number; // for decaying clocks
  spawnTime: number;
  expiryTime?: number; // for phantom clocks
  pulsePhase: number;
  glowColor: string;
  isCursedSpawnedActive?: boolean;
}

export interface Hazard {
  id: string;
  type: 'LEECH' | 'FROZEN' | 'TRAP';
  x: number;
  y: number;
  radius: number;
  vx?: number;
  vy?: number;
  active?: boolean;
  detonationTimer?: number; // for Trap
  leechPulse?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  type: 'SPARK' | 'RIPPLE' | 'SHOCKWAVE' | 'NUMBER';
  text?: string;
}

export interface GameStats {
  secondsSurvived: number;
  clocksCollected: number;
  peakMultiplier: number;
  totalTimeEarned: number;
  totalDistanceTraveled: number;
  modeScores: Record<GameMode, number>;
}

export interface AccessibilityConfig {
  reducedMotion: boolean;
  highContrast: boolean;
  colorblindTheme: 'DEFAULT' | 'PROTANOPIA' | 'DEUTERANOPIA' | 'TRITANOPIA';
  timerFontSize: 'NORMAL' | 'LARGE' | 'MASSIVE';
  volume: number;
  soundEnabled: boolean;
}
