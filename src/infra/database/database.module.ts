import { Module } from "@nestjs/common";
import { PrismaService } from "./prisma/prisma.service";
import { CustomersRepository } from "@/domain/ecommerce/application/repositories/customers-repository";
import { PrismaCustomersRepository } from "./prisma/repositories/prisma-customers-repository";
import { PrismaNotificationsRepository } from "./prisma/repositories/prisma-notifications-repository";
import { NotificationsRepository } from "@/domain/notification/application/repositories/notifications-repository";
import { CacheModule } from "../cache/cache.module";

@Module({
  imports: [CacheModule],
  providers: [
    PrismaService,
    {
      provide: CustomersRepository,
      useClass: PrismaCustomersRepository,
    },

    {
      provide: NotificationsRepository,
      useClass: PrismaNotificationsRepository,
    },
  ],
  exports: [PrismaService, CustomersRepository, NotificationsRepository],
})
export class DatabaseModule {}
