export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: {
          100: "#2B2621",
          200: "#4D453C",
          300: "#6A6054",
          400: "#8C8173",
          500: "#AFA596",
          600: "#CFC4B7",
          700: "#E3DBCE",
          800: "#F1ECE4",
          900: "#FCFAF6"
        },
        primary: {
          50:  "#FCFBF8",
          100: "#F3EBE0",
          400: "#C4A482",
          500: "#AF8A63",
          600: "#94714D",
          700: "#75583B",
          900: "#402D1E"
        },
        surface: {
          DEFAULT: "#EFECE4",
          card: "rgba(255, 255, 255, 0.4)",
          border: "rgba(175, 165, 150, 0.3)",
          muted: "#B8AE9F"
        }
      },
      fontFamily: {
        sans: ["Outfit", "system-ui", "sans-serif"]
      },
      boxShadow: {
        'depth':       '20px 20px 60px rgba(183,175,162,0.5), -20px -20px 60px rgba(255,255,255,0.8)',
        'inner-depth': 'inset 6px 6px 12px rgba(183,175,162,0.3), inset -6px -6px 12px rgba(255,255,255,0.7)',
        'glow-primary':'0 0 24px rgba(196,164,130,0.55)',
        'glow-sm':     '0 0 12px rgba(196,164,130,0.4)',
      },
      backgroundImage: {
        'shimmer': 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.7) 50%, transparent 60%)',
      },
      animation: {
        // page transitions
        "fade-in":        "fadeIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards",
        "slide-in":       "slideIn 0.55s cubic-bezier(0.16,1,0.3,1) forwards",
        "slide-up":       "slideUp 0.65s cubic-bezier(0.16,1,0.3,1) forwards",
        "slide-down":     "slideDown 0.45s cubic-bezier(0.16,1,0.3,1) forwards",
        "scale-in":       "scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards",
        // ambient
        "pulse-soft":     "pulseSoft 3s ease-in-out infinite",
        "float":          "float 8s ease-in-out infinite",
        "float-slow":     "float 14s ease-in-out infinite",
        "float-fast":     "float 5s ease-in-out infinite",
        "sway":           "sway 10s ease-in-out infinite",
        // shimmer / loading
        "shimmer":        "shimmer 2.2s linear infinite",
        "shimmer-slow":   "shimmer 3.5s linear infinite",
        "skeleton":       "skeleton 1.6s ease-in-out infinite",
        // special
        "spin-slow":      "spin 12s linear infinite",
        "ping-soft":      "pingSoft 2.2s ease-in-out infinite",
        "bounce-gentle":  "bounceGentle 2s ease-in-out infinite",
        "wiggle":         "wiggle 0.5s ease-in-out",
        "glow-pulse":     "glowPulse 2.4s ease-in-out infinite",
        "border-dance":   "borderDance 3s linear infinite",
        "counter":        "counter 0.8s cubic-bezier(0.16,1,0.3,1) forwards",
        "morph":          "morph 8s ease-in-out infinite",
        "gradient-shift": "gradientShift 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn:        { "0%":{ opacity:0 }, "100%":{ opacity:1 } },
        slideIn:       { "0%":{ transform:"translateX(-28px)", opacity:0 }, "100%":{ transform:"translateX(0)", opacity:1 } },
        slideUp:       { "0%":{ transform:"translateY(32px)", opacity:0 }, "100%":{ transform:"translateY(0)", opacity:1 } },
        slideDown:     { "0%":{ transform:"translateY(-20px)", opacity:0 }, "100%":{ transform:"translateY(0)", opacity:1 } },
        scaleIn:       { "0%":{ transform:"scale(0.82)", opacity:0 }, "100%":{ transform:"scale(1)", opacity:1 } },
        pulseSoft:     { "0%,100%":{ opacity:1 }, "50%":{ opacity:0.6 } },
        float:         { "0%,100%":{ transform:"translateY(0px)" }, "50%":{ transform:"translateY(-18px)" } },
        sway:          { "0%,100%":{ transform:"translateX(0px) rotate(0deg)" }, "33%":{ transform:"translateX(12px) rotate(1.5deg)" }, "66%":{ transform:"translateX(-10px) rotate(-1deg)" } },
        shimmer:       { "0%":{ backgroundPosition:"-400px 0" }, "100%":{ backgroundPosition:"400px 0" } },
        skeleton:      { "0%,100%":{ opacity:0.4 }, "50%":{ opacity:1 } },
        pingSoft:      { "0%,100%":{ transform:"scale(1)", opacity:0.8 }, "50%":{ transform:"scale(1.35)", opacity:0 } },
        bounceGentle:  { "0%,100%":{ transform:"translateY(0)" }, "50%":{ transform:"translateY(-6px)" } },
        wiggle:        { "0%,100%":{ transform:"rotate(-3deg)" }, "50%":{ transform:"rotate(3deg)" } },
        glowPulse:     { "0%,100%":{ boxShadow:"0 0 8px rgba(196,164,130,0.3)" }, "50%":{ boxShadow:"0 0 32px rgba(196,164,130,0.7)" } },
        borderDance:   { "0%,100%":{ borderColor:"rgba(255,255,255,0.6)" }, "50%":{ borderColor:"rgba(196,164,130,0.8)" } },
        morph:         { "0%,100%":{ borderRadius:"60% 40% 30% 70%/60% 30% 70% 40%" }, "50%":{ borderRadius:"30% 60% 70% 40%/50% 60% 30% 60%" } },
        gradientShift: { "0%,100%":{ backgroundPosition:"0% 50%" }, "50%":{ backgroundPosition:"100% 50%" } },
        counter:       { "0%":{ transform:"translateY(20px)", opacity:0 }, "100%":{ transform:"translateY(0)", opacity:1 } },
      }
    }
  },
  plugins: []
};