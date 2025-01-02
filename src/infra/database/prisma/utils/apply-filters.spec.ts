import { applyFilters, IApplyFiltersInput } from './apply-filters';

describe('applyFilters', () => {
  it('should apply default filters correctly', async () => {
    const defaultFilters = {
      defaultKey: async () => ({
        OR: [
          {
            key: { contains: 'defaultValue' },
          },
        ],
      }),
    };

    const params: IApplyFiltersInput<any> = {
      defaultFilters,
      availableFilters: {},
      appliedFiltersInput: {},
    };

    const result = await applyFilters(params);

    expect(result).toEqual({
      OR: [
        {
          key: { contains: 'defaultValue' },
        },
      ],
    });
  });

  it('should apply available filters with user input correctly', async () => {
    const availableFilters = {
      name: async (params: any) => ({
        OR: [
          {
            name: { contains: params.filter },
          },
        ],
      }),
    };

    const appliedFiltersInput = {
      name: 'testName',
    };

    const params: IApplyFiltersInput<any> = {
      availableFilters,
      appliedFiltersInput,
    };

    const result = await applyFilters(params);

    expect(result).toEqual({
      OR: [
        {
          name: { contains: 'testName' },
        },
      ],
    });
  });

  it('should apply both default and available filters correctly', async () => {
    const defaultFilters = {
      defaultKey: async () => ({
        OR: [
          {
            key: { contains: 'defaultValue' },
          },
        ],
      }),
    };

    const availableFilters = {
      name: async (params: any) => ({
        OR: [
          {
            name: { contains: params.filter },
          },
        ],
      }),
    };

    const appliedFiltersInput = {
      name: 'testName',
    };

    const params: IApplyFiltersInput<any> = {
      defaultFilters,
      availableFilters,
      appliedFiltersInput,
    };

    const result = await applyFilters(params);

    expect(result).toEqual({
      OR: [
        {
          key: { contains: 'defaultValue' },
        },
        {
          name: { contains: 'testName' },
        },
      ],
    });
  });

  it('should handle empty input gracefully', async () => {
    const params: IApplyFiltersInput<any> = {
      availableFilters: {},
      appliedFiltersInput: {},
    };

    const result = await applyFilters(params);

    expect(result).toEqual({});
  });

  it('should throw an error if a filter function fails', async () => {
    const availableFilters = {
      name: async () => {
        throw new Error('Test Error');
      },
    };

    const appliedFiltersInput = {
      name: 'testName',
    };

    const params: IApplyFiltersInput<any> = {
      availableFilters,
      appliedFiltersInput,
    };

    await expect(applyFilters(params)).rejects.toThrow('Test Error');
  });
});
