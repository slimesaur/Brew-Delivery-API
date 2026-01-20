import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface AddressProps {
  name: string;
  address: string;
  addressNumber: string;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  complement?: string | null;
  instructions?: string | null;
  latitude: number;
  longitude: number;
  userId: UniqueEntityID;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class Address extends Entity<AddressProps> {
  static create(
    props: Optional<AddressProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const address = new Address(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return address;
  }
}
