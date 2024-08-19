import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { User } from '@/domain/enterprise/entities/user';
import { Email } from '@/domain/enterprise/entities/value-objects/email';
import { Phone } from '@/domain/enterprise/entities/value-objects/phone';

import {
  UsersRepository,
  BansRepository,
  CompaniesRepository,
} from '../../repositories';
import { HashGenerator } from '../../cryptography/hash-generator';
import { DocumentValidator } from '../../validator/document-validator';

import {
  AlreadyExistsError,
  EmailBadFormattedError,
  PhoneBadFormattedError,
  ResourceNotFoundError,
  UserWithDataBannedError,
  UserWithDocumentInvalid,
  UserWithoutPermissionError,
} from '@/core/errors';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

interface RegisterUserUseCaseRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  document: string;
  createdBy?: string | null;
  companyId?: string | null;
  isAdmin?: boolean;
}

type RegisterUserUseCaseResponse = Either<
  | AlreadyExistsError
  | UserWithDocumentInvalid
  | UserWithoutPermissionError
  | UserWithDataBannedError
  | EmailBadFormattedError
  | ResourceNotFoundError
  | PhoneBadFormattedError,
  {
    user: User;
  }
>;

@Injectable()
export class RegisterUserUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private bansRepository: BansRepository,
    private companiesRepository: CompaniesRepository,
    private hashGenerator: HashGenerator,
    private documentValidator: DocumentValidator,
  ) {}

  async execute({
    name,
    email,
    password,
    phone,
    document,
    createdBy,
    companyId,
    isAdmin,
  }: RegisterUserUseCaseRequest): Promise<RegisterUserUseCaseResponse> {
    if (createdBy) {
      const user = await this.usersRepository.findById(createdBy);

      if (!user) {
        return left(new ResourceNotFoundError('created_by', createdBy));
      }

      if (!user.get('isAdmin')) {
        return left(new UserWithoutPermissionError());
      }
    } else if (isAdmin || companyId) {
      return left(new UserWithoutPermissionError());
    }

    if (companyId) {
      const company = await this.companiesRepository.findById(companyId);

      if (!company) {
        return left(new ResourceNotFoundError('company_id', companyId));
      }
    }

    const userWithSameEmail = await this.usersRepository.findByEmail(email);

    if (userWithSameEmail) {
      return left(new AlreadyExistsError('User', email));
    }

    const emailParsed = Email.create(email);

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    const phoneParsed = Phone.create(phone);

    if (phoneParsed.isLeft()) {
      return left(phoneParsed.value);
    }

    const documentValidation = await this.documentValidator.check(document);

    if (!documentValidation.success) {
      return left(new UserWithDocumentInvalid(document));
    }

    const isBanned = await this.bansRepository.isBanned(
      emailParsed.value.value,
      document,
      phoneParsed.value.value,
    );

    if (isBanned) {
      return left(new UserWithDataBannedError());
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    const user = User.create({
      name,
      email: emailParsed.value.value,
      phone: phoneParsed.value.value,
      password: hashedPassword,
      document,
      companyId: createdBy && companyId ? new UniqueEntityID(companyId) : null,
      isEmployee: createdBy && companyId ? true : false,
      isAdmin: createdBy && isAdmin ? isAdmin : false,
    });

    await this.usersRepository.create(user);

    return right({
      user,
    });
  }
}
