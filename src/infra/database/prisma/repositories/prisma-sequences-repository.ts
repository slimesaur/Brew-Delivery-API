import { SequencesRepository } from '@/domain/application/repositories/sequences-repository';
import { Sequence } from '@/domain/enterprise/entities/sequence';
import { Injectable } from '@nestjs/common';

import { PrismaSequenceMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaSequencesRepository implements SequencesRepository {
  constructor(private prisma: PrismaService) {}

  async getSequence(key: string, company_id: string): Promise<Sequence> {
    return await this.prisma.$transaction(async (tx) => {
      let sequence = await tx.sequence.findUnique({
        where: { key_company_id: { key, company_id } },
      });

      if (!sequence) {
        sequence = await tx.sequence.create({
          data: {
            key,
            company_id,
            prefix: null,
            suffix: null,
            value: 1,
          },
        });
      } else {
        sequence = await tx.sequence.update({
          where: { key_company_id: { key, company_id } },
          data: { value: { increment: 1 } },
        });
      }

      return new PrismaSequenceMapper().toDomain(sequence);
    });
  }
}
