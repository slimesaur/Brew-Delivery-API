import { ClassProvider, Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { CacheModule } from '../cache/cache.module';

import {
  BannersRepository,
  UsersRepository,
  NotificationsRepository,
  BansRepository,
  CategoriesRepository,
  CompaniesRepository,
  AttachmentsRepository,
} from '@/domain/application/repositories';

import { PrismaNotificationsRepository } from './prisma/repositories/prisma-notifications-repository';
import { PrismaUsersRepository } from './prisma/repositories/prisma-users-repository';
import { PrismaBannersRepository } from './prisma/repositories/prisma-banners-repository';
import { PrismaCategoriesRepository } from './prisma/repositories/prisma-categories-repository';
import { PrismaCompaniesRepository } from './prisma/repositories/prisma-companies-repository';
import { PrismaBansRepository } from './prisma/repositories/prisma-bans-repository';
import { PrismaAttachmentsRepository } from './prisma/repositories/prisma-attachments-repository';

const providers: ClassProvider[] = [
  { provide: UsersRepository, useClass: PrismaUsersRepository },
  {
    provide: NotificationsRepository,
    useClass: PrismaNotificationsRepository,
  },
  { provide: BannersRepository, useClass: PrismaBannersRepository },
  { provide: BansRepository, useClass: PrismaBansRepository },
  { provide: CategoriesRepository, useClass: PrismaCategoriesRepository },
  { provide: CompaniesRepository, useClass: PrismaCompaniesRepository },
  { provide: AttachmentsRepository, useClass: PrismaAttachmentsRepository },
];

@Module({
  imports: [CacheModule],
  providers: [PrismaService, ...providers],
  exports: [PrismaService, ...providers.map((provider) => provider.provide)],
})
export class DatabaseModule {}
