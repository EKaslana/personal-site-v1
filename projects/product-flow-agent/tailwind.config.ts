import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050814"
      },
      boxShadow: {
        glow: "0 24px 80px rgba(4, 10, 24, 0.36)"
      }
    }
  },
  plugins: []
};

export default config;
