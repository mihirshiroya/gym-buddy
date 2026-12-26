import ts from "typescript-eslint";
export default [
  { ignores: ["**/dist/**", "**/.expo/**"] },
  ...ts.configs.recommended,
  {
    files: ["packages/{engine,safety}/**/*.{ts,tsx,js,mjs}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{regex:"^(?!\\.\\./(?:contracts/catalogue|safety/index)\\.ts$).*"}] }],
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
