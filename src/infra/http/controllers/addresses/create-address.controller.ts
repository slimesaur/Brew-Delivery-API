import { AddressPresenter } from '@/domain/application/presenters';
import { CreateAddressUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  address: z.string(),
  address_num: z.string(),
  neighborhood: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postal_code: z.string(),
  complement: z.string().optional().nullable(),
  instructions: z.string().optional().nullable(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/addresses')
export class CreateAddressController {
  constructor(private useCase: CreateAddressUseCase) {}

  @Post()
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const result = await this.useCase.execute({
      userId: user.sub,
      name: body.name,
      address: body.address,
      addressNumber: body.address_num,
      neighborhood: body.neighborhood,
      city: body.city,
      state: body.state,
      country: body.country,
      postalCode: body.postal_code,
      complement: body.complement,
      instructions: body.instructions,
      latitude: body.latitude,
      longitude: body.longitude,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return AddressPresenter.Presenter.serialize(result.value.address);
  }
}
