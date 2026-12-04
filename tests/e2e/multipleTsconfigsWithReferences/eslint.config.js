import path from 'node:path'

import base from '../base.eslint.config.js'

export default base([
  path.resolve(import.meta.dirname, 'tsconfig.node.json'),
  path.resolve(import.meta.dirname, 'tsconfig.web.json'),
])
