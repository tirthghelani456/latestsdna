/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from 'react';
import {
  Box,
  FormControl,
  FormControlLabel,
  FormGroup,
  Slide,
  easing,
  Zoom,
  Typography,
  MenuItem,
  Autocomplete,
  InputAdornment,
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Checkbox, Grid, IconButton, Radio, RadioGroup, Select } from '@mui/material';
import AvTimerIcon from '@mui/icons-material/AvTimer';
import { projectApi } from 'src/api/project';
import { TimecodeDialog } from 'src/shared/components/timecode-dialog';

import { DateField } from 'src/components/date-field';
import moment from 'moment';
import { isConstructorDeclaration } from 'typescript';
import { ConfirmationDialog } from '../../components/confirmation-dialog';
import { fieldIcons, fieldTypes } from '../utils/metadataFields';
import { CustomYup } from '../utils/custom-yup';
import { ColorLabel } from './colorLabel';

function TransitionSlide(props) {
  return <Slide easing={{ enter: easing.sharp, exit: easing.easeOut }} direction="left" {...props} />;
}
function TransitionZoom(props) {
  return <Zoom style={{ transformOrigin: 'bottom right' }} timeout="1" {...props} />;
}

const getUniqueId = () => Date.now().toString(36);

const blankColorTag = {
  label: '',
  colorCode: '#FF0000'
};

const switchMenuItems = ['Disabled', 'Enabled'];
const likeMenuItems = ['None', 'Like', 'Dislike'];

