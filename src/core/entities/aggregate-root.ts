import { Entity } from './entity';

export abstract class AggregateRoot<Props extends {}> extends Entity<Props> {}
