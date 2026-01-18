import * as R from '@/domain/application/repositories';
import { ClassProvider, Module } from '@nestjs/common';

import { CacheModule } from '../cache/cache.module';
import { PrismaService } from './prisma/prisma.service';
import * as P from './prisma/repositories';

const providers: ClassProvider[] = [
  { provide: R.AddressesRepository, useClass: P.PrismaAddressesRepository },
  { provide: R.UsersRepository, useClass: P.PrismaUsersRepository },
  {
    provide: R.NotificationsRepository,
    useClass: P.PrismaNotificationsRepository,
  },
  { provide: R.BannersRepository, useClass: P.PrismaBannersRepository },
  { provide: R.BansRepository, useClass: P.PrismaBansRepository },
  { provide: R.CategoriesRepository, useClass: P.PrismaCategoriesRepository },
  { provide: R.CompaniesRepository, useClass: P.PrismaCompaniesRepository },
  { provide: R.AttachmentsRepository, useClass: P.PrismaAttachmentsRepository },
  {
    provide: R.ProductTemplatesRepository,
    useClass: P.PrismaProductTemplatesRepository,
  },
  { provide: R.FreightsRepository, useClass: P.PrismaFreightsRepository },
  {
    provide: R.ProductProductsRepository,
    useClass: P.PrismaProductProductsRepository,
  },
  { provide: R.OrdersRepository, useClass: P.PrismaOrdersRepository },
  { provide: R.MetadataRepository, useClass: P.PrismaMetadataRepository },
  { provide: R.OrderEventsRepository, useClass: P.PrismaOrderEventsRepository },
  { provide: R.SequencesRepository, useClass: P.PrismaSequencesRepository },
  { provide: R.CouponsRepository, useClass: P.PrismaCouponsRepository },
  {
    provide: R.CompanyUserMetricsRepository,
    useClass: P.PrismaCompanyUserMetricsRepository,
  },
  {
    provide: R.EntityIdentifiersRepository,
    useClass: P.PrismaEntityIdentifiersRepository,
  },
  {
    provide: R.IntegrationRepository,
    useClass: P.PrismaIntegrationRepository,
  },
  { provide: R.StorefrontsRepository, useClass: P.PrismaStorefrontsRepository },
];

@Module({
  imports: [CacheModule],
  providers: [PrismaService, ...providers],
  exports: [PrismaService, ...providers.map((provider) => provider.provide)],
})
export class DatabaseModule {}
