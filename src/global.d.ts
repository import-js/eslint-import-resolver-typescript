// oxlint-disable-next-line import/no-unassigned-import -- side-effect type augmentation
import '@total-typescript/ts-reset'
import type * as pnpapi from 'pnpapi'

declare module 'module' {
  namespace Module {
    function findPnpApi(source: string): typeof pnpapi
  }
}
