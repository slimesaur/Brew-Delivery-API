import { Either, left, right } from "@/core/either";
import { Injectable } from "@nestjs/common";
import { Customer } from "../../enterprise/entities/customer";
import { CustomersRepository } from "../repositories/customers-repository";
import { HashGenerator } from "../cryptography/hash-generator";
import { CustomerAlreadyExistsError } from "./errors/customer-already-exists-error";
import { Email } from "../../enterprise/entities/value-objects/email";

interface RegisterCustomerUseCaseRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
}

type RegisterCustomerUseCaseResponse = Either<
  CustomerAlreadyExistsError,
  {
    customer: Customer;
  }
>;

@Injectable()
export class RegisterCustomerUseCase {
  constructor(
    private customersRepository: CustomersRepository,
    private hashGenerator: HashGenerator
  ) {}

  async execute({
    name,
    email,
    password,
    phone,
  }: RegisterCustomerUseCaseRequest): Promise<RegisterCustomerUseCaseResponse> {
    const customerWithSameEmail =
      await this.customersRepository.findByEmail(email);

    if (customerWithSameEmail) {
      return left(new CustomerAlreadyExistsError(email));
    }

    const emailParsed = Email.create(email);

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    const customer = Customer.create({
      name,
      email: emailParsed.value.value,
      phone,
      password: hashedPassword,
    });

    await this.customersRepository.create(customer);

    return right({
      customer,
    });
  }
}
