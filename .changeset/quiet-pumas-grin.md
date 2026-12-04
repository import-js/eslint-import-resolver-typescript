---
"eslint-import-resolver-typescript": patch
---

fix: support `tsconfig: 'auto'` from `unrs-resolver` v1.13

Also bumps `unrs-resolver` to v1.13, which resolves Yarn PnP from
`process.cwd()`: nested PnP projects are no longer resolved when the process
runs outside them, launch ESLint via `yarn` or with `--require .pnp.cjs`.
