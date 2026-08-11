import js from "@eslint/js";

const eslintConfig = [
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "coverage/**"]
  },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: {
        console: "readonly",
        process: "readonly",
        global: "readonly",
        Response: "readonly",
        FormData: "readonly",
        fetch: "readonly",
        window: "readonly",
        CustomEvent: "readonly"
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    rules: {
      "no-unused-vars": "off",
      "no-undef": "error"
    }
  }
];

export default eslintConfig;
