/* eslint-disable consistent-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable guard-for-in */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import { Fragment, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputAdornment,
  Radio,
  RadioGroup,
  TextField,
  Tooltip,
  Typography
} from '@material-ui/core';
import SaveIcon from '@mui/icons-material/Save';
import { SdInput } from 'src/shared/components/sd-input';
import { storageNumberKeys } from 'src/shared/utils/analysis-data';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { darkPrimary } from 'src/colors';
import EditIcon from '@mui/icons-material/Edit';
import moment from 'moment';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { convertToBytes } from 'src/shared/utils/commonFunctions';
import { Close, Search } from '@material-ui/icons';
import { ChevronDown } from 'src/icons/chevron-down';
import { X as XIcon } from '../../icons/x';
import type { MetadataFilter } from '../../types/filter';
import { Plus as PlusIcon } from '../../icons/plus';
import { ConfirmationDialog } from '../confirmation-dialog';
import { FilterDialogItem } from './filter-dialog-item';
import { AutocompleteField } from '../autocomplete-field';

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

interface FiltersData {
  operator: FilterOperator;
  property: FilterProperty;
  value: string;
}

interface FilterDialogProps {
  onApply: (data?: any, condition?: any, rowsPerPage?: number, startsFrom?: number, isShowJson?: boolean, tagvalue?: string) => void;
  onClear: () => void;
  onClose: () => void;
  open: boolean;
  operators: FilterOperator[];
  metadataType: FilterProperty[];
  addFilter?: (index: number) => void;
  clearFilters?: () => void;
  filters?: any;
  handleOperatorChange?: (index: number, selectedOperatorValue: string, type: string) => void;
  handlePropertyChange?: (index: number, selectedPropertyValue: string, type: string) => void;
  handleValueChange?: (index: number, selectedValue: string, type: string) => void;
  handleMetaFieldChange?: (index: number, selectedFieldValue: string, type: string) => void;
  removeFilter?: (index: number, type: string) => void;
  analysisType?: string;
  getFilteredData?: () => void;
  setSearchCondition?: (id: any) => void;
  filterDetail?: any;
  // editMode?: any;
  // editData?: any;
  setFilterDetail?: () => void;
  setSavedFilters?: any;
  metadataField?: any;
  repoGuid?: string,
  setReloadList?: (isReload?: boolean) => void;
  existingNames?: any;
  editMode?: boolean;
  setCurrentMode?: (id?: string) => void;
  setChangesSaved?: (id?: boolean) => void;
  currentMode?: string;
  setUpdatedFilterDetails?: (result?: any) => void;
  metaFilters?: any;
  searchCondition?: any;
  setPayload?: (data?: any) => void;
  setMetaFilters?: (data?: any) => void;
  loadingSearchFields?: boolean;
  setActiveFilter?: (data?: any) => void;
  setShowJsonPayload?: (val?: string) => void;
  setFilteredBy?: (id?: string) => void;
  filteredBy: string;
  setSearchText?: (id?: string) => void;
  searchText: string;
  setShowData: (id?: string) => void;
}

