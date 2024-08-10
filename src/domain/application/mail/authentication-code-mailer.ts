export interface AuthenticationCodeMailerProps {
  to: string;
  code: string;
  name: string;
}

export abstract class AuthenticationCodeMailer {
  abstract send(payload: AuthenticationCodeMailerProps): Promise<boolean>;
}
