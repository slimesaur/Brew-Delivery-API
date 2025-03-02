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
    data: {
      filterKeys: Record<string, T>;
      sortKeys: Record<string, Y>;
    },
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
        Object.entries(data.filterKeys).forEach(([key, keyParsed]) => {
          if (request.query.filter[key] !== undefined) {
            filter[keyParsed] = request.query.filter[key];
          }
        });
      }

      if (data.sortKeys && request.query.sort) {
        Object.entries(data.sortKeys).forEach(([key, keyParsed]) => {
          if (request.query.sort[key] !== undefined) {
            sort[keyParsed] = request.query.sort[key];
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
