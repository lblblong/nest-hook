import { getStore } from './core'

/**
 * 创建一对 Getter/Setter Hook
 * @param key 存储的唯一键值
 */
export function createHook<T>(key: string | symbol) {
  return {
    use: (): T | undefined => {
      const store = getStore()
      // 使用可选链安全访问，store 为空则返回 undefined
      return store?.get(key)
    },
    useRequired: (): T => {
      const store = getStore()

      // 如果不在请求上下文，getStore 返回了 undefined，这里抛出环境错误
      if (!store) {
        throw new Error(
          `Hook context (AsyncLocalStorage) is not initialized. Cannot access "${String(
            key
          )}" outside of a request.`
        )
      }

      const val = store.get(key)
      if (val === undefined || val === null) {
        throw new Error(
          `Value for hook key "${String(
            key
          )}" is required but not found in the current store.`
        )
      }
      return val
    },
    set: (value: T): void => {
      const store = getStore()
      if (!store) {
        throw new Error(
          `Cannot set value for "${String(
            key
          )}" because you are outside of a request context.`
        )
      }
      store.set(key, value)
    },
  }
}
