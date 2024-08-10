export interface ICheck {
  document: string;
  success: boolean;
  birth_date?: string;
  cpf_verified_at?: Date;
  age?: number;
  is_valid?: boolean;
  is_underage?: boolean;
}

export abstract class DocumentValidator {
  abstract check(document: string): Promise<ICheck>;
}
