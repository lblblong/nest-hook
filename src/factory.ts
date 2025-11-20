import { getStore } from './core'

/**
 * 创建一对 Getter/Setter Hook
 * @param key 存储的唯一键值
 */
export function createHook<T>(key: string | symbol) {
  return {
    use: (): T | undefined => {
      const store = getStore()
      return store.get(key)
    },
    useRequired: (): T => {
      const store = getStore()
      const val = store.get(key)
      if (val === undefined || val === null) {
        throw new Error(`Value for hook key "${String(key)}" is required but not found.`)
      }
      return val
    },
    set: (value: T): void => {
      const store = getStore()
      store.set(key, value)
    },
  }
}
