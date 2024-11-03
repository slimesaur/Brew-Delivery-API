export interface PaginationParamsOptions<T> {
  company?: string;
  page: number;
  limit: number;
  search?: string;
  filter?: T;
}

export class PaginationParams<
  T extends Record<string, any> = Record<string, any>,
> {
  public page: number;
  public limit: number;
  public search?: string;
  public filter?: T;
  public company?: string;

  constructor({
    page,
    limit,
    search,
    filter,
    company,
  }: Partial<PaginationParamsOptions<T>> = {}) {
    this.page = Number(page ?? 1);
    this.limit = Number(limit ?? 40);
    this.search = search;
    this.filter = filter;
    this.company = company;
  }
}
