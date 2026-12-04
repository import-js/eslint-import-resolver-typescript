import tsParser from '@typescript-eslint/parser'
import importX from 'eslint-plugin-import-x'

const files = '**/*.{cjs,cts,js,jsx,mjs,mts,ts,tsx}'

export const rules = (js = 'never') => ({
  'import-x/no-duplicates': 0,
  'import-x/no-unresolved': 2,
  'import-x/extensions': [2, 'ignorePackages', { js, jsx: 'never', ts: 'never', tsx: 'never' }],
  'import-x/order': [
    2,
    {
      alphabetize: { order: 'asc' },
      'newlines-between': 'always',
    },
  ],
})

/**
 * @param {string | string[]} project
 * @param {{ js?: 'always' | 'never'; dir?: string }} [options]
 * @returns {import('eslint').Linter.Config[]}
 */
const base = (project, { js = 'never', dir = '' } = {}) => [
  { ignores: ['**/eslint.config.js'] },
  {
    files: [dir ? `${dir}/${files}` : files],
    plugins: {
      'import-x': importX,
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    settings: {
      'import-x/resolver': {
        typescript: {
          project,
          noWarnOnMultipleProjects: true,
        },
      },
    },
    rules: rules(js),
  },
]

export default base
