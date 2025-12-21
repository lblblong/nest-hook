import { Type } from '@nestjs/common'
import { ModuleRef } from '@nestjs/core'
import { createHook } from './factory'
import { MODULEREF_KEY, REQUEST_KEY, RESPONSE_KEY } from './keys'
import { getStore, getGlobalApp } from './core'

// “万能”Request 接口
// 包含了 Express 和 Fastify 共有的常用属性，以及一个开放的索引签名
export interface BaseRequest {
  headers: Record<string, any>
  query: any
  params: any
  body: any
  ip?: string
  [key: string]: any 
}

export interface BaseResponse {
  status?: (code: number) => any
  send?: (body: any) => any
  [key: string]: any
}

// 内部 Hook 定义
export const requestHook = createHook<BaseRequest>(REQUEST_KEY)
export const responseHook = createHook<BaseResponse>(RESPONSE_KEY)
export const moduleRefHook = createHook<ModuleRef>(MODULEREF_KEY)

export function useRequest<T = BaseRequest>(): T {
  return requestHook.useRequired() as unknown as T
}

export function useResponse<T = BaseResponse>(): T {
  return responseHook.useRequired() as unknown as T
}

export const useModuleRef = moduleRefHook.useRequired

export function useHeader(header: string): string | string[] | undefined {
  // 内部强制断言为 any 或 BaseRequest 都可以，因为我们知道 headers 一定存在
  const req = requestHook.useRequired()
  return req.headers[header.toLowerCase()]
}

export function useService<T>(service: Type<T> | string | symbol): T {
  const store = getStore()

  // 1. 尝试从请求上下文 (ALS) 获取 moduleRef
  if (store) {
    const moduleRef = store.get(MODULEREF_KEY)
    if (moduleRef) {
      return moduleRef.get(service, { strict: false })
    }
  }

  // 2. 如果不在请求上下文，尝试从全局 app 获取
  const app = getGlobalApp()
  if (app) {
    return app.get(service, { strict: false })
  }

  // 3. 两者都取不到则报错
  throw new Error(
    `Cannot get service "${String(service)}". ` +
    `Ensure you are either within a Request Context or have called setGlobalApp(app).`
  )
}

export function useClientIP() {
  const req = requestHook.useRequired() // 获取 BaseRequest
  return getClientIP(req)
}

export function getClientIP(req: BaseRequest): string {
  // 优先读取 x-forwarded-for
  const xForwardedFor = req.headers['x-forwarded-for']
  if (xForwardedFor) {
    const ips = typeof xForwardedFor === 'string' ? xForwardedFor.split(',') : xForwardedFor
    return ips[0].trim()
  }

  // 各种兼容写法
  return (
    (req.headers['x-real-ip'] as string | undefined) ||
    req.ip || 
    req.ips?.[0] ||
    req.socket?.remoteAddress || 
    req.connection?.remoteAddress || 
    '::1'
  )
}