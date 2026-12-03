// `/images/foo.js` is an extension alias the resolver maps to `public/foo.*`,
// which `eslint-plugin-import-x` reports since v4.18 unless `.js` is allowed
module.exports = require('../base.eslintrc.cjs')(__dirname, { js: 'always' })
