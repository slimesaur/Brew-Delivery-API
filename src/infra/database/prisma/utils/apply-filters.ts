export type IAvailableFiltersInput = {
  filter: unknown;
};

export type IAvailableFiltersOutput<T> = {
  where: T;
};

export type IAvailableFilters<T> = {
  [key: string]: (
    params: IAvailableFiltersInput,
  ) => Promise<IAvailableFiltersOutput<T>>;
};

export type IDefaultFilters<T> = {
  [key in keyof T]: () => Promise<IAvailableFiltersOutput<T>>;
};

export type IApplyFiltersInput<T> = {
  defaultFilters?: IDefaultFilters<T>;
  availableFilters: IAvailableFilters<T>;
  appliedFiltersInput: T;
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

  if (defaultFilters) {
    for (const [key] of Object.entries(defaultFilters)) {
      const { where } = await defaultFilters[key]();

      Object.assign(whereBuilder, where);
    }
  }

  for (const [key, value] of Object.entries(appliedFiltersInput)) {
    if (availableFilters[key] && value) {
      const { where } = await availableFilters[key]({
        filter: value,
      });
      Object.assign(whereBuilder, where);
    }
  }

  return whereBuilder;
}
