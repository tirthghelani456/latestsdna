/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useMemo, useState } from 'react';
import type { Filter } from '../types/filter';

const blankFilter: Filter = {
  property: {
    label: '',
    name: '',
    type: ''
  },
  operator: {
    label: '',
    value: '',
    typesAccepted: []
  },
  value: ''
};

export const useFilters = (properties, operators, initialFilters = [], type = '', editMode = false): {
  addFilter: (index: number) => void;
  clearFilters: () => void;
  setFilters: (item: any) => void;
  filters: Filter[];
  handleOperatorChange: (filterIndex: number, selectedOperatorValue: string) => void;
  handlePropertyChange: (filterIndex: number, selectedPropertyName: string) => void;
  handleValueChange: (filterIndex: number, value: string) => void;
  removeFilter: (index: number) => void;
  shouldApplyFilters: boolean;
} => {
  // const [filters, setFilters] = useState(() => (
  //   initialFilters?.length
  //     ? initialFilters
  //     : [blankFilter]
  // ));
  // const [shouldApplyFilters, setShouldApplyFilters] = useState(true);

  const currFilters = JSON.parse(localStorage.getItem('filters'));

  const [filters, setFilters] = useState<any>(() => (
    initialFilters?.length
      ? initialFilters
      : [blankFilter]
  ));

  const shouldApplyFilters = useMemo(() => {
    if (Array.isArray(filters) && filters?.length > 0) {
      const lastFilter = filters[filters?.length - 1]; // Get the last element of the array
      if (lastFilter?.property?.label && lastFilter?.operator?.label && lastFilter?.value) {
        return true;
      }
    }
    return false;
  }, [filters]);

  const addFilter = (index: number): void => {
    if (!shouldApplyFilters) {
      return;
    }

    const temp = [...filters];
    temp.splice(index, 0, blankFilter);
    setFilters(temp);
  };

  const clearFilters = (): void => {
    setFilters([blankFilter]);
  };

  const removeFilter = (index: number): void => {
    if (filters.length === 1) {
      clearFilters();
      localStorage.setItem('filters', JSON.stringify({ ...currFilters, [`${type}`]: { filterName: '', id: '', filter: [blankFilter] } }));
      return;
    }

    setFilters((prevFilters) => prevFilters.filter((_, _index) => _index !== index));
  };

  const handlePropertyChange = (filterIndex: number, selectedPropertyName: string): void => {
    const temp = [...filters];
    const selectedProperty = properties.find((property) => property.name === selectedPropertyName);

    temp[filterIndex] = {
      property: selectedProperty,
      operator: {
        value: '',
        typesAccepted: []
      },
      value: ''
    };

    setFilters(temp);
  };

  const handleOperatorChange = (filterIndex: number, selectedOperatorValue: string): void => {
    const temp = [...filters];
    const selectedOperator = operators.find((operator) => operator.value === selectedOperatorValue);

    temp[filterIndex] = {
      ...temp[filterIndex],
      operator: selectedOperator
    };

    setFilters(temp);
  };

  const handleValueChange = (filterIndex: number, value: string): void => {
    const temp = [...filters];
    let updatedFilters;

    temp[filterIndex] = {
      ...temp[filterIndex],
      value
    };

    setFilters(temp);
  };
  return {
    addFilter,
    clearFilters,
    filters,
    handlePropertyChange,
    handleOperatorChange,
    handleValueChange,
    removeFilter,
    shouldApplyFilters,
    setFilters,
  };
};
