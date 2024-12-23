import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

export interface SequenceProps {
  key: string;
  value: number;
  name?: string;
  prefix?: string;
  suffix?: string;
  company_id: UniqueEntityID;
}

export class Sequence extends Entity<SequenceProps> {
  static create(props: SequenceProps, id?: UniqueEntityID): Sequence {
    const ban = new Sequence(
      {
        ...props,
      },
      id,
    );

    return ban;
  }

  toString(): string {
    const values = [
      this.props.prefix || '',
      this.props.value,
      this.props.suffix || '',
    ];

    return values.join('');
  }
}
