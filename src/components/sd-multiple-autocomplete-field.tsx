/* eslint-disable no-nested-ternary */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FC } from 'react';
import { Autocomplete, Checkbox, CircularProgress, MenuItem, TextField, Tooltip, Typography } from '@material-ui/core';
import { AutocompleteField } from './autocomplete-field';

interface OptionObject {
  label: string;
  value: string;
}

type OptionType = string | OptionObject;

interface MultipleAutocompleteField {
  title?: string;
  placeholder?: string;
  value: string[];
  options: OptionType[];
  loading?: boolean;
  onChange: (newValue: string[]) => void;
  includeAllOption?: boolean;
  showTooltip?: boolean;
  getOptionLabel?: (option: OptionType) => string;
  getOptionValue?: (option: OptionType) => string;
}

export const SdMultipleAutocompleteField: FC<MultipleAutocompleteField> = (props) => {
  const {
    title,
    placeholder,
    value,
    options,
    loading = false,
    onChange,
    includeAllOption = false,
    showTooltip = true,
    getOptionLabel = () => '',
    getOptionValue = () => '',
  } = props;

  const getLabel = (option?: OptionType) => (typeof option === 'string' ? option : getOptionLabel(option) ?? option?.label ?? '');

  const getValue = (option?: OptionType) => (typeof option === 'string' ? option : getOptionValue(option) ?? option?.value ?? '');

  const displayOptions: OptionType[] = includeAllOption && options?.length > 0 ? ['All', ...(options ?? [])] : options ?? [];

  const handleChange = (selectedOptions: OptionType[]) => {
    const selectedValues = selectedOptions?.map((opt) => getValue(opt)) ?? [];
    if (includeAllOption && selectedValues?.includes('All')) {
      if (selectedValues?.length > 1) {
        // Case 1: "All" clicked when other options are selected → clear all
        onChange([]);
      } else {
        // Case 2: "All" selected alone → select everything
        onChange(options?.map((opt) => getValue(opt)) ?? []);
      }
    } else {
      // Case 3: Normal selection
      onChange(selectedValues);
    }
  };

  return (
    <Tooltip
      title={
        showTooltip && value?.length > 0 ? (
          <Typography
            sx={{
              maxHeight: 150,
              overflowY: 'auto',
              fontSize: '11px',
              fontWeight: 500,
            }}
          >
            {value?.map((val) => getLabel(displayOptions?.find((opt) => getValue(opt) === val)))?.join(', ')}
          </Typography>
        ) : (
          ''
        )
      }
    >
      <AutocompleteField
        multiple
        disableCloseOnSelect
        options={displayOptions}
        value={
          displayOptions?.filter((opt) => value?.includes(getValue(opt))) ?? []
        }
        label={title || ''}
        isOptionEqualToValue={(option, val) => getValue(option) === getValue(val)}
        getOptionLabel={(option) => getLabel(option)}
        onChange={(e, newValue) => handleChange(newValue)}
        loading={loading}
        size="small"
        renderTags={() => null}
        renderOption={(prop, option) => {
          const optionLabel = getLabel(option);
          const optionValue = getValue(option);
          const isAll = optionValue === 'All';

          const isChecked = isAll
            ? value?.length > 0 && value?.length === options?.length
            : value?.includes(optionValue);

          const isIndeterminate = isAll && value?.length > 0 && value?.length < options?.length;

          return (
            <MenuItem {...prop}>
              <Tooltip title={optionLabel}>
                <>
                  <Checkbox
                    checked={isChecked}
                    indeterminate={isIndeterminate}
                    sx={{ padding: '4px 9px' }}
                  />
                  {optionLabel}
                </>
              </Tooltip>
            </MenuItem>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            variant="outlined"
            placeholder={!value?.length ? placeholder : ''}
            InputProps={{
              ...params?.InputProps,
              style: {
                whiteSpace: 'nowrap',
                overflowX: 'auto',
                textOverflow: 'ellipsis',
              },
              startAdornment: (
                <Typography
                  sx={{
                    fontSize: '14px',
                    fontWeight: 300,
                    padding: !value?.length ? '0px' : '2.5px 4px 2.5px 6px',
                    whiteSpace: 'nowrap',
                    overflowX: 'auto',
                    '&::-webkit-scrollbar': { height: 0 },
                  }}
                >
                  {value?.length > 1
                    ? `Multiple Values (${value?.length})`
                    : value?.length === 1
                      ? getLabel(
                        displayOptions?.find(
                          (opt) => getValue(opt) === value?.[0]
                        )
                      )
                      : ''}
                </Typography>
              ),
              endAdornment: (
                <>
                  {loading ? (
                    <CircularProgress size={20} />
                  ) : (
                    params?.InputProps?.endAdornment
                  )}
                </>
              ),
            }}
          />
        )}
      />
    </Tooltip>
  );
};
