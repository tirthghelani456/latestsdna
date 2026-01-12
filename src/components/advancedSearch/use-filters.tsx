/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useMemo, useState } from 'react';
import { MetadataFilter } from 'src/types/filter';

const blankFilter: MetadataFilter = {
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
  value: '',
  field: {
    name: '',
    templateName: '',
    templateType: '',
    dataType: ''
  }
};

export const useFilters = (properties, metadataFields, operators, initialFilters = [], type = '', editMode = false): {
  addFilter: (index: number) => void;
  clearFilters: () => void;
  setFilters: (item: any) => void;
  filters: [];
  handleOperatorChange: (filterIndex: number, selectedOperatorValue: string) => void;
  handlePropertyChange: (filterIndex: number, selectedPropertyName: string) => void;
  handleValueChange: (filterIndex: number, value: string) => void;
  removeFilter: (index: number, type: string) => void;
  shouldApplyFilters: boolean;
  handleMetaFieldChange: (filterIndex: number, selectedFieldName: string) => void;
  metaFilters: [];
  setMetaFilters: (item: any) => void
} => {
  // const [filters, setFilters] = useState(() => (
  //   initialFilters?.length
  //     ? initialFilters
  //     : [blankFilter]
  // ));
  // const [shouldApplyFilters, setShouldApplyFilters] = useState(true);

  const [filters, setFilters] = useState<any>(() => (
    initialFilters?.length
      ? initialFilters
      : [blankFilter]
  ));

  const [metaFilters, setMetaFilters] = useState<any>([blankFilter]);

  const shouldApplyFilters = useMemo(() => {
    if (filters?.length > 0) {
      if (filters?.at(-1)?.property?.label && filters?.at(-1)?.operator?.label && filters?.at(-1)?.value) {
        return true;
      }
    }
    return false;
  }, [filters]);

  // const currFilters = JSON.parse(localStorage.getItem('filters'));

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
    setMetaFilters([blankFilter]);
  };

  const removeFilter = (index: number, filterType = 'primary'): void => {
    if (filters?.length === 1 && filterType === 'primary') {
      clearFilters();
      return;
    } if (filterType === 'secondary') {
      setMetaFilters([blankFilter]);
      return;
    }

    setFilters((prevFilters) => prevFilters.filter((_, _index) => _index !== index));
  };

  const handlePropertyChange = (filterIndex: number, selectedPropertyName: string, filterType = 'primary'): void => {
    const temp = filterType !== 'primary' ? [...metaFilters] : [...filters];
    const selectedProperty = properties?.find((property) => property?.name === selectedPropertyName);

    temp[filterIndex] = {
      property: selectedProperty,
      operator: {
        value: '',
        typesAccepted: []
      },
      value: '',
      field: {
        name: '',
        templateName: '',
        templateType: '',
        dataType: ''
      }
    };

    if (filterType !== 'primary') {
      setMetaFilters(temp);
    } else {
      setFilters(temp);
    }
  };

  const handleMetaFieldChange = (filterIndex: number, selectedFieldValue: string, filterType = 'primary'): void => {
    const temp = filterType !== 'primary' ? [...metaFilters] : [...filters];
    const selectedField = metadataFields.find((operator) => operator?.name === selectedFieldValue);

    temp[filterIndex] = {
      ...temp[filterIndex],
      field: selectedField,
      operator: {
        value: '',
        typesAccepted: []
      },
      value: ''
    };

    if (filterType !== 'primary') {
      setMetaFilters(temp);
    } else {
      setFilters(temp);
    }
  };

  const handleOperatorChange = (filterIndex: number, selectedOperatorValue: string, filterType = 'primary'): void => {
    const temp = filterType !== 'primary' ? [...metaFilters] : [...filters];
    const selectedOperator = operators.find((operator) => operator.value === selectedOperatorValue);
    if (filterType === 'primary') {
      temp[filterIndex] = {
        ...temp[filterIndex],
        operator: selectedOperator,
        value: '',
      };

      setFilters(temp);
    } else {
      temp[filterIndex] = {
        ...temp[filterIndex],
        operator: selectedOperator,
        value: selectedOperatorValue
      };
      setMetaFilters(temp);
    }
  };

  const handleValueChange = (filterIndex: number, value: string, filterType = 'primary'): void => {
    if (filterType === 'primary') {
      const temp = [...filters];
      let updatedFilters;

      temp[filterIndex] = {
        ...temp[filterIndex],
        value
      };

      setFilters(temp);
    }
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
    handleMetaFieldChange,
    metaFilters,
    setMetaFilters
  };
};
