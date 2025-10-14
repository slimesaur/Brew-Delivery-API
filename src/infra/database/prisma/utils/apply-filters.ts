export type IAvailableFiltersInput = {
  filter: unknown;
};

export type IAvailableFiltersOutput<T> = {
  where: T;
};

export type IAvailableFilters<T> = {
  [key in keyof T]: (
    params: IAvailableFiltersInput,
  ) => Promise<IAvailableFiltersOutput<T>['where'][keyof T]>;
};

export type IDefaultFilters<T> = {
  [key in keyof T]: () => Promise<IAvailableFiltersOutput<T>['where'][keyof T]>;
};

export type IApplyFiltersInput<T> = {
  defaultFilters?: IDefaultFilters<T>;
  availableFilters: IAvailableFilters<T>;
  appliedFiltersInput: Partial<Record<keyof T, any>>;
};

export type IApplyFiltersOutput<T> = {
  whereBuilder: T;
};

/**
 *
 * @param params IApplyFiltersInput
 * @returns Returns the where of the prism and the filters applied to return to the frontend
 */
export async function applyFilters<T extends {}>(
  params: IApplyFiltersInput<T>,
): Promise<T> {
  const { defaultFilters, availableFilters, appliedFiltersInput } = params;
  const whereBuilder: T = {} as T;

  function assign(where: Record<string, any>) {
    Object.entries(where).map(([key, value]) => {
      if (Array.isArray(value) && (key === 'OR' || key === 'AND')) {
        if (!whereBuilder[key]) whereBuilder[key] = [];

        if (!Array.isArray(whereBuilder[key]))
          whereBuilder[key] = [whereBuilder[key]];

        whereBuilder[key].push(...value);
      } else Object.assign(whereBuilder, where);
    });
  }

  if (defaultFilters) {
    for (const [key] of Object.entries(defaultFilters)) {
      const where = await defaultFilters[key]();
      assign(where);
    }
  }

  for (const [key, value] of Object.entries(appliedFiltersInput)) {
    if (
      availableFilters[key] &&
      typeof value !== 'undefined' &&
      (typeof value !== 'string' || value.trim())
    ) {
      const where = await availableFilters[key]({
        filter: value,
      });
      assign(where);
    }
  }

  return whereBuilder;
}
