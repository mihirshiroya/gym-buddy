import ts from "typescript-eslint";
export default [
  { ignores: ["**/dist/**", "**/.expo/**"] },
  ...ts.configs.recommended,
  {
    files: ["packages/{engine,safety}/**/*.{ts,tsx,js,mjs}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["*", "**/*"] }],
      "no-restricted-globals": [
        "error",
        "fetch",
        "process",
        "XMLHttpRequest",
        "WebSocket",
        "require",
      ],
      "no-restricted-syntax": ["error", "ImportExpression"],
    },
  },
];
