import { Injectable, NestMiddleware } from '@nestjs/common'
import { ModuleRef } from '@nestjs/core'
import { hookStorage, HookStore } from './core'
import { MODULEREF_KEY, REQUEST_KEY, RESPONSE_KEY } from './keys'

@Injectable()
export class HooksMiddleware implements NestMiddleware {
  constructor(private readonly moduleRef: ModuleRef) {}

  use(req: any, res: any, next: () => void) {
    // 初始化一个新的 Map 给当前请求
    const store: HookStore = new Map()

    //  预置内置对象
    store.set(REQUEST_KEY, req)
    store.set(RESPONSE_KEY, res)
    store.set(MODULEREF_KEY, this.moduleRef)

    // 在 ALS 运行上下文中执行 next()
    hookStorage.run(store, () => {
      next()
    })
  }
}
