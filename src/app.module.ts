import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from "@nestjs/common";
import { AppController } from "./app.controller";
import { CoursesModule } from "./courses/courses.module";
import { AlternativeGreetingService } from "./shared/alternative-greeting.service";
import { GreetingService } from "./shared/greeting.service";
import { APP_NAME, GREETING_MESSAGE, GREETING_SERVICE } from "./shared/tokens";
import { UsersModule } from "./users/users.module";
import { LoggerMiddleware } from "./common/middleware/logger.middleware";

@Module({
  imports: [CoursesModule, UsersModule],
  controllers: [AppController],
  providers: [
    {
      provide: APP_NAME,
      useValue: "NestJS Day 1 Lab",
    },
    {
      provide: GREETING_MESSAGE,
      useFactory: () => "Hello from useFactory",
    },
    {
      provide: GREETING_SERVICE,
      useClass: AlternativeGreetingService,
    },
    GreetingService,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: "*", method: RequestMethod.ALL });
  }
}
