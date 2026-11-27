import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}
  async login(email: string, password: string, ip?: string) {
    const user = await this.prisma.user.findUnique({ where: { email }, include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } });
    if (!user || user.status !== 'ACTIVE' || !(await bcrypt.compare(password, user.passwordHash))) throw new UnauthorizedException('Invalid credentials');
    const permissions = [...new Set(user.roles.flatMap(r => r.role.permissions.map(p => p.permission.key)))];
    const roles = user.roles.map(r => r.role.name);
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, roles, permissions }, {
      secret: process.env.JWT_ACCESS_SECRET, expiresIn: process.env.JWT_ACCESS_TTL || '15m',
    });
    await this.prisma.auditLog.create({ data: { actorId: user.id, action: 'AUTH_LOGIN', entity: 'User', entityId: user.id, ipAddress: ip } });
    return { accessToken, tokenType: 'Bearer', expiresIn: process.env.JWT_ACCESS_TTL || '15m', user: { id: user.id, email: user.email, fullName: user.fullName, roles, permissions } };
  }
}
