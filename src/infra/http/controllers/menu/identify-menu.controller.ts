import { IdentifyMenuUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import {
  Controller,
  Get,
  Headers,
  NotFoundException,
  Query,
} from '@nestjs/common';

@Controller('/menu/identify')
@Public()
export class IdentifyMenuController {
  constructor(private identifyMenu: IdentifyMenuUseCase) {}

  @Get()
  async handle(
    @Headers('origin') origin?: string,
    @Query('slug') slug?: string,
    @Query('domain') domain?: string,
  ) {
    const result = await this.identifyMenu.execute({
      slug,
      domain,
      origin,
    });

    if (result.isLeft()) {
      throw new NotFoundException('Menu configuration not found');
    }

    return result.value.menu;
  }
}
