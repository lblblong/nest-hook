// 使用 Symbol 避免与用户定义的 key 冲突
export const REQUEST_KEY = Symbol('HOOK_REQUEST');
export const RESPONSE_KEY = Symbol('HOOK_RESPONSE');
export const MODULEREF_KEY = Symbol('HOOK_MODULEREF');