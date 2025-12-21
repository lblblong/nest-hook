import { AsyncLocalStorage } from 'async_hooks'
import { INestApplicationContext } from '@nestjs/common'

/**
 * 定义存储结构
 */
export type HookStore = Map<string | symbol, any>

/**
 * 使用 Node 原生 ALS
 */
export const hookStorage = new AsyncLocalStorage<HookStore>()

/**
 * 全局应用实例
 */
let globalApp: INestApplicationContext | null = null

/**
 * 注册全局应用实例
 */
export function setGlobalApp(app: INestApplicationContext) {
  globalApp = app
}

/**
 * 获取全局应用实例
 */
export function getGlobalApp() {
  return globalApp
}

/**
 * 内部 Helper：获取当前 Store
 * 不在请求上下文中时返回 undefined，而不是抛出错误
 */
export function getStore() {
  return hookStorage.getStore()
}
