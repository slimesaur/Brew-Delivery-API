import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { User, UserProps } from "./user";
import { Optional } from "@/core/types/optional";

export interface CustomerProps extends UserProps {}

export class Customer extends User<CustomerProps> {
  static create(
    props: Optional<CustomerProps, "createdAt">,
    id?: UniqueEntityID
  ) {
    const customer = new Customer(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id
    );

    return customer;
  }
}
