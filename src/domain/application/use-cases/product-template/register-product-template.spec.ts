import { RegisterProductTemplateUseCase } from './register-product-template';
import { InMemoryProductTemplatesRepository } from 'test/repositories/in-memory-product-templates-repository';

import { makeProductTemplate } from 'test/factories/make-product-template';

let inMemoryProductTemplatesRepository: InMemoryProductTemplatesRepository;

let sut: RegisterProductTemplateUseCase;

describe('Register ProductTemplate', () => {
  beforeEach(() => {
    inMemoryProductTemplatesRepository =
      new InMemoryProductTemplatesRepository();

    sut = new RegisterProductTemplateUseCase(
      inMemoryProductTemplatesRepository,
    );
  });

  it('should be able to register a new productTemplate', async () => {
    const productTemplate = makeProductTemplate();

    const result = await sut.execute({
      name: productTemplate.props.name,
      description: productTemplate.props.description || undefined,
      sku: productTemplate.props.sku || undefined,
      standardPrice: productTemplate.props.standardPrice.amount,
      attachmentId: productTemplate.props.attachmentId?.toString(),
      categoryId: productTemplate.props.categoryId?.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      productTemplate: inMemoryProductTemplatesRepository.items[0],
    });
  });
});
