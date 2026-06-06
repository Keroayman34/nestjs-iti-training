import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { User } from "./interfaces/user.interface";

@Injectable()
export class UsersService {
  private users: User[] = [];
  private nextId = 1;

  findAll(email?: string): User[] {
    if (email) {
      return this.users.filter((user) => user.email === email);
    }

    return this.users;
  }

  findOne(id: number): User {
    const user = this.users.find((item) => item.id === id);

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return user;
  }

  create(createUserDto: CreateUserDto): User {
    this.ensureUniqueEmail(createUserDto.email);

    const user: User = {
      id: this.nextId++,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      age: createUserDto.age,
      password: createUserDto.password,
      email: createUserDto.email,
      courses: createUserDto.courses ?? [],
    };

    this.users.push(user);
    return user;
  }

  update(id: number, updateUserDto: UpdateUserDto): User {
    const user = this.findOne(id);

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      this.ensureUniqueEmail(updateUserDto.email, id);
    }

    Object.assign(user, updateUserDto);
    return user;
  }

  remove(id: number): User {
    const userIndex = this.users.findIndex((item) => item.id === id);

    if (userIndex === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    const [removedUser] = this.users.splice(userIndex, 1);
    return removedUser;
  }

  updateImage(id: number, imagePath: string): User {
    const user = this.findOne(id);

    user.image = imagePath;
    return user;
  }

  private ensureUniqueEmail(email: string, currentUserId?: number): void {
    const emailExists = this.users.some(
      (user) => user.email === email && user.id !== currentUserId,
    );

    if (emailExists) {
      throw new BadRequestException("Email must be unique");
    }
  }
}