export const AddFieldDialog = ({ open = false, setAddFieldDialog, selectedFieldType = '', addNewField, editData, existNames = [] }) => {
  const [isAddTimecodeOpen, setIsAddTimeCodeOpen] = useState(false);
  const [currencyList, setCurrencyList] = useState([]);
  const [colorTags, setColorTags] = useState(editData?.colorLabels ? [...editData?.colorLabels] : [blankColorTag]);
  const [csvArray, setCsvArray] = useState([]);

  const getFieldType = () => {
    if (['dropdown', 'radioButton'].includes(editData?.fieldType || selectedFieldType)) return editData?.fieldType || selectedFieldType;
    return null;
  };
  // const getFormatedText = (e) => e && `${e.trim().charAt(0).toUpperCase()}${e.trim().slice(1).toLowerCase()}`;

  const formatePicklistValues = (val = '') => {
    const pickListString = val.split(',').map((e) => e);
    const newArr = [];
    pickListString.forEach((itm) => {
      if (!newArr.includes(itm)) {
        itm && newArr.push(itm);
      }
    });
    return newArr;
  };
  const getInitialValue = (fieldType) => {
    if (fieldType === 'like') return 'None';
    if (fieldType === 'switch') return 'Disabled';
    return '';
  };

  const getInitialValueFormik = (type) => {
    if (['checkBox', 'keyword'].includes(type)) {
      if (Array.isArray(editData?.defaultValue)) return editData?.defaultValue.join(', ');
      if (!editData?.defaultValue) return '';
    }

    // if (!['Keyword'].includes(type)) return editData?.defaultValue;
    return editData?.defaultValue;
  };

  const { values, handleChange, touched, handleBlur, handleSubmit, errors, setFieldValue, resetForm } = useFormik({
    initialValues: {
      fieldType: editData?.fieldType || selectedFieldType,
      name: editData?.name || '',
      defaultValue: editData?.name ? getInitialValueFormik(editData?.fieldType) : getInitialValue(selectedFieldType),
      maxValue: editData?.maxValue || '',
      required: (editData?.name && (editData?.required === true ? 'Mandatory' : 'Optional')) || (selectedFieldType === 'like' ? 'Optional' : 'Mandatory'),
      editable: editData?.name ? editData?.editable : true,
      pickList: editData?.pickList?.join(', ') || '',
      currency: editData?.currency || '',
      linkText: editData?.linkText || '',
      disabledValue: editData?.disabledValue || '',
      enabledValue: editData?.enabledValue || '',

    },
    validationSchema: Yup.object().shape({

      name: CustomYup.stringReq.lowercase().notOneOf([...existNames?.filter((itm) => itm !== editData?.name?.toLowerCase())], 'Name already exists'),
      defaultValue: ['date', 'currency', 'timeCode', 'number', 'URL', 'dropdown', 'radioButton', 'string', 'checkBox']?.includes(editData?.fieldType || selectedFieldType)
        ? CustomYup.string.when('editable', {
          is: false,
          then: CustomYup.stringReq.nullable(),
          otherwise: CustomYup.string.nullable()
        }) : CustomYup.string?.nullable(),
      maxValue: CustomYup.string,
      pickList: (['checkBox', 'dropdown', 'radioButton', 'keyword'].includes(editData?.fieldType || selectedFieldType))
        ? (['keyword']?.includes(editData?.fieldType || selectedFieldType)
          ? CustomYup.string.when('editable', {
            is: false,
            then: CustomYup.stringReq,
            otherwise: CustomYup.string
          }) : CustomYup.stringReq) : CustomYup.string,
      currency: CustomYup.string.when('fieldType', {
        is: 'currency',
        then: CustomYup.stringReq,
        otherwise: CustomYup.string
      }),
      disabledValue: CustomYup.string,
      enabledValue: CustomYup.string,
      linkText: CustomYup.string
    }),
    enableReinitialize: true,
    validate: () => {
      const errors: any = {};
      let isValidate = true;
      if (values.fieldType === 'checkBox') {
        if (values.defaultValue.length > 0) {
          if (isValidate) {
            values.defaultValue.split(',').forEach((e) => {
              if (!values.pickList.split(',').map((e1: any) => e1.trim().toLowerCase()).includes(e.trim().toLowerCase())) {
                isValidate = false;
              }
            });
          }
          if (!isValidate) {
            errors.defaultValue = 'Default value must be one of the value from values';
          } else {
            delete errors.defaultValue;
          }
        }
      } else if (['dropdown', 'radioBtton']?.includes(values.fieldType)) {
        if (values?.defaultValue?.length > 0 && ![...csvArray]?.includes(values?.defaultValue?.toLowerCase())) {
          errors.defaultValue = 'Default value must be one of the value from values';
        } else {
          delete errors.defaultValue;
        }
      }
      return errors;
    },
    onSubmit: async () => {
      const getDefaultValue = (fieldType) => {
        let defValue = '';
        if (['switch', 'like'].includes(fieldType)) {
          defValue = values.defaultValue;
        } else if (['checkBox'].includes(fieldType)) {
          if (!values.defaultValue[0]) {
            defValue = null;
          } else {
            defValue = values.defaultValue.split(',').map((e) => e);
          }
        } else if (['number', 'currency', 'timeCode'].includes(fieldType)) {
          defValue = values.defaultValue;
        } else if (['keyword'].includes(fieldType)) {
          defValue = values.pickList?.length ? values.pickList.split(',').map((e) => e) : null;
        } else if (['date'].includes(fieldType)) {
          defValue = values.defaultValue;
        } else {
          defValue = values.defaultValue;
        }
        return defValue;
      };

      const payload: any = {
        id: editData?.name ? editData?.id : getUniqueId(),
        fieldType: values.fieldType,
        name: values.name,
        pickList: !values.pickList ? null : formatePicklistValues(values.pickList),
        maxValue: !values.maxValue ? 0 : values.maxValue,
        required: values.required === 'Mandatory',
        editable: !!values.editable,
        defaultValue: !getDefaultValue(values.fieldType) ? values.fieldType === 'colorLabel' ? [] : null : getDefaultValue(values.fieldType),
        ...(values.fieldType === 'currency' && { currency: values.currency }),
        ...(values.fieldType === 'switch' && { disabledValue: !values.disabledValue ? null : values.disabledValue }),
        ...(values.fieldType === 'switch' && { enabledValue: !values.enabledValue ? null : values.enabledValue }),
        ...(values.fieldType === 'URL' && { linkText: !values.linkText ? null : values.linkText }),

      };
      if (payload.fieldType === 'colorLabel') {
        payload.colorLabels = colorTags;
      }
      if (payload.fieldType === 'like') {
        payload.pickList = ['None', 'Like', 'Dislike'];
      }

      !['checkBox', 'dropdown', 'radioButton', 'keyword'].includes(values?.fieldType) && delete payload.pickList;
      values?.fieldType !== 'string' && delete payload.maxValue;
      // !payload.defaultValue && delete payload.defaultValue;

      if (values?.fieldType === 'colorLabel' && (!colorTags.some((color) => color.label === '') && !colorTags.some((color) => color.label.length > 32))) {
        addNewField(payload, editData?.name && true);
        resetForm();
        setAddFieldDialog(false);
      } else if (values?.fieldType !== 'colorLabel') {
        addNewField(payload, editData?.name && true);
        resetForm();
        setAddFieldDialog(false);
      }
    }
  });

  useEffect(() => {
    values?.pickList?.length > 0 && setCsvArray(values?.pickList?.split(',').map((e) => e.trim().toLowerCase()));
  }, [values.pickList]);

  const handleCurrencyData = async () => {
    try {
      const result = await projectApi.getCurrencyList();
      if (result?.length) {
        const details = result?.map((e, i) => ({ currency: `${e?.currency} - (${e?.currencyCode})`, symbol: e?.symbol }));
        setCurrencyList(details);
      }
    } catch (err) {
      console.error(err.message);
      setCurrencyList([]);
    }
  };

  useEffect(() => {
    if (values.fieldType === 'currency') { handleCurrencyData(); }
  }, [values.fieldType]);

  const handleTimecode = (timecode) => {
    setFieldValue('defaultValue', timecode || '');
    setIsAddTimeCodeOpen(false);
  };

  return (
    <>
      <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
        TransitionComponent={TransitionZoom}
        message=""
        onCancel={() => {
          setAddFieldDialog(false);
          resetForm({});
        }}
        onConfirm={handleSubmit}
        open={open}
        cancelText="Cancel"
        confirmText={`${editData?.name ? 'Update' : 'Add'} Field`}
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        extensionField={(
          <Box sx={{ width: '100%' }}>
            <Box display="flex" alignContent="center" gap="15px">
              {fieldIcons(values.fieldType)}
              <Typography>
                {`${editData?.name ? 'Edit' : 'Add'} a ${fieldTypes[values.fieldType]} Field`}
              </Typography>
            </Box>
            <Box>
              <Box>
                <FormGroup
                  sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}
                >
                  {/* {/ NAME /} */}
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Name"
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl sx={{ flexGrow: 1, ml: '74px' }} variant="outlined">
                          <SdInput
                            name="name"
                            value={values.name}
                            placeholder="Enter field name"
                            variant="outlined"
                            onChange={handleChange}
                            size="small"
                            error={touched.name && !!errors.name}
                            helperText={touched.name && errors.name}
                          />
                        </FormControl>
                      )}
                    />
                  </Box>

                  {/* {/ Currency /} */}
                  {
                    values.fieldType === 'currency' && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <FormControlLabel
                          label="Currency"
                          labelPlacement="start"
                          sx={{
                            ml: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexDirection: 'row-reverse',
                          }}
                          control={(
                            <FormControl sx={{ flexGrow: 1, ml: '50px' }} variant="outlined">
                              <Autocomplete
                                options={currencyList}
                                getOptionLabel={(option: any) => (option?.currency ? option?.currency : option)}
                                isOptionEqualToValue={(option: any, value) => option?.currency === value}
                                value={values?.currency || null}
                                onChange={(e, newValue: any) => {
                                  // const temp = currencyList?.find((ele) => ele?.currency === newValue?.currency)?.currency;
                                  const newName = newValue?.currency || '';
                                  setFieldValue('currency', newName);
                                }}
                                renderOption={(props, option: any) => (
                                  <MenuItem key={option?._id} value={option?.currency} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} {...props}>
                                    {option?.currency}
                                    <span style={{ color: '#FFB400', fontSize: '14px', fontWeight: 400 }}>{option?.symbol}</span>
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
                                renderInput={(params) => (
                                  <SdInput
                                    {...params}
                                    name="currency"
                                    variant="outlined"
                                    placeholder="Select currency from the list"
                                    InputProps={{
                                      ...params.InputProps,
                                      endAdornment: (
                                        <InputAdornment position="end">
                                          <span style={{ color: '#FFB400', fontSize: '14px', fontWeight: 400 }}>
                                            {currencyList?.find((ele) => ele?.currency === values?.currency)?.symbol || ''}
                                          </span>
                                        </InputAdornment>
                                      )
                                    }}
                                    error={Boolean(touched.currency && errors.currency)}
                                    helperText={touched.currency && errors.currency}
                                  />
                                )}
                              />
                            </FormControl>
                          )}
                        />
                      </Box>
                    )
                  }

                  {/* URL Link Text  */}
                  {
                    ['URL'].includes(values.fieldType) && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <FormControlLabel
                          label="Link Text"
                          labelPlacement="start"
                          sx={{
                            ml: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexDirection: 'row-reverse',
                          }}
                          control={(
                            <FormControl sx={{ flexGrow: 1, ml: '52px' }} variant="outlined">
                              <SdInput
                                name="linkText"
                                value={values.linkText}
                                placeholder="Enter a display text for the URL"
                                variant="outlined"
                                onChange={handleChange}
                                // error={Boolean(touched.linkText && errors.linkText)}
                                // helperText={touched.linkText && errors.linkText}
                                size="small"
                                autoFocus={false}
                              />
                            </FormControl>
                          )}
                        />
                      </Box>
                    )
                  }

                  {/* {/ Value /} */}
                  {['checkBox', 'dropdown', 'radioButton', 'keyword'].includes(values.fieldType) && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        width: '100%',
                      }}
                    >
                      <FormControlLabel
                        label="Value"
                        labelPlacement="start"
                        sx={{
                          ml: 0,
                          whiteSpace: 'nowrap',
                          width: '100%',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexDirection: 'row-reverse',
                        }}
                        control={(
                          <FormControl sx={{ flexGrow: 1, ml: '78px' }} variant="outlined">
                            <SdInput
                              name="pickList"
                              value={values?.pickList}
                              placeholder="Enter comma separated values"
                              // InputProps={{ readOnly: values.fieldType === 'Like' && true }}
                              variant="outlined"
                              onChange={handleChange}
                              error={Boolean(touched.pickList && errors.pickList)}
                              helperText={touched.pickList && errors.pickList}
                              size="small"
                              autoFocus={false}
                            />
                          </FormControl>
                        )}
                      />
                    </Box>
                  )}

                  {/* {/ Default Value /} */}
                  {
                    !['like', 'colorLabel', 'keyword', 'switch'].includes(values.fieldType) && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <FormControlLabel
                          label={values.fieldType === 'URL' ? 'URL' : 'Default Value'}
                          labelPlacement="start"
                          sx={{
                            ml: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexDirection: 'row-reverse',
                          }}
                          control={(
                            <FormControl sx={{ flexGrow: 1, ml: values.fieldType === 'URL' ? '84px' : '24px' }} variant="outlined">
                              {values.fieldType === 'date' ? (
                                <DateField
                                  name="defaultValue"
                                  error={Boolean(touched.defaultValue && errors.defaultValue)}
                                  fullWidth
                                  helperText={touched.defaultValue && errors.defaultValue}
                                  onChange={(date) => setFieldValue('defaultValue', date.toISOString())}
                                  value={moment(values?.defaultValue).format('YYYY/MM/DD')}
                                />
                              ) : (
                                <SdInput
                                  name="defaultValue"
                                  value={values.defaultValue}
                                  type={['number', 'currency'].includes(values.fieldType) && 'number'}
                                  placeholder={values.fieldType === 'URL' ? 'Enter the destination URL' : 'Enter your default value'}
                                  variant="outlined"
                                  onChange={handleChange}
                                  onKeyDown={(e) => {
                                    if (values.fieldType === 'timeCode') {
                                      e.preventDefault();
                                    }
                                  }}
                                  sx={['number', 'currency'].includes(values.fieldType) && {
                                    '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { display: 'none' },
                                    '& input[type=number]': { MozAppearance: 'textfield' },
                                  }}
                                  size="small"
                                  error={touched.defaultValue && !!errors.defaultValue}
                                  helperText={touched.defaultValue && errors.defaultValue}
                                  InputProps={{
                                    endAdornment:
                                  <>
                                    {
                                          values.fieldType === 'timeCode' && (
                                            <IconButton onClick={() => setIsAddTimeCodeOpen(true)}>
                                              <AvTimerIcon color="disabled" />
                                            </IconButton>
                                          )
                                        }
                                  </>
                                  }}
                                  autoFocus={false}
                                />
                              )}
                            </FormControl>
                          )}
                        />
                      </Box>
                    )
                  }
                  {/* Switch Disabled Text  */}
                  {
                    ['switch'].includes(values.fieldType) && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <FormControlLabel
                          label="Disabled Text"
                          labelPlacement="start"
                          sx={{
                            ml: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexDirection: 'row-reverse',
                          }}
                          control={(
                            <FormControl sx={{ flexGrow: 1, ml: '22px' }} variant="outlined">
                              <SdInput
                                name="disabledValue"
                                value={values.fieldType === 'like' ? 'Like, Dislike' : values.disabledValue}
                                placeholder="Enter a label for disabled mode"
                                // InputProps={{ readOnly: values.fieldType === 'Like' && true }}
                                variant="outlined"
                                onChange={handleChange}
                                error={Boolean(touched.disabledValue && errors.disabledValue)}
                                helperText={touched.disabledValue && errors.disabledValue}
                                size="small"
                                autoFocus={false}
                              />
                            </FormControl>
                          )}
                        />
                      </Box>
                    )
                  }
                  {/* Switch Enabled Text */}
                  {
                    ['switch'].includes(values.fieldType) && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <FormControlLabel
                          label="Enabled Text"
                          labelPlacement="start"
                          sx={{
                            ml: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexDirection: 'row-reverse',
                          }}
                          control={(
                            <FormControl sx={{ flexGrow: 1, ml: '27px' }} variant="outlined">
                              <SdInput
                                name="enabledValue"
                                value={values.enabledValue}
                                placeholder="Enter a label for enabled mode"
                                // InputProps={{ readOnly: values.fieldType === 'Like' && true }}
                                variant="outlined"
                                onChange={handleChange}
                                error={Boolean(touched.enabledValue && errors.enabledValue)}
                                helperText={touched.enabledValue && errors.enabledValue}
                                size="small"
                                autoFocus={false}
                              />
                            </FormControl>
                          )}
                        />
                      </Box>
                    )
                  }
                  {/* Switch Default Mode */}
                  {
                    ['switch', 'like'].includes(values.fieldType) && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <FormControlLabel
                          label="Default Mode"
                          labelPlacement="start"
                          sx={{
                            ml: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexDirection: 'row-reverse',
                          }}
                          control={(
                            <FormControl sx={{ flexGrow: 1, ml: '25px' }} variant="outlined">
                              <Select
                                size="small"
                                name="defaultValue"
                                value={values.defaultValue}
                                onChange={handleChange}
                                sx={{ width: '100%' }}
                              >
                                {
                                  (values.fieldType === 'like' ? likeMenuItems : switchMenuItems).map((e) => <MenuItem key={e} value={e}>{e}</MenuItem>)
                                }

                              </Select>
                            </FormControl>
                          )}
                        />
                      </Box>
                    )
                  }

                  {/* {/ Max Length /} */}
                  {values.fieldType === 'string' && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        width: '100%',
                      }}
                    >
                      <FormControlLabel
                        label="Max Length"
                        labelPlacement="start"
                        sx={{
                          ml: 0,
                          whiteSpace: 'nowrap',
                          width: '100%',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexDirection: 'row-reverse',
                        }}
                        control={(
                          <FormControl sx={{ flexGrow: 1, ml: '33px' }} variant="outlined">
                            <SdInput
                              name="maxValue"
                              value={values.maxValue}
                              placeholder="Enter a number"
                              variant="outlined"
                              onChange={handleChange}
                              type="number"
                              // error={touched.maxLength && !!errors.maxLength}
                              // helperText={touched.maxLength && errors.maxLength}
                              size="small"
                              sx={{
                                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button':
                                {
                                  display: 'none',
                                },
                                '& input[type=number]': {
                                  MozAppearance: 'textfield',
                                },
                              }}
                              autoFocus={false}
                            />
                          </FormControl>
                        )}
                      />
                    </Box>
                  )}

                  {/* Color Label Picker  */}
                  {
                    values.fieldType === 'colorLabel' && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          width: '100%',
                        }}
                      >
                        <FormControlLabel
                          label="Label(s)"
                          labelPlacement="start"
                          sx={{
                            ml: 0,
                            whiteSpace: 'nowrap',
                            width: '100%',
                            cursor: 'default',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            flexDirection: 'row-reverse',
                          }}
                          control={(
                            <FormControl
                              sx={{
                                flexGrow: 1,
                                ml: '60px',
                                maxHeight: '300px',
                                height: '100%'
                              }} variant="outlined"
                            >
                              <ColorLabel
                                colorTags={colorTags}
                                setColorTags={setColorTags}
                              />
                            </FormControl>
                          )}
                        />
                      </Box>
                    )
                  }

                  {/* {/ Required /} */}
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <FormControlLabel
                      label="Required"
                      labelPlacement="start"
                      sx={{
                        ml: 0,
                        whiteSpace: 'nowrap',
                        width: '100%',
                        alignItems: 'center',
                        flexDirection: 'row-reverse',
                      }}
                      control={(
                        <FormControl sx={{ flexGrow: 1, ml: '52px' }} variant="outlined">

                          <RadioGroup
                            name="required"
                            onBlur={handleBlur}
                            onChange={handleChange}
                            value={values.required}
                          >
                            <Grid container direction="row" spacing={0}>
                              <Grid item xs={6} md={6}>
                                <FormControlLabel
                                  label="Mandatory" value="Mandatory" sx={{ fontWeight: '300' }}
                                  control={(<Radio />)}
                                />
                                <FormControlLabel
                                  label="Optional" value="Optional" sx={{ fontWeight: '300' }}
                                  control={(<Radio />)}
                                />
                              </Grid>
                            </Grid>
                          </RadioGroup>
                        </FormControl>
                      )}
                    />
                  </Box>

                  {/* {/ Editable /} */}
                  <Box>
                    <FormControlLabel control={<Checkbox checked={values.editable} onChange={(e) => setFieldValue('editable', e.target.checked)} />} label="Editable field" />
                  </Box>
                </FormGroup>
              </Box>
            </Box>
          </Box>
        )}
      />

      {
        isAddTimecodeOpen
        && (
          <TimecodeDialog
            open={isAddTimecodeOpen}
            onCancel={() => {
              setIsAddTimeCodeOpen(false);
            }}
            onConfirm={handleTimecode}
            editData={(values.fieldType === 'timeCode' && values?.defaultValue) || ''}
            isRequired={!values?.editable}
          />
        )
      }
    </>
  );
};
