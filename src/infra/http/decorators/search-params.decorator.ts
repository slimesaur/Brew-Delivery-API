import { ExecutionContext, createParamDecorator } from '@nestjs/common';

export type SearchParamsType<T extends Record<string, string | number>> = {
  limit: number;
  page: number;
  search?: string;
  filter?: T;
};

export const SearchParams = createParamDecorator(
  <T extends Record<string, string | number>>(
    data: { filterKeys: (keyof T)[] },
    ctx: ExecutionContext,
  ): SearchParamsType<T> => {
    const request = ctx.switchToHttp().getRequest();
    const { limit, page, search } = request.query;

    const defaultParams = {
      limit: Number(limit) || 40,
      page: Number(page) || 1,
      search: search || '',
    };

    const filter: Partial<T> = {};
    if (data && data.filterKeys && request.query.filter) {
      data.filterKeys.forEach((key) => {
        if (request.query.filter[key as string] !== undefined) {
          filter[key] = request.query.filter[key as string];
        }
      });
    }

    return {
      ...defaultParams,
      filter: filter as T,
    };
  },
);
