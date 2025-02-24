import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface FreightProps {
  companyId?: UniqueEntityID | null;
  companyName?: string;
  baseValue: Amount;
  perKmValue: Amount;
  maxDistance: number;
  otherValues: Record<string, Amount>;
  createdAt: Date;
  updatedAt?: Date;
}

export class Freight extends Entity<FreightProps> {
  static create(
    props: Optional<FreightProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const line = new Freight(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return line;
  }
}
