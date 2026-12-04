import { defineConfig } from '@1stg/nano-staged'

export default {
  ...defineConfig({ tsconfig: 'tsconfig.json' }),
  'tests/e2e/absoluteAlias/**/*.ts?(x)': () => 'tsc -p tests/e2e/absoluteAlias --noEmit',
}
