import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

import { OperatingHours } from './value-objects/operating-hours';
import { PaymentSettings } from './value-objects/payment-settings';

export interface CompanyProps {
  name: string;
  shortName?: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  addressNumber: string;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  tax: Amount;
  isOpen?: boolean;
  operatingHours?: OperatingHours | null;
  paymentSettings?: PaymentSettings | null;
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class Company extends Entity<CompanyProps> {
  get isDeleted() {
    return !!this.props.deletedAt;
  }

  public toggle() {
    this.props.deletedAt = this.isDeleted ? null : new Date();

    this.touch();
  }

  public toggleStatus() {
    this.props.isOpen = !this.props.isOpen;

    this.touch();
  }

  public close() {
    this.props.isOpen = false;

    this.touch();
  }

  static create(
    props: Optional<CompanyProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const company = new Company(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return company;
  }
}
