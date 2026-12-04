import base from '../base.eslint.config.js'

// `{ js: 'always' }`: this fixture imports `.js` specifiers that the resolver
// maps to `.ts`/`.tsx` sources on purpose (resolver extension aliases)
export default base(import.meta.dirname, { js: 'always' })