export const FilterDialog: FC<FilterDialogProps> = (props) => {
  const { open, onClose, operators, metadataType, onApply, onClear, addFilter,
    clearFilters,
    filters,
    // editData,
    // editMode,
    handleOperatorChange,
    handlePropertyChange,
    handleValueChange,
    setFilterDetail,
    removeFilter,
    getFilteredData,
    setSearchCondition,
    analysisType,
    setSavedFilters,
    filterDetail,
    metadataField,
    handleMetaFieldChange,
    repoGuid, setReloadList, existingNames, editMode, setCurrentMode, setChangesSaved, currentMode, setUpdatedFilterDetails, metaFilters, searchCondition, setPayload, setMetaFilters, loadingSearchFields, setActiveFilter, setShowJsonPayload, filteredBy, setFilteredBy, searchText, setSearchText, setShowData, ...other } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  // const parsedFilters = JSON.parse(localStorage.getItem('filters'));
  // const [selCondition, setSelCondition] = useState(parsedFilters?.storageFilterCondition || 'and');
  const [selCondition, setSelCondition] = useState(searchCondition[currentMode] || 'and');

  const [saveFilterDialog, setSaveFilterDialog] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [description, setDescription] = useState('');
  const [isEditIcon, setEditIcon] = useState(false);
  const [isEditing, setEditing] = useState(false);
  const [titleName, setTitleName] = useState('');
  const [titleDesc, setTitleDesc] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [openDropDown, setOpenDropDown] = useState(false);
  const [tagList, setTagList] = useState(null);

  const justSelected = useRef(false);

  const filteredOptions = tagList?.filter((option) => option?.toLowerCase()?.includes(inputValue?.toLowerCase())) || [];
  // useEffect(() => {
  //   setSearchCondition(selCondition);
  //   // const updatedFilter = { ...parsedFilters, storageFilterCondition: selCondition };
  //   // localStorage.setItem('filters', JSON.stringify(updatedFilter));
  // }, [selCondition]);

  useEffect(() => {
    if (currentMode !== 'add') {
      setSelCondition(searchCondition[currentMode]);
    } else {
      setSelCondition('and');
    }
  }, [searchCondition]);

  const operatorsKey = {
    equal: 'eq',
    notEqual: 'ne',
    contains: 'contains',
    notContains: 'notContains',
    startsWith: 'startsWith',
    endsWith: 'endsWith',
    greaterThan: 'gt',
    lessThan: 'lt',
    isAfter: 'gt',
    isBefore: 'lt',
    success: '',
    warning: '',
    failed: '',
    disabledStatus: '',
    neverStarted: '',
    true: true,
    false: false,
    newest: 'newest',
    oldest: 'oldest',
    highest: 'highest',
    lowest: 'lowest'
  };

  const secondaryOperatorList = [
    {
      label: 'newest',
      typesAccepted: ['date'],
      value: 'newest'
    },
    {
      label: 'oldest',
      typesAccepted: ['date'],
      value: 'oldest'
    },
    {
      label: 'highest',
      typesAccepted: ['number', 'currency'],
      value: 'highest'
    },
    {
      label: 'lowest',
      typesAccepted: ['number', 'currency'],
      value: 'lowest'
    }
  ];

  const handleFiltersClear = (): void => {
    clearFilters();
    // onClear?.();
  };

  const checkForVal = (dataType, value, operator, isApply = false) => {
    if (dataType === 'date' && ['hours', 'minutes', 'days'].includes(value?.split(' ')[1]) && isApply) {
      let timeVal: any = '';
      if (operator === 'isAfter') {
        timeVal = moment().add(value?.split(' ')[0], value?.split(' ')[1]);
      } if (operator === 'isBefore') {
        timeVal = moment().subtract(value?.split(' ')[0], value?.split(' ')[1]);
      }
      return moment(timeVal?._d).format('YYYY/MM/DD hh:mm a');
    } if (dataType === 'number') {
      return +value;
    }
    return value;
  };

  const createApiPayload = (isApply = false) => {
    if (filteredBy === 'filters') {
      const payload = filters?.filter?.reduce((prev, next) => {
        const obj = { ...prev };
        !['highest', 'lowest', 'newest', 'oldest'].includes(next?.value)
        && (obj[next.field.name] = obj[next.field.name] ? [...obj[next.field.name], next] : [next]);
        return obj;
      }, {});

      const temp = filters?.filter?.map((e, i) => ['userDefinedMetadata', 'application'].includes(e?.property?.name)
    // && !['highest', 'lowest', 'newest', 'oldest'].includes(e?.value)
    && {
      name: e?.field?.name,
      value: checkForVal(e?.field?.dataType, e?.value, e?.operator?.value, isApply),
      condition: operatorsKey[e?.operator?.value],
      fieldtype: e?.field?.dataType,
      templateName: e?.field?.templateName,
      templateType: e?.field?.templateType
    })?.filter((e) => e);

      const metadataMinMaxFilter = ['userDefinedMetadata', 'application'].includes(metaFilters[0]?.property?.name)
    && ['highest', 'lowest', 'newest', 'oldest'].includes(metaFilters[0]?.value)
    && metaFilters[0]?.value?.length && {
        name: metaFilters[0]?.field?.name,
        filter: metaFilters[0]?.value
      };

      const actionsMinMaxFilter = !['userDefinedMetadata', 'application'].includes(metaFilters[0]?.property?.name)
    && ['highest', 'lowest', 'newest', 'oldest'].includes(metaFilters[0]?.value)
    && metaFilters[0]?.value?.length && {
        name: metaFilters[0]?.field?.name,
        filter: metaFilters[0]?.value
      };

      let filterParams = {};
      Object.entries(payload).forEach((e: any) => {
        const objKey = e[0];
        let objValues = [];
        objValues = [...e[1]];
        let tempObj = {};

        const getKeyValue = (obj) => {
          if (obj?.field?.dataType === 'date') { const data = checkForVal(obj?.field?.dataType, obj?.value, obj?.operator?.value, isApply); return data; }
          if (obj?.field?.dataType === 'number' && !(obj?.property?.name === 'nativeMetadata' && obj?.field?.name?.toLowerCase()?.includes('size'))) { return +obj?.value; }
          if (obj.operator.value === 'isPresent') return true;
          if (obj.operator.value === 'isBlank') return false;
          return obj?.value;
        };
        objValues.forEach((obj) => {
          tempObj = {
            ...tempObj,
            [operatorsKey[obj.operator.value]]: (obj?.property?.name === 'nativeMetadata' && obj?.field?.name?.toLowerCase()?.includes('size')) && isApply ? convertToBytes(obj?.value) : getKeyValue(obj),
          };
        });

        filterParams = {
          ...filterParams,
          ...(objValues?.some((ele) => !['userDefinedMetadata', 'application']?.includes(ele?.property?.name)) && {
            [objKey]: tempObj,
          }),
          ...(objValues?.some((ele) => ['userDefinedMetadata', 'application']?.includes(ele?.property?.name)) && {
            metadata: temp
          }),
        };
      });

      filterParams = {
        ...filterParams,
        ...(metadataMinMaxFilter?.name?.length && {
          metadataMinMaxFilter
        }),
        ...(actionsMinMaxFilter?.name?.length && {
          actionsMinMaxFilter
        })
      };
      delete filterParams[''];
      return filterParams;
    } return searchText;
  };

  const saveNewFilter = async () => {
    const filteredData = {
      repoGuid,
      name: filterName,
      searchType: 'advance',
      searchedData: {
        repoGuid,
        conditionType: selCondition,
        query: {
          ...createApiPayload(false)
        }
      },
      description
    };

    try {
      const result = await projectApi.saveSearchList(filteredData);
      setReloadList(true);
      handleToastOpen({
        status: true,
        message: result?.message
      });
      setSaveFilterDialog(false);
      setCurrentMode('active');
      setReloadList(true);
      setPayload({ filterName: result?.savedSearch?.name, id: result?.savedSearch?._id, description: result?.savedSearch?.description });
      setMetaFilters(metaFilters);
      setActiveFilter({ filterName: result?.savedSearch?.name, id: result?.savedSearch?._id, description: result?.savedSearch?.description, filter: [...(filters?.filter?.length > 0 ? filters?.filter : []), ...(metaFilters[0]?.value?.length > 0 ? metaFilters : [])] });
      setSearchCondition({ ...searchCondition, active: filteredData?.searchedData?.conditionType });
      setFilterName('');
      setDescription('');
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const applyFilter = async () => {
    try {
      setCurrentMode('active');
      onApply(createApiPayload(true), selCondition, undefined, 0);
      setSaveFilterDialog(false);
      if (filteredBy === 'filters') {
        setSearchCondition({ ...searchCondition, active: selCondition });
      }
      onClose();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const updateFilter = async () => {
    try {
      const filteredData = {
        repoGuid,
        name: filterName?.length > 0 ? filterName : filters?.filterName,
        searchType: 'advance',
        searchedData: {
          repoGuid,
          conditionType: selCondition,
          query: {
            ...createApiPayload(false)
          }
        },
        description: description?.length > 0 ? description : filters?.description
      };
      const result = await projectApi.updateSearchDetail(filters.id, filteredData);
      handleToastOpen({
        status: true,
        message: result?.message
      });
      setTitleName(filteredData?.name);
      setTitleDesc(filteredData?.description);
      if (saveFilterDialog) {
        setSaveFilterDialog(false);
      } else {
        onClose();
      }
      setUpdatedFilterDetails({ filterName: filteredData?.name, description: filteredData?.description });
      setSearchCondition({ ...searchCondition, [currentMode]: filteredData?.searchedData?.conditionType });
      (currentMode !== 'add') && setReloadList(true);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
      setFilterName(filters?.filterName);
      setDescription(filters?.description);
    }
  };

  useEffect(() => {
    // setFilterName(filters?.filterName);
    setTitleDesc(filters?.description);
    setTitleName(filters?.filterName);
  }, [filters?.filterName, filters?.description, filters]);

  useEffect(() => {
    (async () => {
      setTagList(null);
      try {
        const tags = await projectApi.getActionsTag();
        setTagList([...tags?.result]);
      } catch (err) {
        setTagList([]);
        console.error(err);
      }
    })();
  }, []);

  useEffect(() => {
    if (justSelected.current) {
      setOpenDropDown(false);
      return;
    }

    if (inputValue !== '' && filteredOptions?.length > 0) {
      // setOpenDropDown(true);
    } else {
      setOpenDropDown(false);
    }
  }, [inputValue, filteredOptions]);

  return (
    <>
      <Toast />
      <Dialog
        maxWidth="lg"
        onClose={() => {
          onClose();
          setChangesSaved(false);
        }}
        open={open}
        PaperProps={{
          sx: {
            // maxWidth: 980,
            width: '100%'
          }
        }}
        {...other}
      >
        <DialogTitle
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            display: 'flex'
          }}
        >
          <Box display="flex" alignItems="center">
            <Box
              sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}
              onMouseEnter={() => filters?.filterName?.length > 0 && setEditIcon(true)}
              onMouseLeave={() => setEditIcon(false)}
            >
              <Tooltip title={(titleName?.length > 0 && currentMode !== 'add') ? titleDesc : ''}>
                <Typography
                  color="textPrimary"
                  variant="h5"
                  sx={{ mr: '40px', display: 'flex', alignItems: 'center' }}
                >
                  {(titleName?.length > 0 && currentMode !== 'add') ? titleName : 'Create Advanced Search'}
                </Typography>
              </Tooltip>
              {(titleName?.length > 0 && currentMode !== 'add' && isEditIcon) && <IconButton sx={{ position: 'absolute' }} onClick={() => { setSaveFilterDialog(true); setFilterName(titleName); setDescription(titleDesc); setEditing(true); }}><EditIcon color="primary" /></IconButton>}
            </Box>
            {/* {currentMode === 'add' && ( */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mr: '60px' }}>
              <Box sx={{ display: 'flex', mr: '30px' }} fontSize={14} fontWeight={500} lineHeight="24.5px">
                {' '}
                Filtered By:
                {' '}
              </Box>
              <RadioGroup
                name="filterby"
                value={filteredBy}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilteredBy(e?.target?.value)}
              >
                <Grid container direction="row" spacing={0}>
                  <Grid item xs={6} md={6} sx={{ display: 'flex' }}>
                    <FormControlLabel
                      label="Filters" value="filters" sx={{ fontWeight: '300' }}
                      control={(<Radio />)}
                    />
                    <FormControlLabel
                      label="Tag" value="tag" sx={{ fontWeight: '300' }}
                      control={(<Radio />)}
                    />
                  </Grid>
                </Grid>
              </RadioGroup>
            </Box>
            {/* // )} */}
            {filteredBy === 'filters' && (
            <Box sx={{ display: 'flex' }}>
              <Button
                size="small"
                startIcon={<SaveIcon />}
                variant="outlined"
                disabled={(filters?.filter?.every((e) => e.value === '' || (e?.field?.dataType === 'date' && +e?.value?.split(' ')[0] === 0)) && metaFilters[0]?.value === '')
                || (metaFilters[0]?.property?.name?.length > 0 && !metaFilters[0]?.value?.length)
                || (filters?.filter[0]?.property?.name?.length > 0 && !filters?.filter[0]?.value?.toString()?.length)
                || (filters?.filter?.length > 1 && filters?.filter?.some((e) => e?.value === ''))}
                onClick={() => {
                  if (filters?.filter?.every((e) => e?.value !== '') || (metaFilters[0]?.property?.name?.length > 0 && metaFilters[0]?.value?.length > 0)) {
                    setSaveFilterDialog(true); setEditing(false); setFilterName(''); setDescription('');
                  }
                }}
              >
                Save as Search View
              </Button>
            </Box>
            )}
          </Box>
          <Box display="flex">
            <IconButton
              onClick={onClose}
              size="small"
            >
              <XIcon
                fontSize="small"
                sx={{ color: 'text.primary' }}
              />
            </IconButton>
          </Box>

        </DialogTitle>
        <DialogContent>
          {/* {filters?.filter?.length > 0 && ( */}
          <Box border="2px solid rgba(255,255,255,0.2)" borderRadius="5px" margin="10px" padding="20px">
            {filteredBy === 'filters' && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography sx={{ color: '#7B61FF', paddingBottom: '15px' }}>Primary Search</Typography>
              <Box display="flex">
                <Box display="flex" marginRight="10px">
                  <Button size="small" onClick={() => setSelCondition('and')} variant={selCondition === 'and' ? 'contained' : 'outlined'}>AND</Button>
                  <Button size="small" onClick={() => setSelCondition('or')} variant={selCondition === 'or' ? 'contained' : 'outlined'}>OR</Button>
                </Box>
              </Box>
            </Box>
            )}

            {filteredBy === 'tag' && (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                  {/* <SdInput
                    placeholder="Search..."
                    variant="outlined"
                    value={searchText}
                    onChange={(e) => { if (e?.target?.value?.length > 0) { setSearchText(e?.target?.value); } else { setSearchText(''); } }}
                  // onKeyDown={(e: any) => { if (e.key === 'Enter' && e?.target?.value?.length); }}
                    width="50%"
                    InputProps={{
                      endAdornment: (
                        <>
                          {searchText?.length > 0 && (
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <IconButton size="medium" onClick={() => { setSearchText(''); }} sx={{ p: '0px 8px' }}>
                              <Close sx={{ color: 'gray' }} />
                            </IconButton>
                          </Box>
                          )}
                        </>
                      ),
                    }}
                  /> */}
                  <Autocomplete
                    size="small"
                    freeSolo
                    options={tagList}
                    inputValue={inputValue}
                    value={searchText}
                    onInputChange={(event, newInputValue, reason) => {
                      setInputValue(newInputValue);
                      if (reason === 'input') {
                        setSearchText(newInputValue);
                      }
                      if (justSelected.current) {
                        setTimeout(() => {
                          justSelected.current = false;
                        }, 0);
                      }
                    }}
                    onChange={(event, newValue, reason) => {
                      setSearchText(newValue);
                      justSelected.current = true;
                      setOpenDropDown(false);
                    }}
                    open={openDropDown}
                    onOpen={() => {
                      if (!justSelected.current && filteredOptions?.length > 0) {
                        setOpenDropDown(true);
                      }
                    }}
                    onClose={() => {
                      setOpenDropDown(false);
                      justSelected.current = false;
                    }}
                    ListboxProps={{
                      style: { maxHeight: 300 },
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params} placeholder="Search..." size="small" variant="outlined"
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            tagList === null && (
                              <IconButton sx={{ p: 0 }}>
                                <CircularProgress size={20} color="primary" />
                              </IconButton>
                            )
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            minHeight: 30,
                            height: '40px',
                            '& .MuiOutlinedInput-input, & .MuiOutlinedInput-input.MuiSelect-select': {
                              minHeight: 28,
                              height: 18,
                            },
                          },
                        }}
                      />
                    )}
                    style={{ width: '50%' }}
                  />
                </Box>
              </>
            )}

            {filteredBy === 'filters' && (
              filters?.filter?.length > 0 && filters?.filter?.map((filter, index) => (
              // eslint-disable-next-line react/no-array-index-key
                <Fragment key={index}>
                  <FilterDialogItem
                    filter={filter}
                  // filter={editMode ? editData : filter}
                    index={index}
                  // onAddFilter={addFilter}
                    onRemoveFilter={removeFilter}
                    onOperatorChange={handleOperatorChange}
                    onPropertyChange={handlePropertyChange}
                    onFieldChange={handleMetaFieldChange}
                    onValueChange={handleValueChange}
                    operators={operators}
                    metadataType={metadataType}
                    metadataField={metadataField}
                    type="primary"
                    loadingSearchFields={loadingSearchFields}
                  />
                </Fragment>
              ))
            )}
          </Box>
          {/* )} */}
          {filteredBy === 'filters' && (
          <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Divider sx={{ marginTop: '20px', width: '600px' }}><Button sx={{ pointerEvents: 'none' }} variant="contained">AND</Button></Divider>
          </Box>
          )}

          {/* {metaFilters?.length > 0 && ( */}
          {filteredBy === 'filters' && (
          <Box border="2px solid rgba(255,255,255,0.2)" borderRadius="5px" margin="10px" padding="20px" marginTop="30px">
            <Typography sx={{ color: '#7B61FF', paddingBottom: '15px' }}>Secondary Search</Typography>
            {metaFilters?.map((filter, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <Fragment key={index}>
                <FilterDialogItem
                  filter={filter}
                  // filter={editMode ? editData : filter}
                  index={index}
                  // onAddFilter={addFilter}
                  onRemoveFilter={removeFilter}
                  onOperatorChange={handleOperatorChange}
                  onPropertyChange={handlePropertyChange}
                  onFieldChange={handleMetaFieldChange}
                  onValueChange={handleValueChange}
                  operators={secondaryOperatorList}
                  metadataType={metadataType}
                  metadataField={metadataField}
                  type="secondary"
                  loadingSearchFields={loadingSearchFields}
                />
              </Fragment>
            ))}
          </Box>
          )}
          {/* )} */}
        </DialogContent>
        <ConfirmationDialog
          message={isEditing ? '' : 'Save currently set search settings'}
          onCancel={() => {
            setSaveFilterDialog(false);
            // setFilterName('');
            // setDescription('');
          }}
          disabled={false}
          onConfirm={() => {
            if (filterName?.length > 0 && filterName?.match(/^[a-zA-Z0-9\s-_ ]+$/) && description?.length > 0 && !isEditing && !existingNames?.includes(filterName)) {
              saveNewFilter();
            } else if (isEditing && !existingNames?.filter((e) => e !== titleName)?.includes(filterName)) {
              // setSaveFilterDialog(false);
              updateFilter();
            }
          }}
          open={saveFilterDialog}
          cancelText="Cancel"
          confirmText="Confirm"
          cancelBtnColor="primary"
          cancelVariant="text"
          confirmBtncolor="primary"
          confirmVariant="contained"
          title={isEditing ? 'Edit Search View' : 'Save Search View'}
          extensionField={(
            <Box sx={{
              width: '530px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '22px',
              mt: 2.5
            }}
            >
              <FormControlLabel
                label="Name: "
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
                  <FormControl sx={{ flexGrow: 1, ml: '70px' }} variant="outlined">
                    <SdInput
                      variant="outlined"
                      placeholder="Enter a unique search view name"
                      value={filterName}
                      onChange={(e) => setFilterName(e.target.value)}
                      size="small"
                      error={(saveFilterDialog && filterName?.length === 0)
                        || (saveFilterDialog && !filterName?.match(/^[a-zA-Z0-9\s-_ ]+$/))
                        || (isEditing
                          ? existingNames?.filter((e) => e !== titleName)?.includes(filterName)
                          : existingNames?.includes(filterName))}
                      helperText={
                        ((saveFilterDialog && filterName?.length === 0) && 'Search name is required')
                        || ((saveFilterDialog && !filterName?.match(/^[a-zA-Z0-9\s-_ ]+$/) && 'Name Error'))
                        || ((isEditing
                          ? existingNames?.filter((e) => e !== titleName)?.includes(filterName)
                          : existingNames?.includes(filterName))
                        && 'Name already exists')
}
                    />
                  </FormControl>
              )}
              />
              <FormControlLabel
                label="Description: "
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
                  <FormControl sx={{ flexGrow: 1, ml: '32px' }} variant="outlined">
                    <SdInput
                      variant="outlined"
                      placeholder="Enter a description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      size="small"
                      error={saveFilterDialog && description?.length === 0}
                      helperText={saveFilterDialog && description?.length === 0 && 'Description is required'}
                    />
                  </FormControl>
              )}
              />
            </Box>
          )}
        />
        <DialogActions style={{ justifyContent: filteredBy === 'filters' ? 'space-between' : 'end' }}>
          {filteredBy === 'filters' && (
          <Box display="flex" alignItems="center">
            <Button
              color="primary"
              onClick={() => {
                handleFiltersClear();
              }}
              variant="text"
              sx={{ mr: 2 }}
            >
              Reset
            </Button>
            <Button
              color="primary"
              onClick={() => addFilter(filters?.filter?.length + 1)}
              size="small"
              startIcon={<PlusIcon />}
              variant="outlined"
              sx={{ mr: 2 }}
            >
              Add Dimension
            </Button>

          </Box>
          )}
          {/*
          <Button
            color="primary"
            disabled={(filters?.filter?.every((e) => e.value === '' || (e?.field?.dataType === 'date' && +e?.value?.split(' ')[0] === 0)) && metaFilters[0]?.value === '')
            || (metaFilters[0]?.property?.name?.length > 0 && !metaFilters[0]?.value?.length)
            || (filters?.filter[0]?.property?.name?.length > 0 && !filters?.filter[0]?.value?.toString()?.length)
            || (filters?.filter?.length > 1 && filters?.filter?.some((e) => e?.value === ''))}
            onClick={() => {
              if (filters?.filter?.every((e) => e?.value !== '') || (metaFilters[0]?.property?.name?.length > 0 && metaFilters[0]?.value?.length > 0)) {
                if (filters?.filterName?.length > 0 && currentMode !== 'add') {
                  updateFilter();
                }
                getFilteredData();
                setChangesSaved(true);
                applyFilter();
              }
            }}
            variant="contained"
          >
            {(filters?.filterName?.length > 0 && currentMode !== 'add') ? 'Save and Apply' : 'Apply'}
          </Button>
          */}

          <SdButtonGroup
            color="primary"
            disabled={filteredBy === 'filters' ? (filters?.filter?.every((e) => e.value === '' || (e?.field?.dataType === 'date' && +e?.value?.split(' ')[0] === 0)) && metaFilters[0]?.value === '')
                        || (metaFilters[0]?.property?.name?.length > 0 && !metaFilters[0]?.value?.length)
                        || (filters?.filter[0]?.property?.name?.length > 0 && !filters?.filter[0]?.value?.toString()?.length)
                        || ((filters?.filter?.length > 1 && filters?.filter?.some((e) => e?.value === ''))
                        || (filters?.filter?.some((e) => e?.property?.name === 'nativeMetadata' && e?.field?.name?.toLowerCase()?.includes('size') && !e?.value?.split(' ')[0]?.length))
                        ) : !searchText?.length}
            onClick={() => {
              if (filteredBy === 'filters') {
                if (filters?.filter?.every((e) => e?.value !== '') || (metaFilters[0]?.property?.name?.length > 0 && metaFilters[0]?.value?.length > 0)) {
                  if (filters?.filterName?.length > 0 && currentMode !== 'add') {
                    updateFilter();
                  }
                  getFilteredData();
                  setChangesSaved(true);
                  applyFilter();
                }
                setShowData('filters');
              } else {
                getFilteredData();
                setChangesSaved(true);
                applyFilter();
                setShowData('tag');
              }
            }}
            variant="contained"
            label={(filters?.filterName?.length > 0 && currentMode !== 'add') ? 'Save and Apply' : 'Apply'}
            handleJsonClick={() => (filteredBy === 'filters' ? onApply(createApiPayload(true), selCondition, undefined, 0, true) : onApply('', '', undefined, 0, true, searchText))}
          />

        </DialogActions>
      </Dialog>
    </>
  );
};

