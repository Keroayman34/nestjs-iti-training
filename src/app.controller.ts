import { Controller, Get, Inject } from "@nestjs/common";
import { GreetingService } from "./shared/greeting.service";
import { APP_NAME, GREETING_MESSAGE, GREETING_SERVICE } from "./shared/tokens";

@Controller()
export class AppController {
  constructor(
    @Inject(APP_NAME) private readonly appName: string,
    @Inject(GREETING_MESSAGE) private readonly greetingMessage: string,
    @Inject(GREETING_SERVICE) private readonly greetingService: GreetingService,
  ) {}

  @Get()
  getHome() {
    return {
      message: "NestJS Day 1 lab is running.",
    };
  }

  @Get("providers")
  getProviderExamples() {
    return {
      appName: this.appName,
      useValue: "This value was injected with useValue",
      useFactory: this.greetingMessage,
      useClass: this.greetingService.getGreeting(),
    };
  }
}
