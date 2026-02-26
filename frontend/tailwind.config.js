/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
	darkMode: ["class"],
	theme: {

		extend: {
			colors: {
				dark: "#05050F",
				surface: "#0D0D1A",
				card: "#111128",
				primary: "#6C47FF",
				brand: {
					50: "#EEF2FF",
					100: "#E0E7FF",
					200: "#C7D2FE",
					300: "#A5B4FC",
					400: "#818CF8",
					500: "#6366F1",
					600: "#6C47FF",
					700: "#4338CA",
					800: "#3730A3",
					900: "#312E81",
					950: "#1E1B4B",
				},
				accent: "#00FFB2",
				"soft-white": "#F0F0FF",
				muted: "#6B6B8A",
				background: "hsl(var(--background))",
				foreground: "hsl(var(--foreground))",
				border: "hsl(var(--border))",
				input: "hsl(var(--input))",
				ring: "hsl(var(--ring))",
				secondary: {
					DEFAULT: "hsl(var(--secondary))",
					foreground: "hsl(var(--secondary-foreground))",
				},
				destructive: {
					DEFAULT: "hsl(var(--destructive))",
					foreground: "hsl(var(--destructive-foreground))",
				},
				popover: {
					DEFAULT: "hsl(var(--popover))",
					foreground: "hsl(var(--popover-foreground))",
				},
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))',
				},
			},
			fontFamily: {
				syne: ["Syne", "sans-serif"],
				dm: ["DM Sans", "sans-serif"],
				poppins: ["Poppins", "sans-serif"],
				sans: ["DM Sans", "Inter", "system-ui", "sans-serif"],
			},
			boxShadow: {
				soft: "0 4px 20px rgba(0, 0, 0, 0.04)",
				premium: "0 8px 30px rgba(0, 0, 0, 0.08)",
				glass: "0 2px 10px rgba(0, 0, 0, 0.05)",
				violet: "0 0 20px rgba(108, 71, 255, 0.3)",
				mint: "0 0 20px rgba(0, 255, 178, 0.3)",
			},
			backgroundImage: {
				'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
				'hero-mesh': "radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%)",
			},
			animation: {
				meteor: "meteor 5s linear infinite",
				'gradient-x': "gradient-x 5s ease infinite",
				'shimmer-slide': "shimmer-slide var(--speed) ease-in-out infinite alternate",
				'spin-around': "spin-around calc(var(--speed)*2) infinite linear",
				'float': "float 3s ease-in-out infinite",
				'float-slow': "float-slow 5s ease-in-out infinite",
			},
			keyframes: {
				meteor: {
					"0%": { transform: "rotate(var(--angle)) translateX(0)", opacity: "1" },
					"70%": { opacity: "1" },
					"100%": { transform: "rotate(var(--angle)) translateX(-500px)", opacity: "0" },
				},
				'shimmer-slide': {
					"to": { transform: "translate(calc(100cqw - 100%), 0)" },
				},
				'spin-around': {
					"0%": { transform: "translateZ(0) rotate(0)" },
					"15%, 35%": { transform: "translateZ(0) rotate(90deg)" },
					"65%, 85%": { transform: "translateZ(0) rotate(270deg)" },
					"100%": { transform: "translateZ(0) rotate(360deg)" },
				},
				'float': {
					"0%, 100%": { transform: "translateY(0px)" },
					"50%": { transform: "translateY(-8px)" },
				},
				'float-slow': {
					"0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
					"50%": { transform: "translateY(-6px) rotate(0.5deg)" },
				},
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
};
