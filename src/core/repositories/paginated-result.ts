export class PaginatedResult<T> {
  public data: T[];
  public page: number;
  public limit: number;
  public total: number;
  public totalPages: number;

  constructor({
    data,
    page,
    limit,
    total,
  }: Omit<PaginatedResult<T>, 'totalPages'>) {
    this.data = data;
    this.page = page;
    this.limit = limit;
    this.total = total;
    this.totalPages = Math.ceil(total / limit);
  }
}
