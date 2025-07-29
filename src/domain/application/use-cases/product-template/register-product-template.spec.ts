import { makeProductTemplate } from 'test/factories/make-product-template';
import { mockUploadAttachment } from 'test/mocks/mock-attachmentspec';
import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';
import { InMemoryProductTemplatesRepository } from 'test/repositories/in-memory-product-templates-repository';

import { RegisterProductTemplateUseCase } from './register-product-template';

let inMemoryProductTemplatesRepository: InMemoryProductTemplatesRepository;
let inMemoryCategoriesRepository: InMemoryCategoriesRepository;
let sut: RegisterProductTemplateUseCase;

describe('Register ProductTemplate', () => {
  beforeEach(() => {
    inMemoryProductTemplatesRepository =
      new InMemoryProductTemplatesRepository();
    inMemoryCategoriesRepository = new InMemoryCategoriesRepository();
    sut = new RegisterProductTemplateUseCase(
      inMemoryProductTemplatesRepository,
      inMemoryCategoriesRepository,
      mockUploadAttachment,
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
      categoryId: undefined, // Remove the categoryId that doesn't exist
    });

    if (result.isLeft()) {
      expect(result.isLeft()).toBe(false);
    }

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      productTemplate: inMemoryProductTemplatesRepository.items[0],
    });
  });
});
