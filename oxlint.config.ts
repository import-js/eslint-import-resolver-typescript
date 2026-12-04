import { defineConfig } from '@1stg/oxlint-config'

export default defineConfig({
  ignorePatterns: ['tests'],
  rules: {
    'prefer-const': ['error', { destructuring: 'all' }],
    // `Array#toSorted` requires Node.js >= 20, this package supports Node.js 16
    'unicorn/no-array-sort': 'off',
  },
})
