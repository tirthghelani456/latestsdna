/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, FC, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { Button, Box, InputAdornment, MenuItem, Typography, Tooltip, Autocomplete, Select, CircularProgress, styled, InputBase, Popper } from '@material-ui/core';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import { MetadataFilter } from 'src/types/filter';
import { SdSelect } from 'src/shared/components/sd-select';
import moment from 'moment';
import { SdInput } from 'src/shared/components/sd-input';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { darkPrimary, darkSecondary } from 'src/colors';
import { fieldIconsMetaFields } from 'src/shared/utils/metadataFields';
import { InputField } from '../input-field';
import { DateField } from '../date-field';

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
  filter: MetadataFilter;
  index: number;
  // onAddFilter: (index: number) => void;
  onOperatorChange: (filterIndex: number, selectedOperatorValue: string, type: string) => void;
  onPropertyChange: (filterIndex: number, selectedPropertyName: string, type: string) => void;
  onFieldChange: (filterIndex: number, selectedFieldName: string, type: string) => void;
  onRemoveFilter: (index: number, type: string) => void;
  onValueChange: (filterIndex: number, value: Date | string, type: string) => void;
  operators: FilterOperator[];
  metadataType: FilterProperty[];
  metadataField: any;
  type?: string;
  loadingSearchFields?: boolean
}

