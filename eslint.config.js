import js from "@eslint/js";
import react from "eslint-plugin-react";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
  { ignores: ["node_modules", "dist", ".wrangler", "src/components/ui/**"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node }, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { react, "react-hooks": hooks },
    rules: { "react/jsx-uses-vars": "error", "react/jsx-uses-react": "error", "react-hooks/rules-of-hooks": "error", "no-unused-vars": "warn" },
  },
];
