import { makeCategory } from 'test/factories/make-category';
import { mockUploadAttachment } from 'test/mocks/mock-attachmentspec';
import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';

import { RegisterCategoryUseCase } from './register-category';

let inMemoryCategoriesRepository: InMemoryCategoriesRepository;

let sut: RegisterCategoryUseCase;

describe('Register Category', () => {
  beforeEach(() => {
    inMemoryCategoriesRepository = new InMemoryCategoriesRepository();

    sut = new RegisterCategoryUseCase(
      inMemoryCategoriesRepository,
      mockUploadAttachment,
    );
  });

  it('should be able to register a new category', async () => {
    const category = makeCategory({
      parentId: undefined, // Create a root category without parent
    });

    const result = await sut.execute({
      name: category.props.name,
      description: category.props.description ?? undefined,
      sequence: category.props.sequence ?? undefined,
      parentId: undefined,
      imageId: category.props.imageId?.toString(),
      image: {
        fileName: 'test.png',
        fileType: 'image/png',
        file: Buffer.from([]),
      },
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      category: inMemoryCategoriesRepository.items[0],
    });
  });
});
