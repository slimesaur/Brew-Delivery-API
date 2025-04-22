import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class DomainEventCleanupJob {
  private readonly logger = new Logger(DomainEventCleanupJob.name);

  constructor(private prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async markExpiredEvents() {
    const result = await this.prisma.event.updateMany({
      where: {
        status: 'draft',
        expires_at: {
          lte: new Date(),
        },
      },
      data: {
        status: 'expired',
      },
    });

    if (result.count > 0) {
      this.logger.log(`⏳ ${result.count} evento(s) marcados como 'expired'.`);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async removeOldFinalizedEvents() {
    const thresholdDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

    const result = await this.prisma.event.deleteMany({
      where: {
        status: {
          in: ['published', 'failed', 'expired'],
        },
        ocurred_at: {
          lt: thresholdDate,
        },
      },
    });

    if (result.count > 0) {
      this.logger.log(
        `🧹 ${result.count} evento(s) finalizados removidos com mais de 3 dias.`,
      );
    }
  }
}
