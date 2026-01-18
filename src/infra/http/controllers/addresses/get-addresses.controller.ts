import { AddressPresenter } from '@/domain/application/presenters';
import { GetUserAddressesUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';

const querySchema = z.object({
  name: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  neighborhood: z.string().optional(),
});

const queryValidationPipe = new ZodValidationPipe(querySchema);

type QuerySchema = z.infer<typeof querySchema>;

@Controller('/addresses')
export class GetAddressesController {
  constructor(private useCase: GetUserAddressesUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @Query(queryValidationPipe) query: QuerySchema,
  ) {
    const result = await this.useCase.execute({
      userId: user.sub,
      filters: {
        name: query.name,
        city: query.city,
        state: query.state,
        neighborhood: query.neighborhood,
      },
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.addresses.map(AddressPresenter.Presenter.serialize);
  }
}
