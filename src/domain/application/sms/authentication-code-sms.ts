export interface AuthenticationCodeSmsProps {
  to: string;
  code: string;
  name: string;
}

export abstract class AuthenticationCodeSms {
  abstract send(payload: AuthenticationCodeSmsProps): Promise<boolean>;
}
