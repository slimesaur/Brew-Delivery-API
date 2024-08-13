import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

export interface ModelNameProps {
  id: UniqueEntityID;
  name: string;
}

export class ModelName extends ValueObject<ModelNameProps> {
  get id() {
    return this.props.id;
  }

  get name() {
    return this.props.name;
  }

  static create(props: ModelNameProps) {
    return new ModelName(props);
  }
}
