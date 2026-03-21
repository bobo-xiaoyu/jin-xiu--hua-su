/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'bobo-warm': '#FDF6E3', // 暖米色 (面团感，主背景)
        'bobo-red': '#C04851',  // 朱红 (喜庆，主按钮/强调)
        'bobo-gold': '#D4A661', // 橙金 (麦穗/高级，边框/点缀)
        'bobo-green': '#668B8B',// 青绿 (叶片/自然，辅助色)
        'bobo-wood': '#8B572A', // 木色 (案板，文字/背景)
        'bobo-orange': '#F8B195',// 橙粉（蒸笼，辅助色）
        'bobo-gray': '#F5F5F5', // 浅灰（卡片背景）
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '2.5rem',
        'pill': '9999px', // 胶囊形
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'breathe': 'breathe 2s ease-in-out infinite',
        'bounce-slow': 'bounce 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: 1 },
          '50%': { transform: 'scale(1.05)', opacity: 0.95 },
        },
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        }
      },
      boxShadow: {
        'card': '0 4px 12px rgba(212, 166, 97, 0.1)',
        'btn': '0 6px 16px rgba(192, 72, 81, 0.2)',
        'ip': '0 8px 20px rgba(212, 166, 97, 0.25)',
      }
    },
  },
  plugins: [],
}