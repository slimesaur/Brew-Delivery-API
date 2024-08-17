import { Injectable } from '@nestjs/common';

import { Either, right } from '@/core/either';
import { Ban, BanProps } from '@/domain/enterprise/entities';

import { BansRepository } from '../../repositories';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

interface RegisterBanUseCaseRequest {
  type: BanProps['type'];
  value: string;
  createdBy: string;
}

type RegisterBanUseCaseResponse = Either<
  null,
  {
    ban: Ban;
  }
>;

@Injectable()
export class RegisterBanUseCase {
  constructor(private bansRepository: BansRepository) {}

  async execute({
    createdBy,
    type,
    value,
  }: RegisterBanUseCaseRequest): Promise<RegisterBanUseCaseResponse> {
    const ban = Ban.create({
      type,
      value,
      createdBy: new UniqueEntityID(createdBy),
    });

    await this.bansRepository.create(ban);

    return right({
      ban,
    });
  }
}
