
declare module '@php-wasm/web-8-4' {
  import type { loadPHPRuntime } from '@php-wasm/universal';
  export function getPHPLoaderModule(): Promise<Parameters<typeof loadPHPRuntime>[0]>;
}
