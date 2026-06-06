import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Patch,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { existsSync, mkdirSync } from "fs";
import { extname } from "path";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UsersService } from "./users.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RoleGuard } from "../common/guards/role.guard";
import { Roles } from "../common/decorators/roles.decorator";

const uploadFolder = "uploads";
const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/bmp",
];

function ensureUploadFolder() {
  if (!existsSync(uploadFolder)) {
    mkdirSync(uploadFolder, { recursive: true });
  }
}

function imageFileFilter(
  _req: unknown,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
) {
  if (!allowedImageTypes.includes(file.mimetype)) {
    callback(new BadRequestException("Only image files are allowed"), false);
    return;
  }

  callback(null, true);
}

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@Query("email") email?: string) {
    return this.usersService.findAll(email);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(":id")
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  @Get("me")
  @UseGuards(AuthGuard)
  getMyProfile(@Req() request: any) {
    return {
      message: "Authenticated user",
      role: request.userRole,
    };
  }

  @Get("admin-dashboard")
  @UseGuards(AuthGuard, RoleGuard)
  @Roles("admin")
  getAdminDashboard(@Req() request: any) {
    return {
      message: "Admin access granted",
      role: request.userRole,
    };
  }

  @Post("upload-image/:id")
  @UseInterceptors(
    FileInterceptor("image", {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          ensureUploadFolder();
          callback(null, uploadFolder);
        },
        filename: (req, file, callback) => {
          const userId = req.params.id;
          callback(
            null,
            `user-${userId}${extname(file.originalname).toLowerCase()}`,
          );
        },
      }),
      fileFilter: imageFileFilter,
    }),
  )
  uploadImage(
    @Param("id", ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException("Image file is required");
    }

    const imagePath = `${uploadFolder}/${file.filename}`;
    return this.usersService.updateImage(id, imagePath);
  }
}
