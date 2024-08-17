import { UniqueEntityID } from './unique-entity-id';

export abstract class Entity<
  Props extends {},
  ReadableProps extends keyof Props = keyof Props,
> {
  protected readonly _id: UniqueEntityID;
  public readonly props: Props;

  get id() {
    return this._id;
  }

  protected constructor(props: Props, id?: UniqueEntityID) {
    this.props = props;
    this._id = id ?? new UniqueEntityID();
  }

  public get<Key extends ReadableProps>(key: Key): Props[Key] {
    return this.props[key];
  }

  public update(props: Partial<Props>) {
    Object.keys(props).forEach((key) => {
      if (key in this) {
        this[key] = props[key];
      } else {
        this.props[key] = props[key];
      }

      this.touch();
    });
  }

  protected touch() {
    if ('updatedAt' in this.props) {
      this.props['updatedAt'] = new Date();
    }
  }

  public equals(entity: Entity<{}>) {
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
}
