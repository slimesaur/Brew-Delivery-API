export interface PaginationParamsOptions<T extends string, Y extends string> {
  company?: string;
  page?: number;
  limit?: number;
  search?: string;
  filter?: Partial<
    Record<
      T,
      string | number | boolean | null | (string | number | boolean | null)[]
    >
  >;
  sort?: Partial<Record<Y, string>>;
}

type Sort = 'asc' | 'desc';

export class PaginationParams<T extends string, Y extends string> {
  public page: number;
  public limit: number;
  public search?: string;
  public filter?: Partial<
    Record<
      T,
      string | number | boolean | null | (string | number | boolean | null)[]
    >
  >;
  public sort?: Partial<Record<Y, Sort>>;
  public company?: string;

  constructor({
    page,
    limit,
    search,
    filter,
    company,
    sort,
  }: Partial<PaginationParamsOptions<T, Y>> = {}) {
    this.page = Number(page || 1);
    this.limit = Number(limit || 40);
    this.search = search;
    this.filter = filter;
    this.sort = PaginationParams.parseSort(sort || {});
    this.company = company;
  }

  static parseSort(
    values: Partial<Record<string, string>>,
  ): Partial<Record<string, Sort>> {
    const valuesParsed = Object.entries(values)
      .map(([key, value]) => {
        if (!value) return null;

        let parsed: Sort = 'asc';

        if (value === 'desc' || value === 'descending') parsed = 'desc';

        return [key, parsed];
      })
      .filter(Boolean);

    return Object.fromEntries(valuesParsed as string[][]);
  }
}
