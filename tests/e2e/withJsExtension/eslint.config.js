import base from '../base.eslint.config.js'

export default [
  ...base(import.meta.dirname),
  {
    rules: {
      'import-x/extensions': [
        2,
        'ignorePackages',
        {
          ts: 'never',
          tsx: 'never',
        },
      ],
    },
  },
]
