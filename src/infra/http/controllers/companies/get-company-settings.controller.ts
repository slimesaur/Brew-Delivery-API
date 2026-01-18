import { CompanyPresenter } from '@/domain/application/presenters/company.presenter';
import { GetCompanySettingsUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/companies/:id/settings')
@Roles(['admin'])
export class GetCompanySettingsController {
  constructor(private useCase: GetCompanySettingsUseCase) {}

  @Get()
  async handle(@Param('id') id: string) {
    const response = await this.useCase.execute({
      companyId: id,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    const { storefront, company } = response.value;

    return {
      company: CompanyPresenter.Presenter.serialize(company),
      storefront: storefront?.toResponse() ?? null,
    };
  }
}
