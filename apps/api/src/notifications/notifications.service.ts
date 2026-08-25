import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, title: string, body: string, type: string) {
    return this.prisma.notification.create({ data: { userId, title, body, type } });
  }
}
