import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: [".bun", "node_modules", "dist", "./worker-configuration.d.ts"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      // Regras clássicas de hooks, como no plugin 5.x, mais as do plugin 7
      // que o código já cumpre. As regras do React Compiler com achados
      // (refs, set-state-in-effect, immutability, purity, memoização e
      // static-components) ficam para quando o projeto adotar o compilador.
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react-hooks/error-boundaries": "error",
      "react-hooks/globals": "error",
      "react-hooks/set-state-in-render": "error",
      // Nova no @eslint/js 10: acusa valores iniciais padrão antes de
      // cadeias if/else, padrão intencional nos jogos e utilitários.
      "no-useless-assignment": "off",
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  }
);
