import { Either, left, right } from '@/core/either';
import { EmailBadFormattedError } from '@/core/errors';

export class Email {
  constructor(private readonly email: string) {}

  get value(): string {
    return this.email.toLocaleLowerCase();
  }

  static validate(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    return emailRegex.test(email);
  }

  static create(email: string): Either<EmailBadFormattedError, Email> {
    const lowercasedEmail = email.toLocaleLowerCase().trim();

    const isValidEmail = this.validate(lowercasedEmail);

    if (!isValidEmail) {
      return left(new EmailBadFormattedError(lowercasedEmail));
    }

    return right(new Email(lowercasedEmail));
  }
}
