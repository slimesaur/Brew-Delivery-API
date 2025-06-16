import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

export type FieldMapping = {
  domainKey: string;
  prismaKey: string;
  defaultDomain?: any;
  parserDomain?: (value: any) => any;
  defaultPrisma?: any;
  parserPrisma?: (value: any) => any;
};

export abstract class Mapper<TDomain, TPrisma, TPrismaUpdate> {
  protected abstract fieldMappings: FieldMapping[];

  abstract toDomain(raw: TPrisma): TDomain;

  toPrisma(domain: TDomain, isUpdate = false): TPrismaUpdate {
    const prismaData: Partial<TPrismaUpdate> = {};

    if (!(domain instanceof Entity) && !(domain instanceof ValueObject)) {
      throw new Error('Domain must be an instance of Entity or ValueObject');
    }

    const domainProps: string[] = [];

    if (isUpdate && domain instanceof Entity) {
      domainProps.push(...(domain.getChangedFields() as string[]));
    }

    for (const field of this.fieldMappings) {
      if (isUpdate && !domainProps.includes(field.domainKey)) continue;

      let value: any;

      if (typeof domain[field.domainKey] === 'function') {
        value = domain[field.domainKey]();
      } else if (domain[field.domainKey] !== undefined) {
        value = domain[field.domainKey];
      } else {
        value = domain.props[field.domainKey];
      }

      const valueIsMissing = value === undefined || value === null;

      if (valueIsMissing && 'defaultPrisma' in field) {
        value = field.defaultPrisma;
      }

      if (field.parserPrisma) {
        value = field.parserPrisma(value);
      }

      if (value instanceof UniqueEntityID) {
        value = value.toString();
      }

      if (value instanceof Amount) {
        value = value.integer;
      }

      prismaData[field.prismaKey as keyof TPrismaUpdate] = value;
    }

    if ('id' in domain) {
      (prismaData as any).id = (domain as any).id.toString();
    }

    return prismaData as TPrismaUpdate;
  }

  protected parseField(raw: TPrisma, field: FieldMapping): any {
    let rawValue = raw[field.prismaKey];

    const valueIsMissing = rawValue === undefined || rawValue === null;
    const hasDefault = 'defaultDomain' in field;

    if (valueIsMissing && hasDefault) {
      rawValue = field.defaultDomain;
    }

    return field.parserDomain ? field.parserDomain(rawValue) : rawValue;
  }
}
