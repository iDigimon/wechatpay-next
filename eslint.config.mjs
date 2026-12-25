import js from '@eslint/js'
import ts from 'typescript-eslint'
const globals = globalThis
export default [
  js.configs.recommended,
  ...ts.configs.recommended,
  { ignores: ['src/generated/**', 'dist/**'] },
  {
    languageOptions: {
      globals: Object.fromEntries(Object.getOwnPropertyNames(globals).map((k) => [k, 'readonly'])),
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
]
