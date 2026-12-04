import path from 'node:path'

import base from '../base.eslint.config.js'

export default base(path.join(import.meta.dirname, './packages/*/*/tsconfig.json'))
