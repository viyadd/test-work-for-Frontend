// .eslintrc.cjs

/* eslint-env node */
require("@rushstack/eslint-patch/modern-module-resolution");

module.exports = {
  // Указываем корневой каталог для линтинга
  root: true,

  // Указываем окружения и парсеры
  parserOptions: {
    ecmaVersion: "latest", // Поддержка последних стандартов JS
    sourceType: "module",
    parser: "@typescript-eslint/parser", // Используем TS парсер
  },

  // Определяем расширения (правила)
  extends: [
    // Стандартные правила Vue 3 (рекомендуемые)
    "plugin:vue/vue3-recommended",
    // Правила для TypeScript
    "@vue/eslint-config-typescript/recommended",
    // Отключаем конфликтующие правила форматирования перед Prettier
    "@vue/eslint-config-prettier/skip-formatting",
  ],

  // Дополнительные правила
  rules: {
    // Общие правила Vue
    "vue/multi-word-component-names": "off", // Отключаем, если вы используете однословные имена (например, App.vue)

    // Правила TypeScript
    "@typescript-eslint/no-explicit-any": "warn", // Ограничиваем использование any
    "@typescript-eslint/explicit-function-return-type": "off", // Не всегда обязательно явно указывать возвращаемый тип

    // Правила для продакшена
    "no-console": process.env.NODE_ENV === "production" ? "warn" : "off",
    "no-debugger": process.env.NODE_ENV === "production" ? "warn" : "off",
  },
};
