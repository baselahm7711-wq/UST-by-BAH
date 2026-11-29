import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import * as bcrypt from 'bcryptjs';
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  async create(input: {email:string; password:string; fullName:string}, actorId:string, ip?:string) {
    if (await this.prisma.user.findUnique({where:{email:input.email}})) throw new ConflictException('Email already exists');
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.prisma.user.create({data:{email:input.email, fullName:input.fullName, passwordHash}});
    await this.prisma.auditLog.create({data:{actorId, action:'USER_CREATED', entity:'User', entityId:user.id, ipAddress:ip}});
    return {id:user.id,email:user.email,fullName:user.fullName,status:user.status};
  }
  async list() { return this.prisma.user.findMany({select:{id:true,email:true,fullName:true,status:true,createdAt:true,roles:{select:{role:{select:{name:true}}}}}, orderBy:{createdAt:'desc'}}); }
}
