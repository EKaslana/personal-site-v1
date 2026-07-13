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
  mouseForce: 6.2,
  cursorSize: 86,
  isViscous: true,
  viscous: 6,
  trailStrength: 1.15,
  trailLength: 0.5,
  ringIntensity: 0.09,
  inkDarkness: 1.05,
  inkOpacity: 0.72,
  colors: ["#dbe2df", "#213744", "#718995"],
  autoDemo: false,
  autoSpeed: 2,
  autoIntensity: 1.55,
  isBounce: false,
  resolution: 1,
};
