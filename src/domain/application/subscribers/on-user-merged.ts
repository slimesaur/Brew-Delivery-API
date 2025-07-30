import { DomainEvents } from '@/core/events/domain-events';
import { EventHandler } from '@/core/events/event-handler';
import { UserMergedEvent } from '@/domain/enterprise/events';
import { Injectable, Logger } from '@nestjs/common';

import { MergeUsersUseCase } from '../use-cases/user';

@Injectable()
export class OnUserMerged implements EventHandler {
  private readonly logger = new Logger(OnUserMerged.name);

  constructor(private mergeUsersUseCase: MergeUsersUseCase) {
    this.setupSubscriptions();
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.handleUserMerge.bind(this),
      UserMergedEvent.name,
    );
  }

  private async handleUserMerge({ oldUser, newUser }: UserMergedEvent) {
    try {
      const mergeResult = await this.mergeUsersUseCase.execute({
        oldUserId: oldUser.id.toString(),
        newUserId: newUser.id.toString(),
      });

      if (mergeResult.isRight()) {
        this.logger.log(
          `Successfully merged user ${oldUser.id} into ${newUser.id}`,
        );
      } else {
        this.logger.error(
          `Failed to merge users: ${mergeResult.value.message}`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error handling user merge for users ${oldUser.id} -> ${newUser.id}:`,
        error,
      );
    }
  }
}
