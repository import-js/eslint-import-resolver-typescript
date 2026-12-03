# Patches

## `eslint-plugin-import-x+4.18.1.patch`

Backports two unreleased `extensions` fixes from `eslint-plugin-import-x`:

- [#637](https://github.com/un-ts/eslint-plugin-import-x/pull/637) — only infer an
  extension for a declaration file when its runtime file exists
- [#659](https://github.com/un-ts/eslint-plugin-import-x/pull/659) — don't report a
  missing extension for an extensionless import that resolves to a declaration file
  (fixes [#658](https://github.com/un-ts/eslint-plugin-import-x/issues/658))

Both entry points are patched, because legacy configs (`require`) load the bundled
`lib/index.cjs` while flat configs load `lib/rules/extensions.js`.

**Remove this patch (and possibly `@unts/patch-package` with the `prepare` hook)
once a release containing #637 and #659 is published.**
