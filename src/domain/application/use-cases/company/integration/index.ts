// CRUD use cases (using IntegrationRepository)
export { ListCompanyIntegrationsUseCase } from './list-company-integrations';
export { GetIntegrationByIdUseCase } from './get-integration-by-id';
export { CreateCompanyIntegrationUseCase } from './create-company-integration';
export { UpdateCompanyIntegrationUseCase } from './update-company-integration';
export { ToggleCompanyIntegrationUseCase } from './toggle-company-integration';

// AuthIntegration operation use cases
export { GenerateIntegrationAuthUrlUseCase } from './generate-integration-auth-url';
export { AuthenticateIntegrationUseCase } from './authenticate-integration';
export { ExecuteIntegrationRequestUseCase } from './execute-integration-request';
export { GetIntegrationStatusUseCase } from './get-integration-status';

// Legacy use cases (kept for backward compatibility with other parts of the system)
export { GetCompanyIntegrationsUseCase } from './get-company-integrations';
export { ConfigureCompanyIntegrationUseCase } from './configure-company-integration';
export { ProcessIntegrationRequestUseCase } from './process-integration-request';
export { GetIntegrationsByProviderUseCase } from './get-integrations-by-provider';