export const FilterDialogItem: FC<FilterDialogItemProps> = (props) => {
  const {
    metadataType,
    filter,
    index,
    // onAddFilter,
    onRemoveFilter,
    onPropertyChange,
    onOperatorChange,
    onValueChange,
    onFieldChange,
    operators,
    metadataField,
    type,
    loadingSearchFields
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

  const CustomPopper = (props) => <Popper {...props} style={{ width: 'auto', minWidth: '235px' }} placement="bottom-start" />;

  const metadataFields = metadataField?.reduce((acc, e) => {
    if (!acc.some((d) => d?.name === e?.name)) {
      acc?.push(e);
    }
    return acc;
  }, [])?.filter((f: any) => {
    let type = '';
    if (filter?.property?.name === 'nativeMetadata') {
      type = 'api';
    } else if (filter?.property?.name === 'userDefinedMetadata') {
      type = 'user';
    } else if (filter?.property?.name === 'application') {
      type = 'application';
    }
    return f?.templateType === type;
  });

  const [hideValue, setHideValue] = useState(false);
  const [selectedDateType, setSelectedDateType] = useState('custom');
  const [selectedSizeType, setSelectedSizeType] = useState(filter?.property?.name === 'nativeMetadata' && filter?.field?.name?.toLowerCase()?.includes('size') ? filter?.value?.split(' ')[1] || 'GB' : 'GB');

  const dateTypes = ['minutes', 'hours', 'days', 'custom'];

  useEffect(() => {
    // if (filter?.field?.dataType === 'boolean' || ['highest', 'lowest', 'newest', 'oldest']?.includes(filter?.operator?.value)) {
    if (type === 'secondary' || filter?.field?.dataType === 'boolean') {
      onValueChange(index, filter?.operator?.value, type);
      setHideValue(true);
    } else {
      setHideValue(false);
    }
  }, [filter?.field?.name, filter?.operator?.value, filter?.value]);

  useEffect(() => {
    if (filter?.value?.length) {
      setSelectedDateType(['hours', 'minutes', 'days']?.includes(filter?.value?.split(' ')[1]) ? filter?.value?.split(' ')[1] : 'custom');
    }
  }, []);

  const getDateTypeAdornment = (dateType) => {
    if (dateType === 'hours') return 'hrs';
    if (dateType === 'minutes') return 'mins';
    if (dateType === 'days') return 'days';
  };

  const selectedDate = useMemo(() => (filter?.value === '' ? null : moment(filter?.value).format('YYYY/MM/DD')), [filter?.value]);

  const selectedDateField = (dateType) => {
    if (['hours', 'minutes', 'days']?.includes(dateType)) {
      return (
        <SdInput
          value={filter?.value?.split(' ')[0]}
          variant="outlined"
          type="number"
          onChange={(e) => {
            if (['hours', 'minutes']?.includes(dateType) && e.target.value.toString().length < 7) {
              onValueChange(index, `${e?.target?.value?.toString()} ${dateType}`, type);
            } else if (['days']?.includes(dateType) && e.target.value.toString().length < 5) {
              onValueChange(index, `${e?.target?.value?.toString()} ${dateType}`, type);
            }
          }}
          InputProps={{
            endAdornment: (<Typography sx={{ fontSize: '14px', color: '#FFFFFFB2', width: '30px' }} variant="caption">{getDateTypeAdornment(dateType)}</Typography>)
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
      );
    }
    return (
      <DateField
        format="yyyy/MM/dd"
        fullWidth
        onChange={(date) => onValueChange(index, moment(date).format('YYYY/MM/DD'), type)}
        value={selectedDate}
        disabled={!filter?.operator?.value}
        placeholder="Select Date"
      />
    );
  };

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
      <Box
        sx={{ pb: 1, display: 'flex', alignItems: 'center' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '20px' }}>
          <Box width="235px">
            <SdSelect
              id="metadataType"
              data-testid="metadataType"
              name="metadataType"
              variant="outlined"
              onChange={(e:any) => onPropertyChange(index, e?.target?.value, type)}
              value={filter?.property?.name}
              placeholder="Search Metadata Type"
              sx={{
                '& .MuiSelect-select': {
                  padding: '6.5px 14px'
                }
              }}
            >
              {
                metadataType.map((connection, index) => {
                  const { name, label } = connection;
                  return <MenuItem data-testid={`fsConnectionType${index}`} key={`connection-${name}-${index.toString()}-key`} value={name}>{label}</MenuItem>;
                })
              }
            </SdSelect>
          </Box>
          <Box width="235px">
            <Tooltip
              title={filter?.field?.name?.length > 22 ? filter?.field?.name : ''}
              // PopperProps={{
              //   style: {
              //     zIndex: 0
              //   }
              // }}
            >
              <Autocomplete
                id="metadataField"
                data-testid="metadataField"
                placeholder="Search Metadata Field"
                options={(type !== 'primary' ? metadataFields?.filter((e) => ['number', 'currency', 'date']?.includes(e?.dataType)) : metadataFields) || []}
                getOptionLabel={(option: any) => (filter?.property?.name === 'userDefinedMetadata' ? `${option?.name} (${option?.templateName})` : option?.name)}
                isOptionEqualToValue={(option: any, value: any) => (filter?.property?.name === 'userDefinedMetadata' ? `${option?.name} (${option?.templateName})` : option?.name) === value}
                value={(filter?.field?.name ? filter?.field : '') || null}
                loading={(filter?.property?.name !== 'nativeMetadata') && loadingSearchFields}
                onChange={(e, newValue : any) => {
                  onFieldChange(index, newValue?.name, type);
                }}
                ListboxProps={{
                  style: {
                    maxHeight: '300px',
                  }
                }}
                sx={{
                  '& .MuiAutocomplete-inputRoot': {
                    paddingRight: '6px !important'
                  },
                  '& .MuiInputBase-root .MuiOutlinedInput-input': {
                    height: '24px !important',
                    minHeight: '24px !important'
                  },
                }}
                PopperComponent={CustomPopper}
                renderOption={(props, option: any) => (
                  <MenuItem key={option?.name} value={option?.name} sx={{ paddingLeft: '8px', display: 'flex', alignItems: 'center' }} {...props}>
                    {fieldIconsMetaFields[option?.dataType]}
                      &nbsp;&nbsp;
                    {filter?.property?.name === 'userDefinedMetadata' ? `${option?.name} (${option?.templateName})` : option?.name}
                  </MenuItem>
                )}
                clearIcon=""
                openText=""
                closeText=""
                popupIcon={<ArrowDropDownIcon sx={{ color: darkSecondary.main }} />}
                renderInput={(params) => (
                  <SdInput
                    {...params}
                    autoFocus={false}
                    name="currency"
                    variant="outlined"
                    placeholder="Search Metadata Field"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        fieldIconsMetaFields[filter?.field?.dataType]
                      ),
                      endAdornment: (
                        <>
                          {(filter?.property?.name?.length > 0 && filter?.property?.name !== 'nativeMetadata' && loadingSearchFields) ? <CircularProgress sx={{ color: darkPrimary?.main, mr: '6px' }} size={20} /> : params?.InputProps?.endAdornment}
                        </>
                      ),
                    }}
                    sx={{
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis' }}
                  />
                )}
              />
            </Tooltip>
          </Box>
          <Box width={hideValue ? '490px' : '235px'}>
            <SdSelect
              id="operatortype"
              data-testid="operatortype"
              name="operatortype"
              variant="outlined"
              onChange={(e: any) => {
                onOperatorChange(index, e?.target?.value, type);
                setSelectedDateType('custom');
              }}
              value={type === 'secondary' ? filter?.value : filter?.operator?.value}
              placeholder="Select Operator Type"
              disabled={!filter?.field?.name}
              sx={{
                '& .MuiSelect-select': {
                  padding: '6.5px 14px'
                }
              }}
            >
              {
                operators?.filter((operator) => (operator?.typesAccepted?.includes(filter?.field?.dataType) || (operator?.typesAccepted?.includes('blank'))))
                  .map((operator) => (
                    <MenuItem
                      key={operator.value}
                      value={operator?.value}
                    >
                      {operator?.label}
                    </MenuItem>
                  ))
              }
            </SdSelect>
          </Box>
          {!filter?.operator?.typesAccepted?.includes('blank') && !hideValue
          // && filter.property.label !== 'Status'
          && (
            filter?.operator?.typesAccepted?.includes('date')
              ? (
                <Box sx={{ display: 'flex', gap: '20px' }}>
                  <Select
                    sx={{ width: '110px' }}
                    value={selectedDateType}
                    disabled={!filter?.operator?.value}
                    placeholder="Select Type"
                  >
                    {dateTypes?.map((e) => <MenuItem key={e} value={e} onClick={() => { setSelectedDateType(e); onValueChange(index, '', type); }}>{e}</MenuItem>)}
                  </Select>
                  {selectedDateField(selectedDateType)}
                </Box>
              )
              : (
                <Box width="235px">
                  <InputField
                    fullWidth
                    onChange={(event) => onValueChange(index, (filter?.property?.name === 'nativeMetadata' && filter?.field.name?.toLowerCase().includes('size') ? `${event.target.value} ${selectedSizeType}` : event.target.value), type)}
                    value={filter?.property?.name === 'nativeMetadata' && filter?.field?.name?.toLowerCase()?.includes('size') ? filter.value?.split(' ')[0] : filter.value}
                    defaultValue={filter?.property?.name === 'nativeMetadata' && filter?.field?.name?.toLowerCase()?.includes('size') ? filter.value?.split(' ')[0] : filter.value}
                    // defaultValue={filter?.value}
                    disabled={!filter?.operator?.value}
                    placeholder="Enter value"
                    InputProps={{
                      endAdornment:
                  <InputAdornment
                    position="end"
                    sx={{ '& p': { fontSize: '14px', marginRight: '10px' } }}
                  >
                    {filter?.property?.name === 'nativeMetadata' && filter?.field?.name.toLowerCase().includes('size') ? (
                      <Select
                        value={selectedSizeType}
                        onChange={(e) => { setSelectedSizeType(e?.target?.value); onValueChange(index, `${filter?.value?.split(' ')[0]} ${e.target.value}`, type); }}
                        sx={{ marginLeft: '8px',
                          fontSize: '0.875rem',
                          minWidth: '16px',
                          color: 'rgba(255, 255, 255, 0.7)'
                        }}
                        disabled={!filter?.operator?.value}
                        input={<CustomInput />}
                      >
                        {['GB', 'MB', 'KB', 'Bytes']?.map((e) => <MenuItem value={e}>{e}</MenuItem>)}
                      </Select>
                    ) : ''}
                  </InputAdornment>
                    }}
                  />
                </Box>
              )
          )}
        </Box>
        <Button
          onClick={() => onRemoveFilter(index, type)}
          size="small"
          sx={{
            color: 'text.secondary',
            // marginTop: '10px',
            marginLeft: '7px' }}
          variant="text"
        >
          <RemoveCircleOutlineRoundedIcon sx={{ color: '#7C85A2' }} />
        </Button>
      </Box>
    </Box>
  );
};

FilterDialogItem.propTypes = {
  metadataType: PropTypes.array,
  // @ts-ignore
  filter: PropTypes.object,
  index: PropTypes.number,
  // onAddFilter: PropTypes.func,
  onRemoveFilter: PropTypes.func,
  onPropertyChange: PropTypes.func,
  onOperatorChange: PropTypes.func,
  onValueChange: PropTypes.func,
  operators: PropTypes.array,
  metadataField: PropTypes.any,
  onFieldChange: PropTypes.func,
  type: PropTypes.string,
  loadingSearchFields: PropTypes.bool
};
