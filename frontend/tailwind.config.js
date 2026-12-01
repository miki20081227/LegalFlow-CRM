/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class", // Включаем темную тему
  theme: {
    extend: {
      colors: {
        // Юридическая палитра: синий/фиолетовый акцент
        primary: {
          DEFAULT: "#6366f1", // Индиго
          dark: "#4f46e5",
        },
        accent: {
          DEFAULT: "#8b5cf6", // Фиолетовый
          dark: "#7c3aed",
        },
      },
    },
  },
  plugins: [],
}