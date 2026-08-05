import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, User } from '@/libs/prisma';
import { CreateUserDto } from '@/apps/api/src/users/dto/create-user.dto';
import { CreateGoogleUserDto } from '@/apps/api/src/users/dto/create-google-user.dto';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmailOrLogin(email: string, login: string) {
    return this.prisma.user.findFirst({
      where: { OR: [{ email }, { login }] }
    });
  }

  findConfirmationData(confirmationCode: string) {
    return this.prisma.confirmationData.findFirst({
      where: { confirmationCode }
    });
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async createUser(data: CreateUserDto): Promise<User> {
    return this.prisma.user.create({
      data: {
        email: data.email,
        login: data.login,
        passwordHash: data.passwordHash,
        confirmationData: {
          create: { confirmationCode: data.confirmationCode, expiredAt: data.expiredAt, isVerified: false }
        },
        profile: {
          create: {}
        }
      }
    });
  }

  async setToConfirmed(id: string) {
    return this.prisma.confirmationData.update({
      where: { userId: id },
      data: { isVerified: true }
    });
  }

  findConfirmationDataByRecoveryCode(recoveryCode: string) {
    return this.prisma.confirmationData.findFirst({
      where: { recoveryCode },
      select: { userId: true, recoveryExpiredAt: true }
    });
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        confirmationData: {
          update: {
            recoveryCode: null,
            recoveryExpiredAt: new Date(0)
          }
        }
      }
    });
  }

  async updateRecoveryCode(email: string, code: string, expiredData: Date) {
    await this.prisma.user.update({
      where: { email },
      data: {
        confirmationData: {
          update: {
            recoveryCode: code,
            recoveryExpiredAt: expiredData
          }
        }
      }
    });
  }

  createGoogleProvider(id: string | undefined, data: CreateGoogleUserDto) {
    return this.prisma.user.upsert({
      include: { googleAuthProvider: true },
      where: { id },
      update: { googleAuthProvider: { create: { sub: data.sub, email: data.email } } },
      create: {
        email: data.email,
        login: data.login,
        googleAuthProvider: {
          create: { sub: data.sub, email: data.email }
        },
        confirmationData: {
          create: { isVerified: true }
        },
        profile: {
          create: {}
        }
      }
    });
  }

  findByGoogleId(sub: string) {
    return this.prisma.user.findFirst({
      where: { googleAuthProvider: { sub } },
      include: { googleAuthProvider: true }
    });
  }

  updateGoggleEmail(sub: string, email: string) {
    return this.prisma.googleOAuth.update({
      where: { sub },
      data: { email }
    });
  }

  findByEmailWithGoogle(email: string) {
    return this.prisma.user.findFirst({
      include: { googleAuthProvider: true },
      where: { email } //TODO: only confirmed?
    });
  }

  // findAll() {
  //   return this.prisma.user.findMany();
  // }
  //
  // findOne(id: string) {
  //   return this.prisma.user.findFirst({
  //     where: { id },
  //   });
  // }
  // update(id: number, updateUserDto: UpdateUserDto) {
  //   let data = {
  //     ...updateUserDto,
  //   };
  //
  //
  //   return this.prisma.user.update({
  //     where: {
  //       id,
  //     },
  //     data,
  //   });
  // }
  // remove(id: string) {
  //   return this.prisma.user.delete({
  //     where: { id },
  //   });
  // }
}
