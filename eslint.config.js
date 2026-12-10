import vue from "eslint-plugin-vue";
import tseslint from "typescript-eslint";

export default tseslint.config(
  ...tseslint.configs.recommended,
  ...vue.configs["flat/essential"],
  {
    files: ["**/*.ts"],
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }]
    }
  },
  {
    files: ["**/app/pages/**/*.vue"],
    rules: {
      "vue/multi-word-component-names": "off"
    }
  },
  {
    ignores: ["**/dist/**", "**/node_modules/**", "**/.nuxt/**", "coverage/**"]
  }
);
