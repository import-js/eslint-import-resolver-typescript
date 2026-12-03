// `.js` specifiers for TypeScript sources are extension aliases the resolver
// maps to `.ts`/`.tsx` on purpose, which `eslint-plugin-import-x` reports
// since v4.18 unless the `js` extension is allowed
module.exports = require('../base.eslintrc.cjs')(__dirname, { js: 'always' })
