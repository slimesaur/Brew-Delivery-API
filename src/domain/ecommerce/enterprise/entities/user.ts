import { Entity } from "@/core/entities/entity";

export interface UserProps {
  name: string;
  email: string;
  password: string;
  phone: string;
  createdAt: Date;
  updatedAt?: Date | null;
}

export abstract class User<Props extends UserProps> extends Entity<Props> {
  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  get password() {
    return this.props.password;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get phone() {
    return this.props.phone;
  }

  protected touch() {
    this.props.updatedAt = new Date();
  }
}