FilterDialog.propTypes = {
  onApply: PropTypes.func,
  onClear: PropTypes.func,
  onClose: PropTypes.func,
  open: PropTypes.bool,
  operators: PropTypes.array.isRequired,
  metadataType: PropTypes.array.isRequired,
  addFilter: PropTypes.func,
  clearFilters: PropTypes.func,
  filters: PropTypes.array,
  handleOperatorChange: PropTypes.func,
  handlePropertyChange: PropTypes.func,
  handleValueChange: PropTypes.func,
  removeFilter: PropTypes.func,
  analysisType: PropTypes.string,
  getFilteredData: PropTypes.func,
  setSearchCondition: PropTypes.func,
  filterDetail: PropTypes.any,
  setFilterDetail: PropTypes.func,
  setSavedFilters: PropTypes.object,
  metadataField: PropTypes.array,
  handleMetaFieldChange: PropTypes.func,
  repoGuid: PropTypes.string,
  setReloadList: PropTypes.func,
  existingNames: PropTypes.any,
  editMode: PropTypes.bool,
  setCurrentMode: PropTypes.func,
  setChangesSaved: PropTypes.func,
  currentMode: PropTypes.string,
  setUpdatedFilterDetails: PropTypes.func,
  metaFilters: PropTypes.any,
  searchCondition: PropTypes.string,
  setPayload: PropTypes.func,
  setMetaFilters: PropTypes.func,
  loadingSearchFields: PropTypes.bool,
  setActiveFilter: PropTypes.func,
  setShowJsonPayload: PropTypes.func,
  setFilteredBy: PropTypes.func,
  filteredBy: PropTypes.string,
  setSearchText: PropTypes.func,
  searchText: PropTypes.string,
  setShowData: PropTypes.func,
};
