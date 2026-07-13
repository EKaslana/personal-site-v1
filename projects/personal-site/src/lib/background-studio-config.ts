export interface LiquidEtherStudioSettings {
  mouseForce: number;
  cursorSize: number;
  isViscous: boolean;
  viscous: number;
  trailStrength: number;
  trailLength: number;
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
  mouseForce: 5.6,
  cursorSize: 118,
  isViscous: true,
  viscous: 17,
  trailStrength: 0.7,
  trailLength: 1.1,
  inkDarkness: 1.18,
  inkOpacity: 0.72,
  colors: ["#dbe2df", "#213744", "#718995"],
  autoDemo: false,
  autoSpeed: 0.5,
  autoIntensity: 0.55,
  isBounce: false,
  resolution: 0.75,
};
