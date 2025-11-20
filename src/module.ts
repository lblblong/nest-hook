import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { HooksMiddleware } from './hooks.middleware';

@Global()
@Module({
  providers: [HooksMiddleware],
  exports: [HooksMiddleware], // 导出以便调试或手动引用
})
export class NestHooksModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(HooksMiddleware).forRoutes('*');
  }
}