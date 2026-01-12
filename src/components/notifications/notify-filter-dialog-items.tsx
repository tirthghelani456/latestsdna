/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Checkbox, IconButton, MenuItem, TextField, Typography } from '@material-ui/core';
import React, { FC } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import moment from 'moment';
import { DateField } from '../date-field';
import { AutocompleteField } from '../autocomplete-field';

interface PropertyInterface {
  label: string;
  value: string
}

interface OperatorInterface {
  label: string;
  value: string;
  typesAccepted: string[]
}

interface NotifyFilterDialogItemProps {
  index: number;
  filter: any
  properties: PropertyInterface[];
  operators: OperatorInterface[];
  onPropertyChange: (value: any, index: number) => void;
  onOperatorChange: (value: any, index: number) => void;
  onValueChange: (value: any, index: number) => void;
  handleRemoveField: (index: number) => void;
  allFilters: any
}

export const NotifyFilterDialogItem: FC<NotifyFilterDialogItemProps> = (props) => {
  const { index, filter, properties, operators, onPropertyChange, onOperatorChange, onValueChange, handleRemoveField, allFilters } = props;

  return (
    <Box sx={{ width: '100%', display: 'flex', gap: '20px', flexDirection: 'row', borderRadius: '5px', pb: '30px' }}>
      <Box sx={{ width: '100%' }}>
        <SdSelect value={filter?.property} onChange={(e) => onPropertyChange(e?.target?.value, index)}>
          {properties?.map((e) => <MenuItem disabled={allFilters?.some((itm) => itm?.property === e?.value) && filter?.property !== e?.value} value={e?.value}>{e?.label}</MenuItem>)}
        </SdSelect>
      </Box>
      <Box sx={{ width: '100%' }}>
        {filter?.property === 'dateTime' ? (
          <SdSelect value={filter?.operator} onChange={(e) => onOperatorChange(e?.target?.value, index)}>
            {operators?.filter((e) => e?.typesAccepted?.includes(filter?.property))?.map((e) => <MenuItem value={e?.value}>{e?.label}</MenuItem>)}
          </SdSelect>
        ) : (
          <AutocompleteField
            multiple
            disableCloseOnSelect
            renderTags={() => null}
            // placeholder="Select the remote bucket"
            options={operators?.filter((e) => e?.typesAccepted?.includes(filter?.property)) || []}
            getOptionLabel={(option: any) => (option?.label)}
            isOptionEqualToValue={(option: any, value: any) => option?.value === value?.value}
            size="small"
            value={filter?.value || []}
            onChange={(e, newValue: any) => {
              onValueChange(newValue, index);
            }}
            renderOption={(params, option: any, { selected }) => (
              <li {...params} style={{ padding: '6px 16px !important' }}>
                <Checkbox
                  style={{ marginRight: 12, padding: '0px 0px 0px 9px' }}
                  checked={selected}
                />
                {option?.label}
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="outlined"
                InputProps={{
                  ...params.InputProps,
                  startAdornment: (
                    <Typography sx={{ fontSize: '14px', fontWeight: 300, padding: '2.5px 4px 2.5px 6px' }}>
                      {filter?.value?.length > 0 ? filter?.value?.map((el) => el?.label)?.join(', ') : ''}
                    </Typography>
                  ),
                }}
              />
            )}
          />
        )}
      </Box>
      {filter?.property === 'dateTime' && (
        <Box sx={{ width: '100%' }}>
          {/* <SdInput
          variant="outlined"
          value={filter?.value}
          onChange={(e) => onValueChange(e?.target?.value, index)}
        /> */}
          <DateField
            format="yyyy/MM/dd"
            fullWidth
            onChange={(date) => onValueChange(moment(date).format('YYYY/MM/DD'), index)}
            value={filter?.value?.length > 0 ? filter?.value : null}
            disabled={!filter?.operator}
            placeholder="Select Date"
          />
        </Box>
      )}
      <IconButton onClick={() => handleRemoveField(index)}>
        <RemoveCircleOutlineRoundedIcon sx={{ color: '#7C85A2' }} />
      </IconButton>
    </Box>
  );
};
