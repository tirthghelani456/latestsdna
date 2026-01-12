/* eslint-disable @typescript-eslint/no-unused-vars */
import { Autocomplete, Box, Button, IconButton, MenuItem } from '@material-ui/core';
import React, { FC } from 'react';
import PropTypes from 'prop-types';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import { SdInput } from './sd-input';
import { SdSelect } from './sd-select';

interface ISdCalculatedFields {
  operatorsList: any,
  formulaTypes: any,
  projectList: any,
  metadataFieldsList: any
  currField?: any,
  index?: number,
  handleChangeFormulaType?: (name: string, value: any, i: number) => void,
  handleChangeProjectName?: (name: string, value: any, i: number) => void,
  handleChangeFunctionType?: (name: string, value: any, i: number) => void,
  handleChangeMetadataField?: (templateName: string, metadata: any, i: number) => void,
  functionTypes?: any,
  getMetadataFields?: (repoGuid: string, newName: string) => void,
  handleChangeOperator?: (value: string, index: number) => void,
  operators?: string[],
  handleRemoveField?: (i: number) => void,
  firstCalculatedField: any
}

const SdCalculatedFields: FC<ISdCalculatedFields> = (props) => {
  const { operatorsList, formulaTypes, projectList, metadataFieldsList, index, currField, handleChangeFormulaType, handleChangeProjectName, handleChangeFunctionType, handleRemoveField, functionTypes, getMetadataFields, operators, handleChangeOperator, handleChangeMetadataField, firstCalculatedField } = props;

  const renderMenuItems = () => {
    const filteredFunctionTypes = index === 0
      ? functionTypes
      : functionTypes?.filter(
        (d) => d?.dataType === functionTypes?.find(
          (e) => e?.name === firstCalculatedField?.functionType
        )?.dataType
      );

    return filteredFunctionTypes.map((elem) => (
      <MenuItem key={elem.name} value={elem.name}>
        {elem.name}
      </MenuItem>
    ));
  };
  // const fields = temp?.filter((e) => e?.dataType === functionTypes?.find((d) => d?.name === firstCalculatedField?.functionType)?.dataType);

  const fields = metadataFieldsList[currField.projectName]?.filter((e) => e?.dataType === functionTypes?.find((d) => d?.name === firstCalculatedField?.functionType)?.dataType);
  return (
    <Box sx={{ width: '100%', display: 'flex', gap: '20px', flexDirection: 'column', border: '2px solid rgba(255,255,255,0.2)', borderRadius: '5px', padding: '20px' }}>

      {index !== 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            justifyContent: 'space-between'
          }}
        >

          <SdSelect
            name="operator"
            placeholder="Select Operator"
            value={operators[index - 1] || ''}
            onChange={(e: any) => handleChangeOperator(e?.target?.value, index - 1)}
            width="calc(100%/3)"
          >
            {
              operatorsList.map((e) => <MenuItem key={e?.value} value={e?.value}>{e?.label}</MenuItem>)
            }
          </SdSelect>

          <IconButton onClick={() => handleRemoveField(index)}>
            <RemoveCircleOutlineRoundedIcon sx={{ color: '#7C85A2' }} />
          </IconButton>

        </Box>
      )}

      <Box sx={{ width: '100%', display: 'flex', gap: 2 }}>
        <SdSelect
          name="formulaType"
          placeholder="Select Formula Type"
          value={currField?.formulaType}
          onChange={(e) => handleChangeFormulaType(e.target.name, e.target.value, index)}
          //   width={currField?.formulaType ? '50%' : '100%'}
          width="50%"

        >
          {
            (index === 0 ? [{ name: 'Function', value: 'function' }] : formulaTypes).map((e) => <MenuItem key={e.value} value={e.value}>{e.name}</MenuItem>)
          }
        </SdSelect>
        {

          currField?.formulaType === 'metadata'
            ? (
              <Box sx={{ width: '100%', display: 'flex', gap: 2 }}>
                <Box sx={{ width: '100%' }}>
                  <Autocomplete
                    options={projectList}
                    getOptionLabel={(option: any) => (option?.projectName ? option?.projectName : option)}
                    isOptionEqualToValue={(option: any, value) => option?.projectName === value}
                    value={currField?.projectName || null}
                    onChange={(e, newValue: any) => {
                      const newName = newValue?.projectName || '';
                      handleChangeProjectName('projectName', newName, index);
                      if (newName?.length > 0 && !metadataFieldsList[newName]) { getMetadataFields(newValue?.repoGuid, newName); }
                    }}
                    renderOption={(prop, option: any) => (
                      <MenuItem key={option?.repoGuid} value={option?.projectName} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} {...prop}>
                        {option?.projectName}
                      </MenuItem>
                    )}
                    sx={{
                      '& .MuiAutocomplete-inputRoot': {
                        paddingRight: '20px !important'
                      },
                      '& .MuiInputBase-root .MuiOutlinedInput-input': {
                        height: '24px !important',
                        minHeight: '24px !important'
                      },
                    }}
                    ListboxProps={
                      {
                        style: {
                          maxHeight: '200px',
                        }
                      }
                    }
                    renderInput={(params) => (
                      <SdInput
                        {...params}
                        name="projectName"
                        variant="outlined"
                        placeholder="Select Project"
                      />
                    )}
                  />
                </Box>
                {

                }
                <Box sx={{ width: '100%' }}>
                  <Autocomplete
                    // options={metadataFieldsList[currField.projectName] ? metadataFieldsList[currField.projectName] : []}
                    options={fields || []}
                    getOptionLabel={(option: any) => (option?.fieldName ? option?.fieldName : option)}
                    isOptionEqualToValue={(option: any, value) => option?.fieldName === value}
                    value={currField?.metadataField && currField?.templateName ? `${currField?.metadataField} - ${currField?.templateName}` : null}
                    onChange={(e, newValue: any) => {
                      handleChangeMetadataField(newValue?.templateName || '', newValue?.name || '', index);
                    }}
                    renderOption={(prop, option: any) => (

                      <MenuItem key={option?.fieldName} value={option?.fieldName} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} {...prop}>
                        {option?.fieldName}

                      </MenuItem>
                    )}
                    sx={{
                      '& .MuiAutocomplete-inputRoot': {
                        paddingRight: '20px !important'
                      },
                      '& .MuiInputBase-root .MuiOutlinedInput-input': {
                        height: '24px !important',
                        minHeight: '24px !important'
                      },
                    }}
                    ListboxProps={
                      {
                        style: {
                          maxHeight: '200px',
                        }
                      }
                    }
                    renderInput={(params) => (
                      <SdInput
                        {...params}
                        name="metadataField"
                        variant="outlined"
                        placeholder="Select Metadata Fields"
                      />
                    )}
                  />
                </Box>
              </Box>
            )

            : (
              <SdSelect
                name="functionType"
                placeholder="Select Function Type"
                value={currField?.functionType || ''}
                onChange={(e) => handleChangeFunctionType(e.target.name, e.target.value, index)}
                width="100%"
              >
                {renderMenuItems()}

              </SdSelect>
            )
        }
      </Box>
    </Box>
  );
};

export default SdCalculatedFields;

SdCalculatedFields.propTypes = {
  operatorsList: PropTypes.any,
  formulaTypes: PropTypes.any,
  projectList: PropTypes.any,
  metadataFieldsList: PropTypes.any,
  index: PropTypes.number,
  currField: PropTypes.any,
  handleChangeFormulaType: PropTypes.func,
  handleChangeProjectName: PropTypes.func,
  handleChangeFunctionType: PropTypes.func,
  handleChangeMetadataField: PropTypes.func,
  functionTypes: PropTypes.any,
  getMetadataFields: PropTypes.any,
  handleChangeOperator: PropTypes.func,
  operators: PropTypes.array,
  handleRemoveField: PropTypes.func,
  firstCalculatedField: PropTypes.any
};
