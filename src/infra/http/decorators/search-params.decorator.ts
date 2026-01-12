import { ExecutionContext, createParamDecorator } from '@nestjs/common';

export type SearchParamsType<T extends string, Y extends string> = {
  limit: number;
  page: number;
  search?: string;
  filter?: Record<
    T,
    string | number | boolean | null | (string | number | boolean | null)[]
  >;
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
    const { limit, page } = request.query;
    let search = request.search;

    if (!search && request?.query?.filter?.search)
      search = request?.query?.filter?.search;

    const defaultParams = {
      limit: Number(limit) || 40,
      page: Number(page) || 1,
      search: search,
    };

    const filter = {} as Record<
      T,
      string | number | boolean | null | (string | number | boolean | null)[]
    >;
    const sort = {} as Record<Y, string>;

    const parseValue = (value: string) => {
      if (value === 'true') return true;
      if (value === 'false') return false;
      if (value === 'null') return null;

      return value;
    };

    if (data) {
      if (data.filterKeys && request.query.filter) {
        Object.entries(data.filterKeys).forEach(([key, keyParsed]) => {
          if (request.query.filter[key] !== undefined) {
            const rawValue = request.query.filter[key];

            if (Array.isArray(rawValue)) {
              filter[keyParsed] = rawValue.map((val) => parseValue(val));
            } else if (typeof rawValue === 'string' && rawValue.includes(',')) {
              filter[keyParsed] = rawValue
                .split(',')
                .map((val) => parseValue(val.trim()));
            } else {
              filter[keyParsed] = parseValue(rawValue);
            }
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
