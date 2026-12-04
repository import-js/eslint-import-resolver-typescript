import path from 'node:path'

import base from '../base.eslint.config.js'

export default [
  ...base(path.join(import.meta.dirname, 'module-a'), { dir: 'module-a' }),
  ...base(path.join(import.meta.dirname, 'module-b'), { dir: 'module-b' }),
]
