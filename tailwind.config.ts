import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        '350x441': {'raw': '(max-width: 350px) and (max-height: 441px)'}
      },
      // Add custom utilities for word wrap and truncation
      truncate: {
        lines: {
          1: "1",
          2: "2",
          3: "3",
          
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
     
    },
  },
  variants: {
    extend: {},
  },
  plugins: [],
};

export default config;
