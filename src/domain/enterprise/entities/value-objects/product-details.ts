import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

export interface ProductDetailsProps {
  id: UniqueEntityID;
  companyId: UniqueEntityID;
  productTemplateId: UniqueEntityID;
  price: Amount;
  active: boolean;
  name: string;
  sku?: string | null;
  description?: string | null;
  sequence?: number | null;
  attachmentId?: UniqueEntityID | null;
  attachmentUrl?: string;
  categoryId?: UniqueEntityID | null;
  standardPrice: Amount;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class ProductDetails extends ValueObject<ProductDetailsProps> {
  static create(props: ProductDetailsProps) {
    return new ProductDetails(props);
  }

  get currentPrice() {
    if (this.props.price) return this.props.price;

    return this.props.standardPrice;
  }
}
