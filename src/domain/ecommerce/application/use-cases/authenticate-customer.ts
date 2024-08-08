import { Either, left, right } from "@/core/either";
import { Injectable } from "@nestjs/common";
import { CustomersRepository } from "../repositories/customers-repository";
import { HashComparer } from "../cryptography/hash-comparer";
import { Encrypter } from "../cryptography/encrypter";
import { WrongCredentialsError } from "./errors/wrong-credentials-error";

interface AuthenticateCustomerUseCaseRequest {
  email: string;
  password: string;
}

type AuthenticateCustomerUseCaseResponse = Either<
  WrongCredentialsError,
  {
    accessToken: string;
  }
>;

@Injectable()
export class AuthenticateCustomerUseCase {
  constructor(
    private customersRepository: CustomersRepository,
    private hashComparer: HashComparer,
    private encrypter: Encrypter
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateCustomerUseCaseRequest): Promise<AuthenticateCustomerUseCaseResponse> {
    const customer = await this.customersRepository.findByEmail(email);

    if (!customer) {
      return left(new WrongCredentialsError());
    }

    const isPasswordValid = await this.hashComparer.compare(
      password,
      customer.password
    );

    if (!isPasswordValid) {
      return left(new WrongCredentialsError());
    }

    const accessToken = await this.encrypter.encrypt({
      sub: customer.id.toString(),
    });

    return right({
      accessToken,
    });
  }
}
