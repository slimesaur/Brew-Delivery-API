import { UpdateCompanyOperatingHoursUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Param, Put } from '@nestjs/common';
import { z } from 'zod';

const timeSlotSchema = z.object({
  startHour: z.number().min(0).max(23),
  startMin: z.number().min(0).max(59),
  endHour: z.number().min(0).max(23),
  endMin: z.number().min(0).max(59),
});

const dayScheduleSchema = z.union([
  z.array(timeSlotSchema).min(1).max(10),
  z.null(),
]);

const operatingHoursSchema = z
  .object({
    daysOfWeek: z.object({
      sun: dayScheduleSchema.optional(),
      mon: dayScheduleSchema.optional(),
      tue: dayScheduleSchema.optional(),
      wed: dayScheduleSchema.optional(),
      thu: dayScheduleSchema.optional(),
      fri: dayScheduleSchema.optional(),
      sat: dayScheduleSchema.optional(),
    }),
    custom: z
      .record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), dayScheduleSchema)
      .optional(),
  })
  .nullable();

const bodyValidationPipe = new ZodValidationPipe(operatingHoursSchema);

type BodySchema = z.infer<typeof operatingHoursSchema>;

@Controller('/companies/:id/operating-hours')
@Roles(['admin'])
export class UpdateCompanyOperatingHoursController {
  constructor(private useCase: UpdateCompanyOperatingHoursUseCase) {}

  @Put()
  @HttpCode(200)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
  ) {
    const response = await this.useCase.execute({
      companyId: id,
      operatingHours: body,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.company;
  }
}
