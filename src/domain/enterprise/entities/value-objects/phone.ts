import { Either, left, right } from '@/core/either';
import { PhoneBadFormattedError } from '@/core/errors';

export class Phone {
  constructor(private readonly phone: string) {}

  get value(): string {
    return this.phone.toLocaleLowerCase();
  }

  static validate(phone: string): boolean {
    const phoneRegex = /^\+\d{11,13}$/;

    return phoneRegex.test(phone);
  }

  static create(phone: string): Either<PhoneBadFormattedError, Phone> {
    const lowercasedEmail = phone.toLocaleLowerCase().trim();

    const isValidEmail = this.validate(lowercasedEmail);

    if (!isValidEmail) {
      return left(new PhoneBadFormattedError(lowercasedEmail));
    }

    return right(new Phone(lowercasedEmail));
  }
}
