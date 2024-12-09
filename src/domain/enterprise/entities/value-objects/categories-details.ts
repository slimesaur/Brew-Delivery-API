import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

export interface CategoryDetailsProps {
  categoryId: UniqueEntityID;
  parentId: UniqueEntityID | null;
  name: string;
  sequence: number | null;
  description: string | null;
  createdAt: Date;
  imageId?: UniqueEntityID | null;
  imageUrl?: string;
  selectedImageId?: UniqueEntityID | null;
  selectedImageUrl?: string;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class CategoryDetails extends ValueObject<CategoryDetailsProps> {
  static create(props: CategoryDetailsProps) {
    return new CategoryDetails(props);
  }
}
