import {
  applyFilters,
  IApplyFiltersInput,
  IAvailableFiltersOutput,
} from './apply-filters';

describe('applyFilters', () => {
  type TestFilterType = {
    key1?: string;
    key2?: string;
  };

  const mockDefaultFilter = async (): Promise<
    IAvailableFiltersOutput<TestFilterType>
  > => ({
    where: { key1: 'defaultValue' },
  });

  const mockAvailableFilter = async (params: {
    filter: unknown;
  }): Promise<IAvailableFiltersOutput<TestFilterType>> => ({
    where: { key2: params.filter as string },
  });

  it('should apply default filters if provided', async () => {
    const params: IApplyFiltersInput<TestFilterType> = {
      defaultFilters: { key1: mockDefaultFilter },
      availableFilters: {},
      appliedFiltersInput: {},
    };

    const result = await applyFilters(params);

    expect(result).toEqual({ key1: 'defaultValue' });
  });

  it('should apply available filters based on appliedFiltersInput', async () => {
    const params: IApplyFiltersInput<TestFilterType> = {
      defaultFilters: {},
      availableFilters: { key2: mockAvailableFilter },
      appliedFiltersInput: { key2: 'appliedValue' },
    };

    const result = await applyFilters(params);

    expect(result).toEqual({ key2: 'appliedValue' });
  });

  it('should combine default and available filters', async () => {
    const params: IApplyFiltersInput<TestFilterType> = {
      defaultFilters: { key1: mockDefaultFilter },
      availableFilters: { key2: mockAvailableFilter },
      appliedFiltersInput: { key2: 'appliedValue' },
    };

    const result = await applyFilters(params);

    expect(result).toEqual({
      key1: 'defaultValue',
      key2: 'appliedValue',
    });
  });

  it('should ignore available filters if no corresponding value in appliedFiltersInput', async () => {
    const params: IApplyFiltersInput<TestFilterType> = {
      defaultFilters: { key1: mockDefaultFilter },
      availableFilters: { key2: mockAvailableFilter },
      appliedFiltersInput: {},
    };

    const result = await applyFilters(params);

    expect(result).toEqual({ key1: 'defaultValue' });
  });

  it('should return an empty whereBuilder if no filters are provided', async () => {
    const params: IApplyFiltersInput<TestFilterType> = {
      defaultFilters: {},
      availableFilters: {},
      appliedFiltersInput: {},
    };

    const result = await applyFilters(params);

    expect(result).toEqual({});
  });
});
