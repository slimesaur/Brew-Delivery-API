import { Injectable } from '@nestjs/common';

import { DomainEvents } from '@/core/events/domain-events';
import { EventHandler } from '@/core/events/event-handler';

import { OrderCreatedEvent } from '@/domain/enterprise/events';
import { CompaniesRepository } from '../repositories';

@Injectable()
export class OnOrderCreated implements EventHandler {
  constructor(
    private companiesRepository: CompaniesRepository,
    // private sendNotification: SendNotificationUseCase,
  ) {
    this.setupSubscriptions();
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.sendNewOrderNotification.bind(this),
      OrderCreatedEvent.name,
    );
  }

  private async sendNewOrderNotification({ order }: OrderCreatedEvent) {
    const company = await this.companiesRepository.findById(
      order.get('companyId').toString(),
    );

    if (company) {
      // await this.sendNotification.execute({
      //   recipientId: question.authorId.toString(),
      //   title: `Nova resposta em "${question.title
      //     .substring(0, 40)
      //     .concat('...')}"`,
      //   content: order.excerpt,
      // });
    }
  }
}
