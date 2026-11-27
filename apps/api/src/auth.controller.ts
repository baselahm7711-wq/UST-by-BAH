import { Body, Controller, Post, Req } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { Public } from './decorators';
class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(10) password!: string;
}
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}
  @Public()
  @Post('login')
  login(@Body() body: LoginDto, @Req() req: any) { return this.auth.login(body.email, body.password, req.ip); }
}
