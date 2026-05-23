import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common'
import * as bcrypt from 'bcrypt'
import { PrismaService } from '../prisma/prisma.service'
import { UpdateProfileDto } from './dto/update-profile.dto'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, createdAt: true },
    })
    return user
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new UnauthorizedException()

    const data: { name?: string; password?: string } = {}

    if (dto.name) data.name = dto.name

    if (dto.newPassword) {
      if (!dto.currentPassword)
        throw new BadRequestException('Informe a senha atual.')
      const match = await bcrypt.compare(dto.currentPassword, user.password)
      if (!match) throw new BadRequestException('Senha atual incorreta.')
      data.password = await bcrypt.hash(dto.newPassword, 10)
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, name: true, email: true, createdAt: true },
    })

    return updated
  }
}
