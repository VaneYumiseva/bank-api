import { Controller, Post, Body, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dtos';
import { LoginUserDto } from './dto/login-user.dto';
import { Auth } from './decorators/auth.decorator';
import { GetUser } from './decorators/get-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post('register') register(@Body() dto: CreateUserDto) {
    return this.users.register(dto);
  }
  @Post('login') login(@Body() dto: LoginUserDto) {
    return this.users.login(dto);
  }

  @Get('me')
  @Auth()
  me(@GetUser('id') id: string) {
    return this.users.me(id);
  }
}
