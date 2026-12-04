/**
 * @param {string | string[]} project
 * @param {{ js?: 'always' | 'never' }} [extensions]
 * @returns {TSESLint.ClassicConfig.Config}
 * @import { TSESLint } from '@typescript-eslint/utils'
 */
const base = (project, { js = 'never' } = {}) => ({
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/eslint-recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:import-x/errors',
    'plugin:import-x/typescript',
  ],
  settings: {
    'import-x/resolver': {
      typescript: {
        project,
        noWarnOnMultipleProjects: true,
      },
    },
  },
  rules: {
    'import-x/no-duplicates': 0,
    'import-x/no-unresolved': 2,
    'import-x/extensions': [
      2,
      'ignorePackages',
      {
        js,
        jsx: 'never',
        ts: 'never',
        tsx: 'never',
      },
    ],
    'import-x/order': [
      2,
      {
        alphabetize: {
          order: 'asc',
        },
        'newlines-between': 'always',
      },
    ],
  },
  overrides: [
    {
      files: '**/*.{cjs,cts}',
      env: {
        node: true,
      },
      rules: {
        '@typescript-eslint/no-require-imports': 'off',
      },
    },
  ],
})

module.exports = base
