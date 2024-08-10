import {
  DocumentValidator,
  ICheck,
} from '@/domain/application/validator/document-validator';

import { cpf } from 'cpf-cnpj-validator';

export class FakeDocumentValidator extends DocumentValidator {
  async check(document: string): Promise<ICheck> {
    if (!cpf.isValid(document)) {
      return {
        document,
        success: false,
        is_valid: false,
      };
    }

    return {
      document,
      age: 18,
      success: true,
      is_valid: true,
      is_underage: false,
      birth_date: new Date().toString(),
      cpf_verified_at: new Date(),
    };
  }
}
