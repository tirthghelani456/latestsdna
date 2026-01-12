/* eslint-disable no-nested-ternary */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Checkbox, IconButton, InputAdornment, InputBase, MenuItem, styled, TextField, Typography } from '@material-ui/core';
import React, { FC, useState } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import moment from 'moment';
import { DateField } from 'src/components/date-field';

interface PropertyInterface {
  label: string,
  name: string,
  type: string,
  choice?: string[]
}

interface OperatorInterface {
  label: string;
  typesAccepted: string[];
  value: string;
}

interface DashboardAnalysisFilterDialogItemProps {
  index: number;
  filter: any
  properties: PropertyInterface[];
  operators: OperatorInterface[];
  onPropertyChange: (value: any, index: number) => void;
  onOperatorChange: (value: any, index: number) => void;
  onValueChange: (value: any, index: number) => void;
  handleRemoveField: (index: number) => void;
  allFilters: any;
  analysisType: string
}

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

export const SdAnalysisDashboardFilterItems: FC<DashboardAnalysisFilterDialogItemProps> = (props) => {
  const { index, filter, properties, operators, onPropertyChange, onOperatorChange, onValueChange, handleRemoveField, analysisType } = props;
  const [selectedSizeType, setSelectedSizeType] = useState((filter?.property?.name?.toLowerCase().includes('size') && ['probe', 'duplicate', 'triggerAutomation'].includes(analysisType)) ? filter?.value?.split(' ')[1] : 'GB');

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', borderRadius: '5px', pb: '30px' }}>
      <Typography
        // color="textSecondary"
        display="block"
        sx={{ mb: 1 }}
        variant="caption"
        fontSize="16px"
      >
        Where
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
        <Box sx={{ width: '50%' }}>
          <SdSelect value={filter?.property?.name} onChange={(e) => onPropertyChange(e?.target?.value, index)}>
            {properties.map((property) => (
              <MenuItem
                key={property?.name}
                value={property?.name}
              >
                {property.label}
              </MenuItem>
            ))}
          </SdSelect>
        </Box>
        <Box sx={{ width: '50%' }}>
          {filter?.property?.choice ? (
            <SdSelect value={filter?.value} onChange={(e) => onValueChange(e?.target?.value, index)}>
              {filter?.property?.choice
                .map((val) => (
                  <MenuItem
                    key={val}
                    value={val}
                  >
                    {val}
                  </MenuItem>
                ))}
            </SdSelect>
          )
            : (
              <SdSelect value={filter?.operator?.value} onChange={(e) => onOperatorChange(e?.target?.value, index)}>
                {operators
                  .filter((operator) => (
                    operator.typesAccepted.includes(filter?.property?.type)
                  ))
                  .map((operator) => (
                    <MenuItem
                      key={operator?.value}
                      value={operator?.value}
                    >
                      {operator.label}
                    </MenuItem>
                  ))}
              </SdSelect>
            )}
        </Box>
        {(!filter?.property?.choice) && (
        <Box sx={{ width: '100%' }}>
          {filter?.operator?.typesAccepted?.includes('date') ? (
            <DateField
              format="yyyy/MM/dd"
              fullWidth
              onChange={(date) => onValueChange(moment(date)?.format('YYYY/MM/DD'), index)}
              value={filter?.value?.length > 0 ? moment(filter?.value)?.format('YYYY/MM/DD') : null}
            />
          ) : (
            <SdInput
              variant="outlined"
              disabled={!filter?.operator?.value}
              fullWidth
            //   onChange={(event) => onValueChange(event.target.value, index)}
            //   value={filter?.value}
              onChange={(event) => onValueChange((filter.property.name.toLowerCase().includes('size') && ['probe', 'duplicate', 'triggerAutomation'].includes(analysisType)) ? `${event.target.value} ${selectedSizeType}` : event.target.value, index)}
              value={(filter?.property?.name?.toLowerCase().includes('size') && ['probe', 'duplicate', 'triggerAutomation'].includes(analysisType)) ? filter?.value?.split(' ')[0] : filter?.value}
              type={filter?.property?.type === 'number' && 'number'}
              InputProps={{
                endAdornment:
              <InputAdornment
                position="end"
                sx={{ '& p': { fontSize: '14px', marginRight: '10px' } }}
              >
                {filter?.property?.name?.toLowerCase()?.includes('size') ? analysisType === 'storage' ? 'GB' : ['probe', 'duplicate', 'triggerAutomation'].includes(analysisType) && (
                  <SdSelect
                    value={selectedSizeType}
                    onChange={(e) => { setSelectedSizeType(e?.target?.value); onValueChange(`${filter?.value?.split(' ')[0]} ${e.target.value}`, index); }}
                    sx={{ marginLeft: '8px',
                      fontSize: '0.875rem',
                      minWidth: '16px',
                      color: 'rgba(255, 255, 255, 0.7)'
                    }}
                    input={<CustomInput />}
                  >
                    {['GB', 'MB', 'KB', 'Bytes']?.map((e) => <MenuItem value={e}>{e}</MenuItem>)}
                  </SdSelect>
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
          )}
        </Box>
        )}
        <IconButton onClick={() => handleRemoveField(index)}>
          <RemoveCircleOutlineRoundedIcon sx={{ color: '#7C85A2' }} />
        </IconButton>
      </Box>
    </Box>
  );
};
