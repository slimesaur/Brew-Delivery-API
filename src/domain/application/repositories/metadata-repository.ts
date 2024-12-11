import { Metadata } from '../../enterprise/entities/metadata';

export abstract class MetadataRepository {
  abstract create(metadata: Metadata): Promise<void>;
  abstract findById(id: string): Promise<Metadata | null>;
  abstract find(
    code: string,
    provider: string,
    companyId?: string,
  ): Promise<Metadata[]>;
  abstract delete(id: string | string[]): Promise<void>;
  abstract save(metadata: Metadata): Promise<void>;
}
