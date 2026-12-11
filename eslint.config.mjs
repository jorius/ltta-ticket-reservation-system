// packages
import globals from 'globals';
import perfectionist from 'eslint-plugin-perfectionist';
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import stylistic from '@stylistic/eslint-plugin';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

const splitAfterTwo = { singleLine: { maxItems: 2 } };

export default defineConfig([
  globalIgnores(['**/dist', 'api/src/generated']),

  // shared rules between api + app
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    plugins: {
      '@stylistic': stylistic,
      perfectionist,
    },
    rules: {
      '@stylistic/comma-dangle': ['error', 'always-multiline'],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/jsx-quotes': ['error', 'prefer-double'],
      '@stylistic/list-style': ['error', {
        overrides: {
          ObjectExpression: splitAfterTwo,
          ObjectPattern: splitAfterTwo,
          ArrayExpression: splitAfterTwo,
          ArrayPattern: splitAfterTwo,
          CallExpression: splitAfterTwo,
          NewExpression: splitAfterTwo,
          FunctionDeclaration: splitAfterTwo,
          FunctionExpression: splitAfterTwo,
          ArrowFunctionExpression: splitAfterTwo,
        },
      }],
      '@stylistic/function-paren-newline': ['error', { minItems: 3 }],
      '@stylistic/indent': ['error', 2],
      'perfectionist/sort-objects': ['error', {
        type: 'alphabetical',
        groups: ['unknown', 'multiline-member'],
      }],
    },
  },
  // app specific rules (react, vite)
  {
    files: ['app/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  // api specific rules (node, typescript)
  {
    files: ['api/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
]);
