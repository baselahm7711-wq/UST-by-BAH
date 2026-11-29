import { Body, Controller, Patch, Post, Req } from '@nestjs/common';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { Public } from './decorators';

class LoginDto {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  identifier?: string;

  @IsOptional()
  @IsString()
  universityId?: string;

  @IsString()
  @MinLength(1)
  password!: string;
}

class UpdateCredentialsDto {
  @IsString()
  @MinLength(1)
  currentPassword!: string;

  @IsOptional()
  @IsString()
  newUniversityId?: string;

  @IsOptional()
  @IsEmail()
  newEmail?: string;

  @IsOptional()
  @IsString()
  newPassword?: string;
}

class ForgotPasswordDto {
  @IsEmail()
  email!: string;
}

class ResetPasswordDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(4)
  code!: string;

  @IsString()
  @MinLength(6)
  newPassword!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() body: LoginDto, @Req() req: any) {
    const id = body.identifier || body.email || body.universityId || '';
    return this.auth.login(id, body.password, req.ip);
  }

  @Patch('credentials')
  updateCredentials(@Body() body: UpdateCredentialsDto, @Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    return this.auth.updateCredentials(userId, body);
  }

  @Public()
  @Post('forgot-password')
  forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.auth.forgotPassword(body.email);
  }

  @Public()
  @Post('reset-password')
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.auth.resetPassword(body);
  }
}
