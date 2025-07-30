import { isEqual } from '@/utils/is-equal';

import { DomainEvent } from '../events/domain-event';
import { DomainEvents } from '../events/domain-events';
import { UniqueEntityID } from './unique-entity-id';

export abstract class Entity<
  Props extends {},
  ReadableProps extends keyof Props = keyof Props,
  UpdateableProps extends keyof Props = keyof Props,
> {
  protected readonly READABLE_PROPS: ReadableProps[] | null = null;
  protected readonly UPDATEABLE_PROPS: UpdateableProps[] | null = null;
  protected readonly _id: UniqueEntityID;
  private _domainEvents: DomainEvent[] = [];
  public readonly props: Props;
  private readonly _originalProps: Partial<Props>;

  get id() {
    return this._id;
  }

  protected constructor(props: Props, id?: UniqueEntityID) {
    this.props = props;
    this._id = id ?? new UniqueEntityID();
    this._originalProps = { ...props };
  }

  public get<Key extends ReadableProps>(key: Key): Props[Key] {
    if (this.READABLE_PROPS && !this.READABLE_PROPS.includes(key as any)) {
      throw new Error(`Property "${key.toString()}" is not readable.`);
    }

    const property = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(this),
      key,
    );

    if (property && typeof property.get === 'function') {
      return this[key as string];
    } else {
      return this.props[key];
    }
  }

  /**
   * Updates the entity with the given properties.
   * Only the properties that are present in the entity will be updated.
   * The properties `createdAt`, `updatedAt` and `deletedAt` will be ignored.
   * `undefined` values properties will also be ignored.
   * @param props - The properties to update.
   */
  public update(props: Partial<Pick<Props, UpdateableProps>>) {
    let changed = false;
    Object.keys(props)
      .filter(
        (key) =>
          (!this.UPDATEABLE_PROPS ||
            this.UPDATEABLE_PROPS?.includes(key as any)) &&
          key !== 'updatedAt' &&
          key !== 'createdAt' &&
          key !== 'deletedAt',
      )
      .forEach((key) => {
        const property = Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(this),
          key,
        );

        if (property && typeof property.set === 'function') {
          this[key] = props[key];
        } else {
          this.props[key] = props[key];
        }

        changed = true;
      });

    if (changed) {
      this.touch();
    }
  }

  public getChangedFields(): Array<keyof Props> {
    const changedFields: Array<keyof Props> = [];

    for (const key in this.props) {
      if (!isEqual(this.props[key], this._originalProps[key])) {
        changedFields.push(key);
      }
    }

    return changedFields;
  }

  protected touch() {
    const updatedAt = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(this),
      'updatedAt',
    );

    if (updatedAt && typeof updatedAt.set === 'function') {
      this['updatedAt'] = new Date();
    } else {
      this.props['updatedAt'] = new Date();
    }
  }

  public equals(entity: Entity<Props, ReadableProps, UpdateableProps>) {
    if (entity === null || entity === undefined) {
      return false;
    }

    if (entity === this) {
      return true;
    }

    if (entity.id.equals(this._id)) {
      return true;
    }

    return false;
  }

  get domainEvents(): DomainEvent[] {
    return this._domainEvents;
  }

  public addDomainEvent(domainEvent: DomainEvent): void {
    const eventIsReplayed = this._domainEvents.some((event) =>
      event.isEqual(domainEvent),
    );

    if (!eventIsReplayed) {
      this._domainEvents.push(domainEvent);
    }

    DomainEvents.registerEvent(domainEvent);
  }

  public clearEvents() {
    this._domainEvents = [];
  }

  public toJSON() {
    const propsWithSerialization = Object.keys(this.props).reduce(
      (acc, key) => {
        const value = this.props[key];

        acc[key] = typeof value?.toJSON === 'function' ? value.toJSON() : value;
        return acc;
      },
      {} as Record<string, any>,
    );

    return {
      id: this.id.toString(),
      ...propsWithSerialization,
    };
  }
}
