/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Grid, InputAdornment, InputBase, MenuItem, Select, Typography, styled } from '@material-ui/core';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import moment from 'moment';
import type { Filter } from '../../types/filter';
import { DateField } from '../date-field';
import { InputField } from '../input-field';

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
  analysisType: string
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
    operators,
    analysisType
  } = props;

  const CustomInput = styled(InputBase)(({ theme }) => ({
    'label + &': {
      marginTop: theme.spacing(3),
    },
    '& .MuiInputBase-input': {
      borderRadius: 4,
      position: 'relative',
      border: 'none',
      fontSize: '14px',
      fontWeight: 400,
      padding: '10px 26px 10px 12px',
      transition: theme.transitions.create(['border-color', 'box-shadow']),
      '&:focus': {
        borderRadius: 4,
        borderColor: 'transparent',
        boxShadow: 'none',
      },
    },
  }));

  const [selectedSizeType, setSelectedSizeType] = useState((filter?.property?.name?.toLowerCase().includes('size') && ['probe', 'duplication'].includes(analysisType)) ? filter?.value?.split(' ')[1] : 'GB');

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
                    format="yyyy/MM/dd"
                    fullWidth
                    onChange={(date) => onValueChange(index, moment(date)?.format('YYYY/MM/DD'))}
                    value={moment(filter?.value)?.format('YYYY/MM/DD')}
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
                    onChange={(event) => onValueChange(index, (filter.property.name.toLowerCase().includes('size') && ['probe', 'duplication'].includes(analysisType)) ? `${event.target.value} ${selectedSizeType}` : event.target.value)}
                    value={(filter?.property?.name?.toLowerCase().includes('size') && ['probe', 'duplication'].includes(analysisType)) ? filter?.value?.split(' ')[0] : filter?.value}
                    type={filter?.property?.type === 'number' && 'number'}
                    InputProps={{
                      endAdornment:
                  <InputAdornment
                    position="end"
                    sx={{ '& p': { fontSize: '14px', marginRight: '10px' } }}
                  >
                    {filter.property.name.toLowerCase().includes('size') ? (analysisType === 'storage' || analysisType === 'storage-adv') ? 'GB' : (
                      <Select
                        value={selectedSizeType}
                        onChange={(e) => { setSelectedSizeType(e?.target?.value); onValueChange(index, `${filter?.value?.split(' ')[0]} ${e.target.value}`); }}
                        sx={{ marginLeft: '8px',
                          fontSize: '0.875rem',
                          minWidth: '16px',
                          color: 'rgba(255, 255, 255, 0.7)'
                        }}
                        input={<CustomInput />}
                      >
                        {['GB', 'MB', 'KB', 'Bytes']?.map((e) => <MenuItem value={e}>{e}</MenuItem>)}
                      </Select>
                    ) : ''}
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
  operators: PropTypes.array,
  analysisType: PropTypes.string
};
