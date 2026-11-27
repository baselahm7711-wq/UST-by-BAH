import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { PUBLIC_KEY, PERMISSIONS_KEY } from './decorators';
@Injectable()
export class JwtStrategy implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector) {}
  async canActivate(ctx: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (isPublic) return true;
    const req = ctx.switchToHttp().getRequest();
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) throw new UnauthorizedException();
    try { req.user = await this.jwt.verifyAsync(header.slice(7), { secret: process.env.JWT_ACCESS_SECRET }); }
    catch { throw new UnauthorizedException('Invalid or expired token'); }
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [ctx.getHandler(), ctx.getClass()]) || [];
    if (required.length && !required.every(p => req.user.permissions?.includes(p))) throw new ForbiddenException('Missing permission');
    return true;
  }
}
