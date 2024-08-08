import { DomainEvents } from "@/core/events/domain-events";
import { CustomersRepository } from "@/domain/ecommerce/application/repositories/customers-repository";
import { Customer } from "@/domain/ecommerce/enterprise/entities/customer";

export class InMemoryCustomersRepository implements CustomersRepository {
  public items: Customer[] = [];

  async findByEmail(email: string) {
    const customer = this.items.find((item) => item.email === email);

    if (!customer) {
      return null;
    }

    return customer;
  }

  async create(customer: Customer) {
    this.items.push(customer);

    DomainEvents.dispatchEventsForAggregate(customer.id);
  }
}
