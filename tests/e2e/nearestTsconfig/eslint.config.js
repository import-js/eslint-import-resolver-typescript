import path from 'node:path'

import base from '../base.eslint.config.js'

export default base(
  ['tsconfig.json', 'a/tsconfig.json', 'a/b/tsconfig.json', 'a/b/c/tsconfig.json'].map(tsconfig =>
    path.resolve(import.meta.dirname, tsconfig),
  ),
)
