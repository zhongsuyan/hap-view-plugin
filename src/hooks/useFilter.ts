/**
 * 数据筛选 Hook
 */

import { useState, useMemo } from 'react';
import { filterData } from '../services/dataTransform';
import type { FilterOptions, DormitoryData } from '../types';

export function useFilter<T extends DormitoryData>(data: T[]) {
  const [filters, setFilters] = useState<FilterOptions>({});

  const filteredData = useMemo(() => {
    return filterData(data, filters);
  }, [data, filters]);

  const updateFilter = (key: keyof FilterOptions, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== undefined && value !== null && value !== ''
  );

  return {
    filteredData,
    filters,
    updateFilter,
    clearFilters,
    hasActiveFilters,
  };
}
