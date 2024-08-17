import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { User } from '@/domain/enterprise/entities/user';
import { Email } from '@/domain/enterprise/entities/value-objects/email';

import { UsersRepository, BansRepository } from '../../repositories';
import { HashGenerator } from '../../cryptography/hash-generator';
import { DocumentValidator } from '../../validator/document-validator';

import {
  AlreadyExistsError,
  UserWithDataBannedError,
  UserWithDocumentInvalid,
} from '@/core/errors';

interface RegisterUserUseCaseRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  document: string;
}

type RegisterUserUseCaseResponse = Either<
  AlreadyExistsError | UserWithDocumentInvalid,
  {
    user: User;
  }
>;

@Injectable()
export class RegisterUserUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private bansRepository: BansRepository,
    private hashGenerator: HashGenerator,
    private documentValidator: DocumentValidator,
  ) {}

  async execute({
    name,
    email,
    password,
    phone,
    document,
  }: RegisterUserUseCaseRequest): Promise<RegisterUserUseCaseResponse> {
    const userWithSameEmail = await this.usersRepository.findByEmail(email);

    if (userWithSameEmail) {
      return left(new AlreadyExistsError('User', email));
    }

    const emailParsed = Email.create(email);

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    const documentValidation = await this.documentValidator.check(document);

    if (!documentValidation.success) {
      return left(new UserWithDocumentInvalid(document));
    }

    const isBanned = await this.bansRepository.isBanned(email, document, phone);

    if (isBanned) {
      return left(new UserWithDataBannedError());
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    const user = User.create({
      name,
      email: emailParsed.value.value,
      phone,
      password: hashedPassword,
      document,
    });

    await this.usersRepository.create(user);

    return right({
      user,
    });
  }
}
