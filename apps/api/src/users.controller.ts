import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { UsersService } from './users.service';
import { JwtStrategy } from './jwt.strategy';
import { RequirePermissions } from './decorators';
class CreateUserDto {
  @IsEmail() email!:string;
  @IsString() @MinLength(2) fullName!:string;
  @IsString() @MinLength(12) password!:string;
}
@Controller('users')
@UseGuards(JwtStrategy)
export class UsersController {
  constructor(private users:UsersService) {}
  @Get() @RequirePermissions('users.read')
  list() { return this.users.list(); }
  @Post() @RequirePermissions('users.create')
  create(@Body() body:CreateUserDto, @Req() req:any) { return this.users.create(body, req.user.sub, req.ip); }
}
