import { DocumentValidator, ICheck } from '@/domain/application/validator';
import { cpf, cnpj } from 'cpf-cnpj-validator';

export class ApiDocumentValidator extends DocumentValidator {
  async check(document: string): Promise<ICheck> {
    let result = await this.validateCpf(document);

    if (result.success) {
      return result;
    }

    result = await this.validateCnpj(document);

    return this.validateCnpj(document);
  }

  private isCpf(document: string): boolean {
    const numbers = document.replace(/[^\d]+/g, '');

    return numbers.length !== 11;
  }

  private async validateCnpj(document: string): Promise<ICheck> {
    if (!cnpj.isValid(document)) {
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

  private async validateCpf(document: string): Promise<ICheck> {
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
