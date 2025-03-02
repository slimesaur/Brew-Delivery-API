import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CompaniesRepository,
  FindManyNearbyParams,
  PaginationCompanyParams,
} from '@/domain/application/repositories/';
import { Company } from '@/domain/enterprise/entities';
import { getDistanceBetweenCoordinates } from '@/utils/get-distance-between-coordinates';

export class InMemoryCompaniesRepository implements CompaniesRepository {
  public items: Company[] = [];

  async findManyNearby(params: FindManyNearbyParams) {
    return this.items.filter((item) => {
      const distance = getDistanceBetweenCoordinates(
        { latitude: params.latitude, longitude: params.longitude },
        {
          latitude: item.props.latitude,
          longitude: item.props.longitude,
        },
      );

      return distance < 10;
    });
  }

  async findByFoodyToken(token: string): Promise<Company | null> {
    const company = this.items.find((item) => item.props.foodyToken === token);

    if (!company) {
      return null;
    }

    return company;
  }

  async findByIfoodId(id: string): Promise<Company | null> {
    const company = this.items.find((item) => item.props.ifoodId === id);

    if (!company) {
      return null;
    }

    return company;
  }

  async findMany(params: PaginationCompanyParams) {
    const { page, limit } = new PaginationParams(params);

    const start = (page - 1) * limit;
    const end = start + limit;
    const data = this.items.slice(start, end);

    return new PaginatedResult({
      data: data,
      total: this.items.length,
      limit: limit,
      page: page,
    });
  }

  async findByCnpj(cnpj: string) {
    const company = this.items.find((item) => item.props.cnpj === cnpj);

    if (!company) {
      return null;
    }

    return company;
  }

  async create(company: Company) {
    this.items.push(company);
  }

  async delete(company: Company): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(company.id));
  }

  async findById(id: string): Promise<Company | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async save(company: Company): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(company.id) ? company : item,
    );
  }
}
