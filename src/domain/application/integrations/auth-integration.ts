import { Company } from '@/domain/enterprise/entities';

export abstract class AuthIntegration {
  abstract configureCredentials(
    company: Company,
    clientId: string,
    clientSecret: string,
  ): Promise<boolean>;
  abstract generateAuthorizationUrl(company: Company): Promise<string>;
  abstract isAuthenticated(company: Company): Promise<boolean>;
  abstract authenticate(company: Company): Promise<boolean>;
}
