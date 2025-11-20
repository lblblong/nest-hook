# nest-hook

🚀 **NestJS 的 React-like Hooks。** 在任何地方访问请求范围的上下文（Request、User、Services），无需注入地狱。

[![npm version](https://img.shields.io/npm/v/nest-hook.svg)](https://www.npmjs.com/package/nest-hook)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

停止在应用的每一层传递 `req`、`user` 或 `transaction`。**nest-hook** 使用 Node.js 原生的 `AsyncLocalStorage` 来提供一种干净、类型安全且高性能的方式来管理请求上下文。

## ✨ 特性

- 🎣 **React 风格的 Hooks**：`useRequest()`、`useUser()`、`useService()`。
- 🛡 **类型安全**：使用 `createHook<T>()` 完全类型化的自定义 hooks。
- 🦄 **框架无关**：开箱即用支持 **Express** 和 **Fastify**（无硬依赖）。
- 💉 **零注入**：在服务中不再需要 `@Inject(REQUEST)`。
- 🌐 **跨模块访问**：使用 `useService` 轻松动态解析任何提供者。
- 🚀 **高性能**：基于原生的 `AsyncLocalStorage`，比 `cls-hooked` 更快更安全。

## 📦 安装

```bash
npm install nest-hook
# or
yarn add nest-hook
# or
pnpm add nest-hook
```

> **要求**：Node.js >= 14.0.0。

## 🔨 设置

将 `NestHooksModule` 导入到您的根 `AppModule` 中。就是这样！无需中间件配置。

```typescript
// app.module.ts
import { Module } from '@nestjs/common';
import { NestHooksModule } from 'nest-hook';

@Module({
  imports: [NestHooksModule], // 👈 添加这个
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

## 📖 使用

### 1. 内置 Hooks

在任何 Service、Repository 或 Helper 函数中即时访问 Request/Response 对象。

```typescript
import { Injectable } from '@nestjs/common';
import { useRequest, useClientIP, useToken } from 'nest-hook';

@Injectable()
export class AppService {
  getHello(): string {
    // 无需在构造函数中注入 REQUEST！
    const req = useRequest(); // 返回一个通用的 BaseRequest
    
    // 直接工作（常见属性已类型化）
    const ip = req.ip;
    const body = req.body;
    
    // 或使用辅助 hooks
    const clientIp = useClientIP();
    const token = useToken(); 
    
    return `Hello! IP: ${clientIp}`;
  }
}
```

**可用的内置功能：**
- `useRequest<T>()`
- `useResponse<T>()`
- `useModuleRef()`
- `useToken()` （提取 Bearer token）
- `useHeader(key: string)` （不区分大小写查找）
- `useClientIP()` （智能 IP 检测，支持代理/Express/Fastify）

---

### 2. 类型安全（Express & Fastify）

`nest-hook` 被设计为与 Express 和 Fastify 兼容，默认不导入它们的类型。

**默认使用（懒模式）：**
`useRequest()` 返回一个 `BaseRequest` 接口（包含 `headers`、`body`、`query` 等）和一个索引签名。这意味着访问自定义属性不会抛出 TypeScript 错误。

```typescript
const req = useRequest();
console.log(req.query); // ✅ 已类型化
console.log(req.someCustomProp); // ✅ 允许（无错误）
```

**严格使用（Express）：**
传递泛型以获得 Express 方法的完整 IntelliSense。

```typescript
import { Request } from 'express';
import { useRequest } from 'nest-hook';

const req = useRequest<Request>();
req.get('User-Agent'); // ✅ 完整的 Express 类型化
```

**严格使用（Fastify）：**

```typescript
import { FastifyRequest } from 'fastify';
import { useRequest } from 'nest-hook';

const req = useRequest<FastifyRequest>();
req.raw.url; // ✅ 完整的 Fastify 类型化
```

---

### 3. 创建自定义 Hooks

定义您自己的 hooks 来安全地存储和检索数据（比如当前用户）在请求生命周期中。

**步骤 1：定义 Hook**

```typescript
// src/hooks/user.hook.ts
import { createHook } from 'nest-hook';
import { User } from './user.entity';

// 定义唯一键
const USER_KEY = Symbol('USER');

// 创建 hook 对
const userContext = createHook<User>(USER_KEY);

// 导出简化函数
export const useUser = userContext.use;           // 返回 User | undefined
export const useRequiredUser = userContext.useRequired; // 返回 User 或抛出错误
export const setUser = userContext.set;           // 设置值
```

**步骤 2：设置数据（例如，在 Guard 中）**

```typescript
// src/auth/auth.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { setUser } from '../hooks/user.hook';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    // ... 验证逻辑 ...
    const user = { id: 1, name: 'John' };

    // 👇 将用户保存到上下文
    setUser(user); 
    return true;
  }
}
```

**步骤 3：使用数据（任何地方）**

```typescript
// src/posts/posts.service.ts
import { Injectable } from '@nestjs/common';
import { useRequiredUser } from '../hooks/user.hook';

@Injectable()
export class PostsService {
  createPost() {
    // 👇 安全获取当前用户
    const user = useRequiredUser();
    console.log(`用户 ${user.id} 正在创建帖子。`);
  }
}
```

---

### 4. 动态服务解析

`useService` 自动处理 `{ strict: false }`，允许您从根容器解析任何提供者，即使它没有被模块导出。

```typescript
import { useService } from 'nest-hook';
import { UserService } from './user/user.service';

export function logUserActivity(action: string) {
  // 👇 在 DI 之外神奇地获取 UserService 实例
  const userService = useService(UserService);
  const user = userService.getCurrentUser();
}
```

## 💡 工作原理

此库使用 Node.js **`AsyncLocalStorage`**。
1. `NestHooksModule` 注册一个全局中间件。
2. 对于每个请求，初始化一个新的 `Map`（Store）。
3. 此 Store 对请求是唯一的，并在 async/await 调用中保留。
4. `createHook` 生成访问此请求特定 Store 的 getter/setter。

## ⚠️ 最佳实践

1. **仅请求范围**：这些 hooks 仅在请求生命周期内工作（Controllers、Services、Guards）。在启动期间调用它们（例如 `onModuleInit`、`constructor`）会抛出错误：`Hooks context is not initialized`。
2. **避免过度使用**：依赖注入仍是 NestJS 的核心模式。主要将 hooks 用于**上下文数据**（User、Tenant、Request Info）或严格用于辅助工具。

## License

MIT