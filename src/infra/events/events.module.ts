import { DomainEvents } from '@/core/events/domain-events';
import { EventDispatcherRepository } from '@/core/events/event-dispatcher-repository';
import * as Subscribers from '@/domain/application/subscribers';
import {
  MergeUsersUseCase,
  MergeCompanyUserMetricsUseCase,
} from '@/domain/application/use-cases';
import { Module, OnModuleInit } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { DeliveryModule } from '../delivery/delivery.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { DomainEventCleanupJob } from './prisma/domain-event-cleanup-job';
import { PrismaEventDispatcherRepository } from './prisma/prisma-event-dispatcher-repository';

@Module({
  imports: [DatabaseModule, NotificationsModule, DeliveryModule],
  providers: [
    ...Object.values(Subscribers),
    DomainEventCleanupJob,
    {
      provide: EventDispatcherRepository,
      useClass: PrismaEventDispatcherRepository,
    },
    MergeUsersUseCase,
    MergeCompanyUserMetricsUseCase,
  ],
})
export class EventsModule implements OnModuleInit {
  constructor(private readonly eventRepo: EventDispatcherRepository) {}

  onModuleInit() {
    DomainEvents.configureRepository(this.eventRepo);
  }
}
