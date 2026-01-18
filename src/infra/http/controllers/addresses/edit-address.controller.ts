import { AddressPresenter } from '@/domain/application/presenters';
import { EditAddressUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Param, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string().optional(),
  address: z.string().optional(),
  address_num: z.string().optional(),
  neighborhood: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postal_code: z.string().optional(),
  complement: z.string().optional().nullable(),
  instructions: z.string().optional().nullable(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/addresses/:id')
export class EditAddressController {
  constructor(private useCase: EditAddressUseCase) {}

  @Patch()
  @HttpCode(200)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    const result = await this.useCase.execute({
      addressId: id,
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
