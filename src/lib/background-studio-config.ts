export interface LiquidEtherStudioSettings {
  mouseForce: number;
  cursorSize: number;
  isViscous: boolean;
  viscous: number;
  trailStrength: number;
  trailLength: number;
  ringIntensity: number;
  inkDarkness: number;
  inkOpacity: number;
  colors: [string, string, string];
  autoDemo: boolean;
  autoSpeed: number;
  autoIntensity: number;
  isBounce: boolean;
  resolution: number;
}

export const inkBackgroundLiquidSettings: LiquidEtherStudioSettings = {
  mouseForce: 5.8,
  cursorSize: 108,
  isViscous: true,
  viscous: 8,
  trailStrength: 0.35,
  trailLength: 0.75,
  ringIntensity: 0.08,
  inkDarkness: 1.18,
  inkOpacity: 0.72,
  colors: ["#dbe2df", "#213744", "#718995"],
  autoDemo: false,
  autoSpeed: 2,
  autoIntensity: 0.9,
  isBounce: false,
  resolution: 1,
};
