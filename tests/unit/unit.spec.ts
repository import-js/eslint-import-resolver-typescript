import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {
  createTypeScriptImportResolver,
  resolve,
  TSCONFIG_NOT_FOUND_REGEXP,
} from 'eslint-import-resolver-typescript'
import { exec } from 'tinyexec'

const { dirname } = import.meta

const TIMEOUT = 60_000

const writeJson = (filePath: string, data: unknown) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, JSON.stringify(data))
}

const writeText = (filePath: string, content: string) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content)
}

const withTempDir = (fn: (root: string) => void) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'eslint-import-resolver-ts-')))
  try {
    fn(root)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

describe('createTypeScriptImportResolver', async () => {
  it(
    'should work with pnp',
    async () => {
      const pnpDir = path.resolve(dirname, 'pnp')

      await exec('yarn', [], {
        nodeOptions: {
          cwd: pnpDir,
        },
      })

      const testfile = path.resolve(pnpDir, '__test__.js')

      // `unrs-resolver` discovers the Yarn PnP manifest from `process.cwd()`
      // and only enables PnP when told that the process runs under Yarn PnP
      const cwd = process.cwd()
      const previousPnpEnv = process.env.UNRS_RESOLVER_YARN_PNP
      process.env.UNRS_RESOLVER_YARN_PNP = '1'
      process.chdir(pnpDir)

      try {
        const resolver = createTypeScriptImportResolver()

        expect(resolver.resolve('pnpapi', testfile)).toMatchInlineSnapshot(`
        {
          "found": true,
          "path": "<ROOT>/tests/unit/pnp/.pnp.cjs",
        }
      `)

        expect(resolver.resolve('lodash.zip', testfile)).toMatchInlineSnapshot(`
      {
        "found": true,
        "path": "<ROOT>/tests/unit/pnp/.yarn/cache/lodash.zip-npm-4.2.0-5299417ec8-e596da80a6.zip/node_modules/lodash.zip/index.js",
      }
    `)

        expect(resolver.resolve('@atlaskit/pragmatic-drag-and-drop/combine', testfile))
          .toMatchInlineSnapshot(`
      {
        "found": true,
        "path": "<ROOT>/tests/unit/pnp/.yarn/cache/@atlaskit-pragmatic-drag-and-drop-npm-1.7.0-2fb827d798-dc5f297086.zip/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/types/entry-point/combine.d.ts",
      }
    `)
      } finally {
        process.chdir(cwd)
        if (previousPnpEnv === undefined) {
          delete process.env.UNRS_RESOLVER_YARN_PNP
        } else {
          process.env.UNRS_RESOLVER_YARN_PNP = previousPnpEnv
        }
      }
    },
    TIMEOUT,
  )

  it('should resolve .d.ts with .ts extension', () => {
    const dtsDir = path.resolve(dirname, 'dts')

    const resolver = createTypeScriptImportResolver()

    const testfile = path.resolve(dtsDir, '__test__.js')

    expect(resolver.resolve('./foo.ts', testfile)).toMatchInlineSnapshot(`
      {
        "found": true,
        "path": "<ROOT>/tests/unit/dts/foo.d.ts",
      }
    `)
  })

  it('should error on malformed tsconfig reference', () => {
    const project = path.resolve(dirname, 'malformed-reference')

    const resolver = createTypeScriptImportResolver({ project })

    const testfile = path.resolve(project, '__test__.js')

    expect(() => resolver.resolve('index.js', testfile)).toThrowError(TSCONFIG_NOT_FOUND_REGEXP)
  })

  it('should resolve paths per owning project when a referenced project uses extends', () => {
    withTempDir(root => {
      writeJson(path.join(root, 'tsconfig.base.json'), { compilerOptions: {} })
      writeJson(path.join(root, 'packages/lib/tsconfig.json'), {
        extends: '../../tsconfig.base.json',
        compilerOptions: { composite: true },
        include: ['src'],
      })
      writeText(path.join(root, 'packages/lib/src/index.ts'), 'export const lib = 1;\n')
      writeJson(path.join(root, 'packages/app/tsconfig.json'), {
        compilerOptions: { paths: { '@app/*': ['./src/*'] } },
        references: [{ path: '../lib' }],
        include: ['src'],
      })
      writeText(path.join(root, 'packages/app/src/foo.ts'), 'export const foo = 1;\n')
      writeText(
        path.join(root, 'packages/app/src/index.ts'),
        'import { foo } from "@app/foo";\nexport { foo };\n',
      )

      const appTsconfig = path.join(root, 'packages/app/tsconfig.json')
      const appFile = path.join(root, 'packages/app/src/index.ts')
      const appFoo = path.join(root, 'packages/app/src/foo.ts')
      const libFile = path.join(root, 'packages/lib/src/index.ts')

      expect(resolve('@app/foo', appFile, { project: appTsconfig })).toEqual({
        found: true,
        path: appFoo,
      })

      const cwd = process.cwd()
      process.chdir(root)
      try {
        expect(
          resolve('@app/foo', 'packages/app/src/index.ts', {
            project: 'packages/app/tsconfig.json',
          }),
        ).toEqual({
          found: true,
          path: appFoo,
        })
      } finally {
        process.chdir(cwd)
      }

      expect(resolve('@app/foo', libFile, { project: appTsconfig })).toEqual({
        found: false,
      })
    })
  })

  it('should not let a referenced project extending a baseUrl config shadow or leak paths', () => {
    withTempDir(root => {
      writeJson(path.join(root, 'tsconfig.base.json'), {
        compilerOptions: { baseUrl: '.' },
      })
      writeJson(path.join(root, 'packages/lib/tsconfig.json'), {
        extends: '../../tsconfig.base.json',
        compilerOptions: {
          composite: true,
          paths: {
            '@app/*': ['./packages/lib/src/*'],
            '@lib/*': ['./packages/lib/src/*'],
          },
        },
        include: ['src'],
      })
      writeText(path.join(root, 'packages/lib/src/foo.ts'), 'export const foo = "lib";\n')
      writeText(path.join(root, 'packages/lib/src/index.ts'), 'export const lib = 1;\n')
      writeJson(path.join(root, 'packages/app/tsconfig.json'), {
        compilerOptions: { paths: { '@app/*': ['./src/*'] } },
        references: [{ path: '../lib' }],
        include: ['src'],
      })
      writeText(path.join(root, 'packages/app/src/foo.ts'), 'export const foo = "app";\n')
      writeText(path.join(root, 'packages/app/src/index.ts'), 'export const app = 1;\n')

      const appTsconfig = path.join(root, 'packages/app/tsconfig.json')
      const appFile = path.join(root, 'packages/app/src/index.ts')
      const appFoo = path.join(root, 'packages/app/src/foo.ts')
      const libFile = path.join(root, 'packages/lib/src/index.ts')
      const libFoo = path.join(root, 'packages/lib/src/foo.ts')

      expect(resolve('@app/foo', appFile, { project: appTsconfig })).toEqual({
        found: true,
        path: appFoo,
      })
      expect(resolve('@lib/index', appFile, { project: appTsconfig })).toEqual({
        found: false,
      })
      expect(resolve('@app/foo', libFile, { project: appTsconfig })).toEqual({
        found: true,
        path: libFoo,
      })
      expect(resolve('@lib/index', libFile, { project: appTsconfig })).toEqual({
        found: true,
        path: libFile,
      })
    })
  })

  it('should isolate paths across solution-style references when a reference uses extends', () => {
    withTempDir(root => {
      writeJson(path.join(root, 'tsconfig.json'), {
        files: [],
        references: [{ path: './packages/app' }, { path: './packages/lib' }],
      })
      writeJson(path.join(root, 'tsconfig.base.json'), {
        compilerOptions: { baseUrl: '.' },
      })
      writeJson(path.join(root, 'packages/lib/tsconfig.json'), {
        extends: '../../tsconfig.base.json',
        compilerOptions: {
          composite: true,
          paths: { '@lib/*': ['./packages/lib/src/*'] },
        },
        include: ['src'],
      })
      writeText(path.join(root, 'packages/lib/src/index.ts'), 'export const lib = 1;\n')
      writeJson(path.join(root, 'packages/app/tsconfig.json'), {
        compilerOptions: {
          composite: true,
          paths: { '@app/*': ['./src/*'] },
        },
        include: ['src'],
      })
      writeText(path.join(root, 'packages/app/src/foo.ts'), 'export const foo = 1;\n')
      writeText(path.join(root, 'packages/app/src/index.ts'), 'export const app = 1;\n')

      const rootTsconfig = path.join(root, 'tsconfig.json')
      const appFile = path.join(root, 'packages/app/src/index.ts')
      const appFoo = path.join(root, 'packages/app/src/foo.ts')
      const libFile = path.join(root, 'packages/lib/src/index.ts')

      expect(resolve('@app/foo', appFile, { project: rootTsconfig })).toEqual({
        found: true,
        path: appFoo,
      })
      expect(resolve('@lib/index', appFile, { project: rootTsconfig })).toEqual({
        found: false,
      })
      expect(resolve('@lib/index', libFile, { project: rootTsconfig })).toEqual({
        found: true,
        path: libFile,
      })
      expect(resolve('@app/foo', libFile, { project: rootTsconfig })).toEqual({
        found: false,
      })
    })
  })
})
