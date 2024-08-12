import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface CompanyProps {
  name: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  isOpen?: boolean;
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class Company extends Entity<CompanyProps> {
  get name() {
    return this.props.name;
  }

  set name(value) {
    this.props.name = value;
    this.touch();
  }

  get cnpj() {
    return this.props.cnpj;
  }

  set cnpj(value) {
    this.props.cnpj = value;
    this.touch();
  }

  get phone() {
    return this.props.phone;
  }

  set phone(value) {
    this.props.phone = value;
    this.touch();
  }

  get email() {
    return this.props.email;
  }

  set email(value) {
    this.props.email = value;
    this.touch();
  }

  get address() {
    return this.props.address;
  }

  set address(value) {
    this.props.address = value;
    this.touch();
  }

  get city() {
    return this.props.city;
  }

  set city(value) {
    this.props.city = value;
    this.touch();
  }

  get state() {
    return this.props.state;
  }

  set state(value) {
    this.props.state = value;
    this.touch();
  }

  get country() {
    return this.props.country;
  }

  set country(value) {
    this.props.country = value;
    this.touch();
  }

  get postalCode() {
    return this.props.postalCode;
  }

  set postalCode(value) {
    this.props.postalCode = value;
    this.touch();
  }

  get latitude() {
    return this.props.latitude;
  }

  set latitude(value) {
    this.props.latitude = value;
    this.touch();
  }

  get longitude() {
    return this.props.longitude;
  }

  set longitude(value) {
    this.props.longitude = value;
    this.touch();
  }

  get createdAt() {
    return this.props.createdAt;
  }

  set createdAt(value) {
    this.props.createdAt = value;
    this.touch();
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  set updatedAt(value) {
    this.props.updatedAt = value;
    this.touch();
  }

  get isOpen() {
    return this.props.isOpen;
  }

  set isOpen(value) {
    this.props.isOpen = value;
    this.touch();
  }

  get deletedAt() {
    return this.props.deletedAt;
  }

  get isDeleted() {
    return !!this.props.deletedAt;
  }

  public toggle() {
    this.props.isOpen = false;
    this.props.deletedAt = this.isDeleted ? null : new Date();
  }

  private touch() {
    this.props.updatedAt = new Date();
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
