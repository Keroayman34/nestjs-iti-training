import { Module } from "@nestjs/common";
import { AuthGuard } from "../common/guards/auth.guard";
import { RoleGuard } from "../common/guards/role.guard";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";

@Module({
  controllers: [UsersController],
  providers: [UsersService, AuthGuard, RoleGuard],
  exports: [UsersService],
})
export class UsersModule {}
