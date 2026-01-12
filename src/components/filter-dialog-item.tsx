/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Grid, InputAdornment, MenuItem, Typography } from '@material-ui/core';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import { Plus as PlusIcon } from '../icons/plus';
import type { Filter } from '../types/filter';
import { DateField } from './date-field';
import { InputField } from './input-field';

interface FilterProperty {
  label: string;
  name: string;
  type: string;
}

interface FilterOperator {
  label: string;
  typesAccepted: string[];
  value: string;
}

interface FilterDialogItemProps {
  filter: Filter;
  index: number;
  // onAddFilter: (index: number) => void;
  onOperatorChange: (filterIndex: number, selectedOperatorValue: string) => void;
  onPropertyChange: (filterIndex: number, selectedPropertyName: string) => void;
  onRemoveFilter: (index: number) => void;
  onValueChange: (filterIndex: number, value: Date | string) => void;
  operators: FilterOperator[];
  properties: FilterProperty[];
}

export const FilterDialogItem: FC<FilterDialogItemProps> = (props) => {
  const {
    properties,
    filter,
    index,
    // onAddFilter,
    onRemoveFilter,
    onPropertyChange,
    onOperatorChange,
    onValueChange,
    operators
  } = props;

  return (
    <Box marginBottom="5px" marginLeft="5px">
      <Typography
        // color="textSecondary"
        display="block"
        sx={{ mb: 1 }}
        variant="caption"
        fontSize="16px"
      >
        Where
      </Typography>
      <Grid
        container
        spacing={2}
        sx={{ pb: 1 }}
        alignItems="center"
      >
        <Grid
          item
          xs={3}
        >
          <InputField
            SelectProps={{ MenuProps: { sx: { maxHeight: 300 } } }}
            fullWidth
            onChange={(event) => onPropertyChange(index, event.target.value)}
            select
            value={filter.property.name}
          >
            {properties.map((property) => (
              <MenuItem
                key={property.name}
                value={property.name}
              >
                {property.label}
              </MenuItem>
            ))}
          </InputField>
        </Grid>
        <Grid
          item
          xs={3}
        >
          <InputField
            fullWidth
            value={filter.operator.value}
            select
            onChange={(event) => onOperatorChange(index, event.target.value)}
          >
            {operators
              .filter((operator) => (
                operator.typesAccepted.includes(filter.property.type)
                || (operator.typesAccepted.includes('blank'))
              ))
              .map((operator) => (
                <MenuItem
                  key={operator.value}
                  value={operator.value}
                >
                  {operator.label}
                </MenuItem>
              ))}
          </InputField>
        </Grid>
        {!filter.operator.typesAccepted.includes('blank')
          // && filter.property.label !== 'Status'
          && (
            filter.operator.typesAccepted.includes('date')
              ? (
                <Grid
                  item
                  xs={5}
                >
                  <DateField
                    fullWidth
                    onChange={(date) => onValueChange(index, date.toString())}
                    value={filter.value}
                  />
                </Grid>
              )
              : (
                <Grid
                  item
                  xs={5}
                >
                  <InputField
                    fullWidth
                    onChange={(event) => onValueChange(index, event.target.value)}
                    value={filter.value}
                    type={filter?.property?.type === 'number' && 'number'}
                    InputProps={{
                      endAdornment:
                  <InputAdornment
                    position="end"
                    sx={{ '& p': { fontSize: '14px', marginRight: '10px' } }}
                  >
                    {filter.property.name.toLowerCase().includes('size') ? 'GB' : ''}
                  </InputAdornment>
                    }}
                    sx={{
                      '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                        display: 'none',
                      },
                      '& input[type=number]': {
                        MozAppearance: 'textfield',
                      },
                    }}
                  />
                </Grid>
              )
          )}
        <Button
          onClick={() => onRemoveFilter(index)}
          size="small"
          sx={{ color: 'text.secondary', marginTop: '10px', marginLeft: '7px' }}
          variant="text"
        >
          <RemoveCircleOutlineRoundedIcon sx={{ color: '#7C85A2' }} />
        </Button>
      </Grid>
      {/* <Button
        color="primary"
        onClick={() => onAddFilter(index + 1)}
        size="small"
        startIcon={<PlusIcon />}
        sx={{ mr: 2 }}
        variant="outlined"
      >
        Add Filter
      </Button> */}
    </Box>
  );
};

FilterDialogItem.propTypes = {
  properties: PropTypes.array,
  // @ts-ignore
  filter: PropTypes.object,
  index: PropTypes.number,
  // onAddFilter: PropTypes.func,
  onRemoveFilter: PropTypes.func,
  onPropertyChange: PropTypes.func,
  onOperatorChange: PropTypes.func,
  onValueChange: PropTypes.func,
  operators: PropTypes.array
};
