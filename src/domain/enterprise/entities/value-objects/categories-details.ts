import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

import { Attachment } from '../attachment';
import { ModelName } from './model-name';

export interface CategoryDetailsProps {
  categoryId: UniqueEntityID;
  parentId: UniqueEntityID;
  name: string;
  sequence: number;
  attachment?: Attachment;
  subCategories: ModelName[];
  subCategoryIds?: UniqueEntityID[];
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class CategoryDetails extends ValueObject<CategoryDetailsProps> {
  get categoryId() {
    return this.props.categoryId;
  }

  get parentId() {
    return this.props.parentId;
  }

  get name() {
    return this.props.name;
  }

  get sequence() {
    return this.props.sequence;
  }

  get attachment() {
    return this.props.attachment;
  }

  get subCategoryIds() {
    return this.props.subCategoryIds;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get deletedAt() {
    return this.props.deletedAt;
  }

  static create(props: CategoryDetailsProps) {
    return new CategoryDetails(props);
  }
}
