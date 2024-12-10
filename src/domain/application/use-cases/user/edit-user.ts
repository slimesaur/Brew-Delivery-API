import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  AlreadyExistsError,
  EmailBadFormattedError,
  PhoneBadFormattedError,
  ResourceNotFoundError,
  UserWithDataBannedError,
  DocumentInvalid,
  UserWithoutPermissionError,
} from '@/core/errors';
import { User, Email, Phone } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { HashGenerator } from '../../cryptography/hash-generator';
import { UsersRepository, CompaniesRepository } from '../../repositories';
import { DocumentValidator } from '../../validator/document-validator';
import { DeleteBanUseCase, RegisterBanUseCase } from '../ban';

interface EditUserUseCaseRequest {
  userId: string;
  updatedBy: string;
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  document?: string;
  companyId?: string | null;
  isAdmin?: boolean;
  isBlocked?: boolean;
}

type EditUserUseCaseResponse = Either<
  | AlreadyExistsError
  | DocumentInvalid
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
export class EditUserUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository,
    private hashGenerator: HashGenerator,
    private documentValidator: DocumentValidator,
    private registerBan: RegisterBanUseCase,
    private deleteBan: DeleteBanUseCase,
  ) {}

  async execute({
    userId,
    updatedBy,
    companyId,
    document,
    email,
    isAdmin,
    name,
    password,
    phone,
    isBlocked,
  }: EditUserUseCaseRequest): Promise<EditUserUseCaseResponse> {
    const userUpdatedBy = await this.usersRepository.findById(updatedBy);

    if (!userUpdatedBy) {
      return left(new ResourceNotFoundError('id', updatedBy));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('id', userId));
    }

    if (!user.id.equals(userUpdatedBy.id)) {
      if (!userUpdatedBy.get('isAdmin')) {
        return left(new UserWithoutPermissionError());
      }
    }

    const emailParsed = Email.create(email || user.get('email'));

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    const userWithEmail = await this.usersRepository.findByEmail(
      emailParsed.value.value,
    );

    if (userWithEmail && !userWithEmail.id.equals(user.id)) {
      return left(new AlreadyExistsError('email', emailParsed.value.value));
    }

    const phoneParsed = Phone.create(phone || user.get('phone'));

    if (phoneParsed.isLeft()) {
      return left(phoneParsed.value);
    }

    if (document) {
      const documentValidation = await this.documentValidator.check(document);

      if (!documentValidation.success) {
        return left(new DocumentInvalid(document));
      }

      user.update({
        document,
      });
    }

    if (typeof isAdmin !== 'undefined') {
      if (!userUpdatedBy.get('isAdmin')) {
        return left(new UserWithoutPermissionError());
      }

      user.update({
        isAdmin,
      });
    }

    if (typeof companyId !== 'undefined') {
      if (!userUpdatedBy.get('isAdmin')) {
        return left(new UserWithoutPermissionError());
      }

      if (companyId) {
        const company = await this.companiesRepository.findById(companyId);

        if (!company) {
          return left(new ResourceNotFoundError('company_id', companyId));
        }
      }

      user.update({
        companyId: resolveValue(
          companyId,
          null,
          (value) => new UniqueEntityID(value),
        ),
      });
    }

    if (password) {
      const hashedPassword = await this.hashGenerator.hash(password);

      user.update({
        password: hashedPassword,
      });
    }

    if (typeof isBlocked !== 'undefined') {
      if (!userUpdatedBy.get('isAdmin')) {
        return left(new UserWithoutPermissionError());
      }

      if (isBlocked) {
        await this.registerBan.execute({
          createdBy: userUpdatedBy.id.toString(),
          type: 'DOCUMENT',
          value: user.get('document'),
        });

        await this.registerBan.execute({
          createdBy: userUpdatedBy.id.toString(),
          type: 'EMAIL',
          value: emailParsed.value.value,
        });

        await this.registerBan.execute({
          createdBy: userUpdatedBy.id.toString(),
          type: 'PHONE',
          value: phoneParsed.value.value,
        });
      } else {
        await this.deleteBan.execute({ banValue: user.get('document') });
        await this.deleteBan.execute({ banValue: emailParsed.value.value });
        await this.deleteBan.execute({ banValue: phoneParsed.value.value });
      }

      user.update({
        isBlocked,
      });
    }

    user.update({
      name,
      email: emailParsed.value.value,
      phone: phoneParsed.value.value,
    });

    await this.usersRepository.save(user);

    return right({
      user,
    });
  }
}
