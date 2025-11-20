import { AsyncLocalStorage } from 'async_hooks'

/**
 * 定义存储结构
 */
export type HookStore = Map<string | symbol, any>

/**
 * 使用 Node 原生 ALS
 */
export const hookStorage = new AsyncLocalStorage<HookStore>()

/**
 * 内部 Helper：获取当前 Store
 */
export function getStore() {
  const store = hookStorage.getStore()
  if (!store) {
    throw new Error('Hooks context is not initialized. Ensure NestHooksModule is imported.')
  }
  return store
}
