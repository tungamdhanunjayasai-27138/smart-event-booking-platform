/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#0F172A",
        surface: "#111827",
        card: "#1E293B",
        primary: "#3B82F6",
        secondary: "#8B5CF6",
        accent: "#06B6D4",
        muted: "#94A3B8"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Poppins", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 24px 80px rgba(59, 130, 246, 0.22)",
        violet: "0 24px 80px rgba(139, 92, 246, 0.2)"
      },
      backgroundImage: {
        "premium-gradient": "linear-gradient(135deg, #3B82F6 0%, #8B5CF6 55%, #06B6D4 100%)"
      }
    }
  },
  plugins: []
};
