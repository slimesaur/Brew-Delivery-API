import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export type IntegrationStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'ERROR';

export interface IntegrationProps {
  name: string;
  provider: string;
  status: IntegrationStatus;
  credentials: Record<string, any>;
  externalId?: string | null;
  companyId: UniqueEntityID;
  expiresAt?: Date | null;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class Integration extends Entity<IntegrationProps> {
  public credentials<T = Record<string, any>>(): T {
    return this.get('credentials') as T;
  }

  public isActive(): boolean {
    return this.get('status') === 'ACTIVE' && !this.get('deletedAt');
  }

  public isExpired(): boolean {
    const expiresAt = this.get('expiresAt');
    return expiresAt ? new Date() > expiresAt : false;
  }

  public activate(): void {
    this.update({ status: 'ACTIVE' });
  }

  public deactivate(): void {
    this.update({ status: 'INACTIVE' });
  }

  public markAsExpired(): void {
    this.update({ status: 'EXPIRED' });
  }

  public markAsError(): void {
    this.update({ status: 'ERROR' });
  }

  public updateCredentials(credentials: Partial<Record<string, any>>): void {
    this.update({
      credentials: { ...this.get('credentials'), ...credentials },
    });
  }

  public setCredentials(credentials: Record<string, any>): void {
    this.update({ credentials });
  }

  public softDelete(): void {
    this.props.deletedAt = new Date();
    this.props.status = 'INACTIVE';
  }

  public toggle(): void {
    if (this.props.deletedAt) {
      this.props.deletedAt = null;
      this.props.status = 'ACTIVE';
    } else {
      this.props.deletedAt = new Date();
      this.props.status = 'INACTIVE';
    }
  }

  get status(): IntegrationStatus {
    if (this.props.deletedAt) return 'INACTIVE';

    return this.props.status;
  }

  static create(
    props: Optional<IntegrationProps, 'createdAt' | 'status' | 'updatedAt'>,
    id?: UniqueEntityID,
  ): Integration {
    return new Integration(
      {
        ...props,
        status: props.status ?? 'ACTIVE',
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? new Date(),
      },
      id,
    );
  }
}
