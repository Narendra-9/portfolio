import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist', 'knowledge']),
  {
    files: ['**/*.{js,jsx,mjs}'],
    rules: {
      eqeqeq: 'error',
      'no-undef': 'error',
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]' }], // without a plugin, ESLint does not see JSX use a component
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    // The conversation waits in effects for a connection, then starts a call or sends a question. That has to set state.
    rules: { 'react-hooks/set-state-in-effect': 'off' },
  },
  {
    files: ['api/**', 'evals/**', '*.{js,mjs}'],
    languageOptions: { globals: globals.node },
  },
]);
