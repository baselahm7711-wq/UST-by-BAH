import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import * as nodemailer from 'nodemailer';
import { PrismaService } from './prisma.service';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(identifier: string, password: string, ip?: string) {
    const clean = (identifier || '').trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: clean.toLowerCase() },
          { universityId: clean },
        ],
      },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    });

    if (
      !user ||
      user.status !== 'ACTIVE' ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const permissions = [
      ...new Set(
        user.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.key)),
      ),
    ];
    const roles = user.roles.map((r) => r.role.name);

    const accessToken = await this.jwt.signAsync(
      {
        sub: user.id,
        email: user.email,
        universityId: user.universityId,
        roles,
        permissions,
      },
      {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: process.env.JWT_ACCESS_TTL || '15m',
      },
    );

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: 'AUTH_LOGIN',
        entity: 'User',
        entityId: user.id,
        ipAddress: ip,
      },
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: process.env.JWT_ACCESS_TTL || '15m',
      user: {
        id: user.id,
        email: user.email,
        universityId: user.universityId,
        fullName: user.fullName,
        roles,
        permissions,
      },
    };
  }

  async updateCredentials(
    userId: string,
    dto: {
      currentPassword: string;
      newUniversityId?: string;
      newEmail?: string;
      newPassword?: string;
    },
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('المستخدم غير موجود');
    }

    const validCurrent = await bcrypt.compare(
      dto.currentPassword || '',
      user.passwordHash,
    );
    if (!validCurrent) {
      throw new UnauthorizedException('كلمة المرور الحالية غير صحيحة');
    }

    const data: {
      universityId?: string;
      email?: string;
      passwordHash?: string;
    } = {};

    if (dto.newUniversityId && dto.newUniversityId.trim() !== '') {
      const cleanId = dto.newUniversityId.trim();
      const conflict = await this.prisma.user.findFirst({
        where: { universityId: cleanId, NOT: { id: userId } },
      });
      if (conflict) {
        throw new BadRequestException('المعرف الجامعي مستخدم بالفعل');
      }
      data.universityId = cleanId;
    }

    if (dto.newEmail && dto.newEmail.trim() !== '') {
      const cleanEmail = dto.newEmail.trim().toLowerCase();
      const conflict = await this.prisma.user.findFirst({
        where: { email: cleanEmail, NOT: { id: userId } },
      });
      if (conflict) {
        throw new BadRequestException('البريد الإلكتروني مستخدم بالفعل');
      }
      data.email = cleanEmail;
    }

    if (dto.newPassword && dto.newPassword.trim() !== '') {
      if (dto.newPassword.trim().length < 6) {
        throw new BadRequestException('يجب أن تكون كلمة المرور الجديدة 6 أحرف على الأقل');
      }
      data.passwordHash = await bcrypt.hash(dto.newPassword.trim(), 12);
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('لم يتم إدخال أي بيانات جديدة للتحديث');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        universityId: true,
        fullName: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'AUTH_UPDATE_CREDENTIALS',
        entity: 'User',
        entityId: userId,
        metadata: { updatedFields: Object.keys(data) },
      },
    });

    return {
      message: 'تم تحديث بيانات الحساب بنجاح',
      user: updated,
    };
  }

  async forgotPassword(email: string) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email: cleanEmail } });

    if (!user) {
      return {
        message: 'إذا كان البريد مسجلاً لدينا، فقد تم إرسال رمز الاستعادة إليه.',
      };
    }

    const rawCode = crypto.randomInt(100000, 999999).toString();
    const hashedToken = crypto.createHash('sha256').update(rawCode).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: hashedToken,
        resetTokenExpiresAt: expiresAt,
      },
    });

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"UST by BAH" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: 'رمز استعادة كلمة المرور - UST by BAH',
        text: `رمز استعادة كلمة المرور الخاص بك هو: ${rawCode}\nصالح لمدة 15 دقيقة فقط.`,
      });
    } else {
      console.log(`[DEV PASSWORD RESET] Email: ${user.email} | Code: ${rawCode}`);
    }

    return {
      message: 'تم إرسال رمز استعادة كلمة المرور إلى بريدك الإلكتروني.',
    };
  }

  async resetPassword(dto: { email: string; code: string; newPassword: string }) {
    if (!dto.newPassword || dto.newPassword.trim().length < 6) {
      throw new BadRequestException('يجب أن تكون كلمة المرور الجديدة 6 أحرف على الأقل');
    }

    const cleanEmail = (dto.email || '').trim().toLowerCase();
    const hashedToken = crypto
      .createHash('sha256')
      .update((dto.code || '').trim())
      .digest('hex');

    const user = await this.prisma.user.findFirst({
      where: {
        email: cleanEmail,
        resetToken: hashedToken,
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('رمز الاستعادة غير صحيح أو منتهي الصلاحية');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword.trim(), 12);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    });

    return {
      message: 'تمت إعادة تعيين كلمة المرور بنجاح، يمكنك تسجيل الدخول الآن.',
    };
  }
}
