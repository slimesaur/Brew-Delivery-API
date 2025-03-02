import { ExecutionContext, createParamDecorator } from '@nestjs/common';

export type SearchParamsType<T extends string, Y extends string> = {
  limit: number;
  page: number;
  search?: string;
  filter?: Record<T, string | number>;
  sort?: Record<Y, string>;
};

export const SearchParams = createParamDecorator(
  <T extends string, Y extends string>(
    data: { filterKeys: T[]; sortKeys: Y[] },
    ctx: ExecutionContext,
  ): SearchParamsType<T, Y> => {
    const request = ctx.switchToHttp().getRequest();
    const { limit, page, search } = request.query;

    const defaultParams = {
      limit: Number(limit) || 40,
      page: Number(page) || 1,
      search: search || '',
    };

    const filter = {} as Record<T, string | number>;
    const sort = {} as Record<Y, string>;

    if (data) {
      if (data.filterKeys && request.query.filter) {
        data.filterKeys.forEach((key) => {
          if (request.query.filter[key as string] !== undefined) {
            filter[key] = request.query.filter[key as string];
          }
        });
      }

      if (data.sortKeys && request.query.sort) {
        data.sortKeys.forEach((key) => {
          if (request.query.sort[key as string] !== undefined) {
            sort[key] = request.query.sort[key as string];
          }
        });
      }
    }

    return {
      ...defaultParams,
      filter: filter,
      sort: sort,
    };
  },
);
