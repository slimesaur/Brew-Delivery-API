export interface PaginationParamsOptions<T> {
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

  constructor({
    page,
    limit,
    search,
    filter,
  }: Partial<PaginationParamsOptions<T>> = {}) {
    this.page = page ?? 1;
    this.limit = limit ?? 40;
    this.search = search;
    this.filter = filter;
  }
}
