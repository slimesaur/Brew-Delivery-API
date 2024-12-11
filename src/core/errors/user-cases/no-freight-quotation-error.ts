import { AppError } from '@/core/errors/app-error';

export class NoFreightQuotationError extends AppError {
  constructor(companyId: string) {
    super({
      message: 'No freight quotation is defined for this company',
      details: { companyId },
    });
  }
}
