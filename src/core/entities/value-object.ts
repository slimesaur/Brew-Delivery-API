export abstract class ValueObject<
  Props extends {},
  ReadableProps extends keyof Props = keyof Props,
> {
  protected readonly READABLE_PROPS: ReadableProps[] | null = null;
  protected props: Props;

  protected constructor(props: Props) {
    this.props = props;
  }

  public get<Key extends ReadableProps>(key: Key): Props[Key] {
    if (this.READABLE_PROPS && !this.READABLE_PROPS.includes(key as any)) {
      throw new Error(`Property "${key.toString()}" is not readable.`);
    }

    return this.props[key];
  }

  public equals(vo: ValueObject<Props, ReadableProps>) {
    if (vo === null || vo === undefined) {
      return false;
    }

    if (vo.props === undefined) {
      return false;
    }

    return JSON.stringify(vo.props) === JSON.stringify(this.props);
  }

  public toJSON() {
    return this.props;
  }
}
