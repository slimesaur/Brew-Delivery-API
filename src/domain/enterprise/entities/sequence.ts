import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

export interface SequenceProps {
  key: string;
  value: number;
  name?: string;
  prefix?: string;
  suffix?: string;
  padding?: number;
  company_id: UniqueEntityID;
}

export class Sequence extends Entity<SequenceProps> {
  static create(props: SequenceProps, id?: UniqueEntityID): Sequence {
    const sequence = new Sequence(
      {
        ...props,
        padding: props.padding ?? 4,
      },
      id,
    );

    return sequence;
  }

  toString(): string {
    const paddedValue = this.props.padding
      ? String(this.props.value).padStart(this.props.padding, '0')
      : String(this.props.value);

    const values = [
      this.props.prefix || '',
      paddedValue,
      this.props.suffix || '',
    ];

    return values.join('');
  }
}
