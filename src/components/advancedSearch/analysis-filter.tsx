/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-restricted-syntax */
/* eslint-disable guard-for-in */
/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Chip, IconButton, InputAdornment, ListSubheader, Menu, MenuItem, Tooltip, Typography, styled } from '@material-ui/core';
import { Filter, Filter as FilterIcon } from 'src/icons/filter';
import { usePopover } from 'src/hooks/use-popover';
import { projectApi } from 'src/api/project';
import { storageNumberKeys } from 'src/shared/utils/analysis-data';
import { EditFilterIcon } from 'src/icons/edit-filter';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import useToast from 'src/hooks/use-toast';
import SaveIcon from '@mui/icons-material/Save';
import { Close, Search } from '@material-ui/icons';
import { ChevronDown } from 'src/icons/chevron-down';
import { SdInput } from 'src/shared/components/sd-input';
import { darkPrimary, lightNeutral } from 'src/colors';
import moment from 'moment';
import { GetJsonIcon } from 'src/icons/get-json';
import { convertToBytes } from 'src/shared/utils/commonFunctions';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { TwelveLabs } from 'src/icons/twelvelabs';
import { Azure } from 'src/icons/azure';
import { connectionIcons } from 'src/shared/utils/object-config-icons';
import { useFilters } from './use-filters';
import type { MetadataFilter } from '../../types/filter';
import {
  containsOperator,
  endsWithOperator,
  equalOperator,
  failed,
  greaterThanOperator,
  isAfterOperator,
  isBeforeOperator,
  lessThanOperator,
  notContainsOperator,
  notEqualOperator,
  startsWithOperator,
  success,
  warning,
  disabledStatus,
  neverStarted,
  accepted,
  rejected,
  newest,
  oldest,
  highest,
  lowest
} from '../../shared/utils/filter-operators';
import { FilterDialog } from './filter-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';
import { ProviderSearchFilterDialog } from './provider-search-filter-dialog';

interface AnalysisFilterProps {
  disabled?: boolean;
  filters?: Array<{ property: string; value: string; operator: string }>;
  onFiltersApply: (data?: any, condition?: any, rowsPerPage?: any, startsFrom?: any, isShowJson?: boolean, tagvalue?: string) => void;
  onFiltersClear: () => void;
  getFilteredData?: () => void;
  setCondition?: (id: string) => void;
  isFilterActive?: boolean;
  analysisType?: string;
  editMode?: any;
  setEditMode?: any;
  pathFilter?: any;
  repoGuid?: string
  handleSearchResult?: (value?: any) => void;
  searchedDataByUSer?: string;
  getSearchedValue?: (val?: any, data?: any, id?: any, schema?: any) => void;
  handleCloseSearch?: () => void;
  setShowJsonPayload?: (val?: string) => void;
  setFilteredBy?: (id?: string) => void;
  filteredBy: string;
  setSearchByProvider?: (id?: string) => void;
  searchByProvider?: string;
  setIsProviderSearchAdd?: (id?: boolean) => void;
  isProviderSearchAdd?: boolean;
  // aiSearchCapabilities?: Array<{ _id: string; capabilities: any[] }>;
  objectConfigList: any[];
  setProviderDynamicSchema: {};
  aiLinkConfigProvider?: string;
  aiLinkBucketName?: string;
  storeDynamicSchema: any;
  setStoreDynamicSchema: (value?: any) => void;
  providerDynamicSchema: {};
  getModes:any;
}

const filterOperators = [
  equalOperator,
  notEqualOperator,
  containsOperator,
  notContainsOperator,
  startsWithOperator,
  endsWithOperator,
  greaterThanOperator,
  lessThanOperator,
  isAfterOperator,
  isBeforeOperator,
  success,
  warning,
  failed,
  disabledStatus,
  neverStarted,
  accepted,
  rejected,
];
const metadataType = [
  {
    label: 'Native Metadata',
    name: 'nativeMetadata',
    type: 'string'
  },
  {
    label: 'User Defined Metadata',
    name: 'userDefinedMetadata',
    type: 'string'
  },
  {
    label: 'Application Metadata',
    name: 'application',
    type: 'number'
  },
];
const metadataNativeField = [
  {
    name: 'fileName',
    dataType: 'string',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'fullPath',
    dataType: 'string',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'targetPath',
    dataType: 'string',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'absTargetPath',
    dataType: 'string',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'modTime',
    dataType: 'date',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'checksum',
    dataType: 'string',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'size',
    dataType: 'number',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'runTime',
    dataType: 'date',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'sessionGuid',
    dataType: 'guid',
    templateName: 'api',
    templateType: 'api'
  },
  {
    name: 'writeIndex',
    dataType: 'number',
    templateName: 'api',
    templateType: 'api'
  },
];
const blankFilter = [{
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
    value: ''
  }
}];
export const AnalysisFilter: FC<AnalysisFilterProps> = (props) => {
  const {
    disabled,
    onFiltersApply,
    onFiltersClear,
    setCondition = 'and',
    getFilteredData,
    filters: parentFilter,
    isFilterActive,
    analysisType,
    editMode,
    setEditMode,
    pathFilter,
    repoGuid,
    handleSearchResult,
    searchedDataByUSer,
    getSearchedValue,
    handleCloseSearch,
    setShowJsonPayload,
    setFilteredBy,
    filteredBy,
    setSearchByProvider,
    searchByProvider,
    setIsProviderSearchAdd,
    isProviderSearchAdd,
    // aiSearchCapabilities,
    objectConfigList,
    setProviderDynamicSchema,
    aiLinkConfigProvider,
    aiLinkBucketName,
    setStoreDynamicSchema,
    storeDynamicSchema,
    providerDynamicSchema,
    getModes
  } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const isClearFilter = useRef(false);
  const [chipData, setChipData] = useState([]);
  const [chipInfo, setChipInfo] = useState(blankFilter);
  const [activeFilter, setActiveFilter]: any = useState({ filter: blankFilter });
  const [savedSearchList, setSavedSearchList] = useState([]);
  const [anchorRef, openMenu, handleOpenMenu, handleCloseMenu] = usePopover();
  const [isDeleteSearch, setIsDeleteSearch] = useState('');

  const [editFilter, setEditFilter]: any = useState({ filter: blankFilter });
  const [payload, setPayload]: any = useState({ filterName: '', id: '', description: '' });
  const [reloadList, setReloadList] = useState(true);
  const [selectedFromList, setSelectedFromList] = useState('');
  const [metadataField, setMetadataField] = useState(metadataNativeField);
  const [currentMode, setCurrentMode] = useState('');
  const [isChangesSave, setChangesSaved] = useState(false);
  const [updatedFilterDetails, setUpdatedFilterDetails] = useState({ filterName: '', description: '' });
  const [searchCondition, setSearchCondition] = useState({ active: 'and', edit: 'and', add: 'and' });
  const [loadingSearchFields, setLoadingSearchFields] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchByTagData, setSearchByTagData] = useState('');
  const searchHistory = JSON.parse(localStorage.getItem('search')) || [];
  const [tagchipInfo, setTagChipInfo] = useState('');
  const [showData, setShowData] = useState<string>('filters');
  const [anchorRefProviders, openProviderMenu, handleOpenProviderMenu, handleCloseProviderMenu] = usePopover();
  const [searchByProvidersHistory, setSearchByProvidersHistory] = useState(() => JSON.parse(localStorage.getItem(searchByProvider)) || []);
  const [twelvelabSearchFilterOpen, setTwelveLAbSearchFilterOpen] = useState(false);

  // const mappedProviders = aiSearchCapabilities.map(({ _id }) => {
  //   const meta = aiSearchCapabilities[_id] || {};
  //   return { _id, name: meta.name || _id, provider: objectConfigList?.find((item) => item?.provider === _id), };
  // })?.filter((item) => item?.provider?.name === aiLinkConfigProvider);

  const getMappedProviders = objectConfigList?.filter((item) => item?.name === aiLinkConfigProvider)?.map((item) => ({ _id: item?.provider, name: item?.provider, provider: item }));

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

  const {
    addFilter,
    clearFilters,
    filters,
    handleOperatorChange,
    handlePropertyChange,
    handleValueChange,
    removeFilter,
    setFilters,
    handleMetaFieldChange,
    metaFilters,
    setMetaFilters
  } = useFilters(metadataType, metadataField, filterOperators, payload?.filter, editMode);

  const checkForVal = (dataType, value, operator) => {
    if (dataType === 'date' && ['hours', 'minutes', 'days'].includes(value?.split(' ')[1])) {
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

  const getSavedSearchData = async () => {
    try {
      const res = await projectApi.getSavedSearchList('advance', repoGuid);
      setSavedSearchList(res);
      setReloadList(false);
    } catch (err) {
      console.error(err);
    }
  };

  const getMetadataFields = async () => {
    setLoadingSearchFields(true);
    try {
      const res = await projectApi.getMetadataFields(repoGuid, 1);
      setMetadataField([...metadataField, ...res]);
      setReloadList(false);
      setLoadingSearchFields(false);
    } catch (err) {
      setLoadingSearchFields(false);
      console.error(err);
    }
  };

  const createApiPayload = (data) => {
    const metaDataFilter: any = data?.find((e) => ['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
    const payloadData = data?.reduce((prev, next) => {
      const obj = { ...prev };
      !['highest', 'lowest', 'newest', 'oldest'].includes(next?.value)
       && (obj[next?.field?.name] = obj[next?.field?.name] ? [...obj[next?.field?.name], next] : [next]);
      return obj;
    }, {});

    const temp = data?.map((e, i) => ['userDefinedMetadata', 'application']?.includes(e?.property?.name)
    && !['highest', 'lowest', 'newest', 'oldest'].includes(e?.value)
    && {
      name: e?.field?.name,
      value: checkForVal(e?.field?.dataType, e?.value, e?.operator?.value),
      condition: operatorsKey[e?.operator?.value],
      fieldtype: e?.field?.dataType,
      templateName: e?.field?.templateName,
      templateType: e?.field?.templateType
    })?.filter((e) => e);

    const metadataMinMaxFilter = ['userDefinedMetadata', 'application'].includes(metaDataFilter?.property?.name)
    && ['highest', 'lowest', 'newest', 'oldest'].includes(metaDataFilter?.value)
    && metaDataFilter?.value?.length && {
      name: metaDataFilter?.field?.name,
      filter: metaDataFilter?.value,
    };

    const actionsMinMaxFilter = !['userDefinedMetadata', 'application'].includes(metaDataFilter?.property?.name)
    && ['highest', 'lowest', 'newest', 'oldest'].includes(metaDataFilter?.value)
    && metaDataFilter?.value?.length && {
      name: metaDataFilter?.field?.name,
      filter: metaDataFilter?.value
    };

    let filterParams = {};
    Object.entries(payloadData).forEach((e: any) => {
      const objKey = e[0];
      let objValues = [];
      objValues = [...e[1]];
      let tempObj = {};

      const getKeyValue = (obj) => {
        if (obj?.field?.dataType === 'date') { const currentData = checkForVal(obj?.field?.dataType, obj?.value, obj?.operator?.value); return currentData; }
        if (obj?.field?.dataType === 'number') { return +obj?.value; }
        if (obj?.operator?.value === 'isPresent') return true;
        if (obj?.operator?.value === 'isBlank') return false;
        return obj?.value;
      };
      objValues?.forEach((obj) => {
        tempObj = {
          ...tempObj,
          [operatorsKey[obj?.operator?.value]]: (obj?.property?.name === 'nativeMetadata' && obj?.field?.name?.toLowerCase()?.includes('size')) ? convertToBytes(obj?.value) : getKeyValue(obj),
        };
      });

      filterParams = {
        ...filterParams,
        ...(objValues?.some((ele) => !['userDefinedMetadata', 'application']?.includes(ele?.property?.name)) && {
          [objKey]: tempObj,
        }),
        ...(objValues?.some((ele) => ['userDefinedMetadata', 'application']?.includes(ele?.property?.name)) && temp?.length > 0 && {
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
  };

  const handleDelete = (index: any) => {
    if ((showData === 'filters' && currentMode === 'add') || (currentMode === 'active' && showData === 'filters')) {
      const currentIndexType = ['highest', 'lowest', 'newest', 'oldest'].includes(chipInfo[index]?.value) ? 'secondary' : 'primary';
      const recentData = chipInfo?.filter((_, i) => i !== index);
      setChipInfo(recentData);
      setActiveFilter({ ...activeFilter, filter: recentData });
      removeFilter(index, currentIndexType);
      if (chipInfo?.length > 1) {
        onFiltersApply(createApiPayload(recentData), searchCondition?.active, undefined, 0);
      } else if (chipInfo?.length === 1) {
        handleCloseSearch();
      }
      isClearFilter.current = true;
    } else {
      setTagChipInfo('');
      setSearchByTagData('');
      setSearchText('');
      setFilteredBy('filters');
      handleCloseSearch();
    }
  };

  const getPropertyObject = (key) => {
    const currProperty = metadataField?.find((e, i) => e?.name === key)?.templateType;
    if (currProperty === 'application') {
      return metadataType[2];
    }
    if (currProperty === 'user') {
      return metadataType[1];
    }
    if (currProperty === 'api') {
      return metadataType[0];
    }
    return null;
  };

  const getSaveSearchDetail = async (id, filterName, description, isEdit = false) => {
    const reversedFilter = [];

    try {
      const result = await projectApi.getSavedSearchDetail(id);
      const filterPayload: any = result?.searchedData?.query;

      for (const key in filterPayload) {
        if (key === 'metadata') {
          const res = filterPayload?.metadata?.map((val) => {
            const targetValue = Object.keys(operatorsKey).filter((key1) => operatorsKey[key1] === val?.condition);
            const currentField = metadataField?.find((e, i) => e?.name === val?.name);
            return ({
              operator: filterOperators.find((item) => (item?.value === (currentField?.dataType === 'date' ? targetValue[1] : targetValue[0]))),
              property: getPropertyObject(val?.name),
              value: val?.value,
              field: currentField
            });
          });
          reversedFilter.push(...res);
        } else if (key === 'metadataMinMaxFilter') {
          const targetValue = Object.keys(operatorsKey).find((key1) => operatorsKey[key1] === filterPayload?.metadataMinMaxFilter?.filter);
          const res = {
            operator: secondaryOperatorList.find((item) => item.value === targetValue),
            property: getPropertyObject(filterPayload?.metadataMinMaxFilter?.name),
            value: filterPayload?.metadataMinMaxFilter?.filter,
            field: metadataField?.find((e, i) => e?.name === filterPayload?.metadataMinMaxFilter?.name)
          };
          reversedFilter.push(res);
        } else if (key === 'actionsMinMaxFilter') {
          const targetValue = Object.keys(operatorsKey).find((key1) => operatorsKey[key1] === filterPayload?.actionsMinMaxFilter?.filter);
          const res = {
            operator: secondaryOperatorList.find((item) => item.value === targetValue),
            property: getPropertyObject(filterPayload?.actionsMinMaxFilter?.name),
            value: filterPayload?.actionsMinMaxFilter?.filter,
            field: metadataField?.find((e, i) => e?.name === filterPayload?.actionsMinMaxFilter?.name)
          };
          reversedFilter.push(res);
        } else {
          const targetValue = Object.keys(operatorsKey).filter((key1) => operatorsKey[key1] === Object.keys(filterPayload[key])[0]);
          const currentField = metadataField?.find((e, i) => e?.name === key);
          const res = {
            operator: filterOperators.find((item) => (item?.value === (currentField?.dataType === 'date' ? targetValue[1] : targetValue[0]))),
            property: getPropertyObject(key),
            value: Object.values(filterPayload[key])[0],
            field: metadataField?.find((e, i) => e?.name === key)
          };
          reversedFilter.push(res);
        }
      }

      if (isEdit) {
        // setCurrentMode('edit');
        setEditMode(true);
        setEditFilter({ filterName, description, id, filter: reversedFilter });
        setOpenFilterDialog(true);
        setSearchCondition({ ...searchCondition, edit: result?.searchedData?.conditionType });
      } else {
        setCurrentMode('active');
        setEditMode(false);
        setActiveFilter({ filterName, description, id, filter: reversedFilter });
        onFiltersApply(createApiPayload(reversedFilter), result?.searchedData?.conditionType, undefined, 0);
        setSearchCondition({ ...searchCondition, active: result?.searchedData?.conditionType });
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const deleteSearchData = async (key) => {
    try {
      const res = await projectApi.deleteSearchView(key);
      const filterDetail = savedSearchList?.filter((e) => e?._id !== key);
      handleToastOpen({
        status: true,
        message: res?.message
      });
      setSavedSearchList(filterDetail);
      if (key === activeFilter?.id) {
        setSelectedFromList('');
        handleCloseSearch();
      }
    } catch (err) {
      handleToastOpen({
        status: true,
        message: err?.message
      });
    }
    handleCloseMenu();
  };

  useEffect(() => {
    if (reloadList) {
      getSavedSearchData();
    }
  }, [reloadList]);

  const QueryRoot = styled('div')({
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    width: '100%',
    // maxWidth: '400px',
    height: '100%',
    '&::-webkit-scrollbar': { display: 'none', width: '0px' }
  });

  const StatusArray = [];

  useEffect(() => {
    getMetadataFields();
  }, []);

  useEffect(() => {
    if (!chipInfo?.length || (chipInfo?.length === 1 && chipInfo[0]?.value === '')) {
      setActiveFilter({ filter: blankFilter });
      setEditFilter({ filter: blankFilter });
      setFilters(blankFilter);
      setPayload({ filterName: '', id: '', description: '' });
      setMetaFilters(blankFilter);
      setSelectedFromList('');
      // handleCloseSearch();
      setSearchCondition({ ...searchCondition, ...(showData === 'filters' ? { active: '' } : { active: 'and' }) });
    }
  }, [chipInfo]);

  useEffect(() => {
    if (showData === 'tag') {
      setSearchCondition({ ...searchCondition, active: 'and' });
    }
  }, [showData]);

  useEffect(() => {
    if (!tagchipInfo?.length) {
      setSearchByTagData('');
      setSearchText('');
      setSelectedFromList('');
    }
  }, [tagchipInfo]);

  useEffect(() => {
    if (activeFilter?.filter?.length > 0 && activeFilter?.filter[0]?.value !== '' && currentMode === 'active') {
      setChipInfo([...activeFilter?.filter].filter((e : any) => e?.value !== ''));
    }
  }, [activeFilter]);

  useEffect(() => {
    if (searchByTagData?.length > 0) {
      setTagChipInfo(searchByTagData);
    }
  }, [searchByTagData]);

  useEffect(() => {
    // if (filteredBy === 'filters' && searchText?.length > 0) {
    //   setSearchByTagData('');
    //   setSearchText('');
    // } else if (filteredBy === 'tag' && activeFilter?.filter?.length > 0 && activeFilter?.filter[0]?.value !== '') {
    //   setActiveFilter({ filter: blankFilter });
    // }
  }, [filteredBy, tagchipInfo]);

  useEffect(() => {
    if (currentMode === 'active') {
      const normalFilter = activeFilter?.filter?.filter((e) => !['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      const minMaxFilter = activeFilter?.filter?.filter((e) => ['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      setPayload({ filterName: activeFilter?.filterName, description: activeFilter?.description, id: activeFilter?.id });
      setFilters(normalFilter?.length ? normalFilter : blankFilter);
      setMetaFilters(minMaxFilter?.length ? minMaxFilter : blankFilter);
    }
    if (currentMode === 'edit') {
      const normalFilter = editFilter?.filter?.filter((e) => !['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      const minMaxFilter = editFilter?.filter?.filter((e) => ['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      setPayload({ filterName: editFilter?.filterName, description: editFilter?.description, id: editFilter?.id });
      setFilters(normalFilter?.length ? normalFilter : blankFilter);
      setMetaFilters(minMaxFilter?.length ? minMaxFilter : blankFilter);
    }
    if (currentMode === 'add') {
      setPayload({ filterName: '', id: '', description: '' });
      setFilters(blankFilter);
      setMetaFilters(blankFilter);
    }
  }, [currentMode, activeFilter, editFilter, openFilterDialog]);

  useEffect(() => {
    if (!isChangesSave && !openFilterDialog && currentMode === 'active') {
      const normalFilter = activeFilter?.filter?.filter((e) => !['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      const minMaxFilter = activeFilter?.filter?.filter((e) => ['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      setFilters(normalFilter?.length ? normalFilter : blankFilter);
      setPayload({ filterName: activeFilter?.filterName, id: activeFilter?.id, description: activeFilter?.description });
      setMetaFilters(minMaxFilter?.length ? minMaxFilter : blankFilter);
    }
  }, [isChangesSave, openFilterDialog, activeFilter, currentMode]);

  // useEffect(() => {
  //   setPayload({ ...payload, filter: filters });
  // }, [filters]);

  useEffect(() => {
    if ((currentMode === 'active') && activeFilter?.filterName) {
      const normalFilter = activeFilter?.filter?.filter((e) => !['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      const minMaxFilter = activeFilter?.filter?.filter((e) => ['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      setFilters(normalFilter?.length ? normalFilter : blankFilter);
      setPayload({ filterName: activeFilter?.filterName, id: activeFilter?.id, description: activeFilter?.description });
      setMetaFilters(minMaxFilter?.length ? minMaxFilter : blankFilter);
    }
  }, [activeFilter]);

  useEffect(() => {
    if (isChangesSave && currentMode === 'add') {
      // setActiveFilter({ filter: [...filters, ...metaFilters] });
    }
  }, [isChangesSave, filters, metaFilters]);

  useEffect(() => {
    if ((currentMode === 'edit') && editFilter?.filterName) {
      const normalFilter = editFilter?.filter?.filter((e) => !['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      const minMaxFilter = editFilter?.filter?.filter((e) => ['highest', 'lowest', 'newest', 'oldest'].includes(e?.value));
      setFilters(normalFilter?.length ? normalFilter : blankFilter);
      setPayload({ filterName: editFilter?.filterName, id: editFilter?.id, description: editFilter?.description });
      setMetaFilters(minMaxFilter?.length ? minMaxFilter : blankFilter);
    }
  }, [editFilter]);

  useEffect(() => {
    if (currentMode === 'active' && activeFilter?.id?.length > 0) {
      setActiveFilter({ ...activeFilter, filterName: updatedFilterDetails?.filterName, description: updatedFilterDetails?.description });
    }
  }, [updatedFilterDetails]);

  useEffect(() => {
    if (currentMode === 'edit' && editFilter?.id?.length > 0) {
      setEditFilter({ ...editFilter, filterName: updatedFilterDetails?.filterName, description: updatedFilterDetails?.description });
    }
  }, [updatedFilterDetails]);

  useEffect(() => {
    if (isProviderSearchAdd) {
      const stored = JSON.parse(localStorage.getItem(searchByProvider)) || [];
      setSearchByProvidersHistory(stored);
      setIsProviderSearchAdd(false);
    }
  }, [isProviderSearchAdd]);

  const useCombinedRefs = (...refs) => {
    const targetRef = useRef(null);

    useEffect(() => {
      refs.forEach((ref) => {
        if (!ref) return;

        if (typeof ref === 'function') {
          ref(targetRef.current);
        } else {
          ref.current = targetRef.current;
        }
      });
    }, [refs]);

    return targetRef;
  };
  const combinedRef = useCombinedRefs(anchorRef, anchorRefProviders);

  const handleDeleteProviderSearch = (itemToDelete) => {
    const updatedHistory = searchByProvidersHistory.filter(
      (item) => item !== itemToDelete
    );
    localStorage.setItem(searchByProvider, JSON.stringify(updatedHistory));
    setSearchByProvidersHistory(updatedHistory);
  };

  const mappingProviderSearchHistory = (display = '') => (
    <>
      {searchByProvidersHistory?.map((option) => {
        const lastValue = decodeURIComponent(option?.substring(option?.lastIndexOf('=') + 1));
        return (
          <Tooltip key={option} title={option || ''}>
            <Chip
              key={option} style={{ cursor: 'pointer', ...(display === 'preview' && { color: '#7B61FF', fontWeight: 'bold', textDecoration: 'none', }), }}
              onClick={() => {
                if (display === 'preview') {
                  window.open(option, '_blank');
                  handleCloseMenu();
                } else {
                  handleSearchResult(lastValue);
                  handleCloseMenu();
                }
              }}
              label={lastValue}
              onDelete={() => handleDeleteProviderSearch(option)}
              sx={{ ml: 1, backgroundColor: display === 'preview' ? 'transparent' : lightNeutral[700], height: '24px', borderRadius: '6px', ...(display === 'preview' && { fontSize: '14px', border: '1px solid #7B61FF' }), }}
            />
          </Tooltip>
        );
      })}
    </>
  );

  const handleSchemas = async (provider) => {
    const payloadData = {
      provider,
      capability: 'ai_search'
    };
    try {
      const result = await projectApi.getProviderList(payloadData);
      setStoreDynamicSchema(result?.data[0]?.schema || {});
      if (searchedDataByUSer?.length > 0) {
        getSearchedValue(searchedDataByUSer, '', provider, result?.data[0]?.schema);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
      <Toast />
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
        <Box sx={{ width: '100%' }}>
          <Box>
            {selectedFromList === 'search'
              ? (
                <Button
                  ref={combinedRef}
                  variant="outlined"
                  disabled={disabled}
                  sx={{ width: '100%',
                    height: '38px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#1E212A',
                    '&:hover': {
                      backgroundColor: '#1E212A',
                    }, }}
                >
                  <QueryRoot
                    onClick={() => {
                      if (showData === 'filters') {
                        if (chipInfo?.some((e) => e?.value !== '')) {
                          setOpenFilterDialog(true);
                          setFilteredBy('filters');
                          setCurrentMode('active');
                        } else {
                          setSelectedFromList('');
                        }
                      } else if (showData === 'tag') {
                        if (tagchipInfo?.length > 0) {
                          setOpenFilterDialog(true);
                          setFilteredBy('tag');
                          setCurrentMode('active');
                          setSearchText(tagchipInfo);
                          if (tagchipInfo?.length === 1) setSelectedFromList('');
                        } else {
                          setSelectedFromList('');
                        }
                      }
                    }}
                  >
                    {showData === 'filters' ? (
                      <>
                        { activeFilter?.filterName
                        && (
                          <Tooltip title="Current Filter">
                            <Typography color="#9599ff" display="flex" alignItems="center" fontSize="14px">{`${activeFilter?.filterName} : `}</Typography>
                          </Tooltip>
                        )}

                        {
              // chipInfo?.length > 0 && chipInfo[0]?.property?.name && chipInfo.map((filter, index) => {
              chipInfo?.length > 0 && chipInfo.map((filter, index) => {
                if (filter?.property?.label === 'Status' && filter?.operator?.label) {
                  if (!StatusArray.includes(filter?.operator?.label)) {
                    StatusArray.push(filter?.operator?.label);
                    return (
                      <Tooltip title={activeFilter?.filterName || ''}>
                        <Chip style={{ cursor: 'pointer' }} label={filter?.operator?.label} onDelete={() => handleDelete(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                      </Tooltip>
                    );
                  }
                }

                if (filter?.property?.label === 'Last Run' && filter?.value) {
                  return filter?.value
                    && (
                      <Tooltip title={activeFilter?.filterName || ''}>
                        <Chip style={{ cursor: 'pointer' }} label={new Date(filter.value).toLocaleDateString()} onDelete={() => handleDelete(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                      </Tooltip>
                    );
                }

                if (filter?.value) {
                  return (
                    <Tooltip title={activeFilter?.filterName || ''}>
                      <Chip style={{ cursor: 'pointer' }} label={filter.value} onDelete={() => handleDelete(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                    </Tooltip>
                  );
                }
                return null;
              })
            }
                      </>
                    ) : (
                      <>
                        {tagchipInfo?.length > 0 && (
                          <Tooltip title={tagchipInfo || ''}>
                            <Chip style={{ cursor: 'pointer' }} label={tagchipInfo} onDelete={() => handleDelete(1)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                          </Tooltip>
                        )}
                      </>
                    )}
                  </QueryRoot>
                  <>
                    <IconButton
                      sx={{ p: 0 }} onClick={() => {
                        setSelectedFromList(''); setActiveFilter({ filter: blankFilter });
                        handleCloseSearch();
                      }}
                    >
                      <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                    </IconButton>
                    <IconButton sx={{ p: 0 }} onClick={handleOpenMenu}>
                      <ChevronDown fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                    </IconButton>
                  </>
                </Button>
              )
              : (
                <Box ref={combinedRef}>
                  <SdInput
                  // ref={anchorRef} onClick={handleOpenMenu}
                    placeholder="Search..."
                    variant="outlined"
                    value={searchedDataByUSer}
                    onChange={(e) => {
                      handleSearchResult(e?.target?.value);
                      getSearchedValue(e?.target?.value);
                    }}
                    // onClick={handleOpenMenu}
                    InputProps={{
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            {searchByProvider === 'normal' ? <Search /> : connectionIcons[['azure_video_indexer', 'AZURE', 'AZUREVI']?.includes(searchByProvider) ? 'azure-blob' : searchByProvider]}
                          </InputAdornment>
                          {(['aisearch'].some((item) => getModes?.includes(item)) && getMappedProviders?.length > 0) && (
                            <IconButton sx={{ p: 0 }} onClick={handleOpenProviderMenu}>
                              <ArrowDropDownIcon />
                            </IconButton>
                          )}
                        </>
                      ),
                      endAdornment: (
                        <>
                          {(searchByProvider !== 'normal' && (storeDynamicSchema && Object.keys(storeDynamicSchema || {})?.length > 0)) && (
                          <IconButton sx={{ p: 0 }} onClick={() => { setTwelveLAbSearchFilterOpen(true); }}>
                            <Filter
                              viewBox="0 0 20 20" sx={{ width: 18, height: 18, marginRight: '0px', color: '#7b61ff' }}
                            />
                          </IconButton>
                          )}
                          <IconButton sx={{ p: 0 }} onClick={handleCloseSearch}>
                            <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                          </IconButton>
                          <IconButton sx={{ p: 0 }} onClick={handleOpenMenu}>
                            <Tooltip title={(!savedSearchList?.length && !searchHistory?.length) ? 'No saved filter' : ''}>
                              <ChevronDown fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                            </Tooltip>
                          </IconButton>
                        </>
                      )
                    }}
                    sx={{ width: '100%' }}
                  />
                </Box>
              )}
          </Box>
          <Menu
            anchorEl={anchorRefProviders.current}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left'
            }}
            open={openProviderMenu}
            onClose={handleCloseProviderMenu}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'left'
            }}
          >
            <MenuItem style={{ height: '36px' }} key="normal" value="normal" onClick={() => { setSearchByProvider('normal'); handleCloseProviderMenu(); if (searchedDataByUSer?.length > 0) { getSearchedValue(searchedDataByUSer, '', 'normal'); } }}>
              <Tooltip title="Basic Search" placement="left">
                <span>
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                </span>
              </Tooltip>
            </MenuItem>
            {['aisearch'].some((item) => getModes?.includes(item)) && (
              getMappedProviders?.map((item: any) => (
                <MenuItem style={{ height: '36px' }} key={item?.name} value={item?.name} onClick={() => { setSearchByProvider(item?.name); handleSchemas(item?.name); handleCloseProviderMenu(); }}>
                  <Tooltip title={item?._id} placement="left">
                    <span>
                      <InputAdornment position="start">
                        {connectionIcons[['azure_video_indexer', 'AZURE', 'AZUREVI']?.includes(item?.provider?.provider) ? 'azure-blob' : item?.provider?.provider]}
                      </InputAdornment>
                    </span>
                  </Tooltip>
                </MenuItem>
              ))
            )}
          </Menu>
          <Menu
            anchorEl={anchorRef.current}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right'
            }}
            open={openMenu && (searchHistory?.length > 0 || savedSearchList?.length > 0)}
            onClose={handleCloseMenu}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right'
            }}
            sx={{ '& .MuiPaper-root': { width: anchorRef?.current?.clientWidth, maxHeight: '300px' } }}
          >
            {searchByProvider === 'normal' ? (
              <>
                <Box>
                  {
                (localStorage?.getItem('search')) && (
                  <ListSubheader sx={{
                    opacity: 1,
                    color: 'rgba(126, 127, 134, 0.85)',
                    lineHeight: '30px',
                    fontSize: '12px',
                    backgroundColor: '#1E212A'
                  }}
                  >
                    Search History
                  </ListSubheader>
                )
              }
                  {searchHistory?.map((option) => (
                    <MenuItem style={{ paddingLeft: '30px' }} key={option} value={option} onClick={() => { handleSearchResult(option); setSelectedFromList(''); handleCloseMenu(); }}>
                      {option}
                    </MenuItem>
                  ))}
                </Box>
                <Box>
                  {
                (savedSearchList?.length > 0) && (
                  <ListSubheader sx={{
                    opacity: 1,
                    color: 'rgba(126, 127, 134, 0.85)',
                    lineHeight: '30px',
                    fontSize: '12px',
                    backgroundColor: '#1E212A'
                  }}
                  >
                    Saved Searches
                  </ListSubheader>
                )
              }
                  {
                  savedSearchList?.map((option, i) => (
                    <MenuItem selected={activeFilter?.id === option?._id} onClick={() => { handleCloseMenu(); }} key={option?.name} value={option?.name} style={{ display: 'flex', alignItems: 'center', paddingLeft: '30px' }}>
                      <Box width="80%" onClick={() => { getSaveSearchDetail(option?._id, option?.name, option?.description); setSelectedFromList('search'); }}>
                        {option?.name}
                      </Box>
                      <Box sx={{ position: 'absolute', right: 0 }}>
                        <IconButton sx={{ marginRight: '12px' }} onClick={() => { getSaveSearchDetail(option?._id, option?.name, option?.description, true); setCurrentMode('edit'); }}>
                          <EditFilterIcon />
                        </IconButton>
                        <IconButton onClick={() => setIsDeleteSearch(option?._id)}>
                          <DeleteFilterIcon />
                        </IconButton>
                      </Box>
                    </MenuItem>
                  ))
                    }
                </Box>
              </>
            ) : (
              <Box>
                {searchByProvidersHistory.length > 0 && (
                <ListSubheader
                  sx={{ opacity: 1, color: 'rgba(126, 127, 134, 0.85)', lineHeight: '30px', fontSize: '12px', backgroundColor: '#1E212A' }}
                >
                  Search History
                </ListSubheader>
                )}

                <MenuItem
                  style={{ paddingLeft: '30px' }}
                  key={`history-${searchByProvidersHistory.length}`}
                  value={searchByProvidersHistory}
                >
                  {mappingProviderSearchHistory()}
                </MenuItem>

                {/* {searchByProvidersHistory.length > 0 && (
                <ListSubheader
                  sx={{ opacity: 1, color: 'rgba(126, 127, 134, 0.85)', lineHeight: '30px', fontSize: '12px', backgroundColor: '#1E212A' }}
                >
                  {searchByProvider === 'twelvelabs' ? 'TwelveLabs ' : 'Azure '}
                  Search Preview
                </ListSubheader>
                )}

                <MenuItem
                  style={{ paddingLeft: '30px' }}
                  key={`preview-${searchByProvidersHistory.length}`}
                  value={searchByProvidersHistory}
                >
                  {mappingProviderSearchHistory('preview')}
                </MenuItem> */}
              </Box>
            )}
          </Menu>
        </Box>
        <Tooltip title="Show Search JSON">
          <span>
            <Button disabled={selectedFromList === 'search'} size="medium" sx={{ width: '50px', minWidth: '50px' }} onClick={() => setShowJsonPayload('search')} variant="outlined"><GetJsonIcon sx={{ 'svg path': { fill: selectedFromList === 'search' ? 'grey' : darkPrimary.main } }} /></Button>
          </span>
        </Tooltip>
        <Box
          display="flex"
          gap="20px"
        >
          <Button sx={{ width: '200px' }} variant="outlined" onClick={() => { setOpenFilterDialog(true); setCurrentMode('add'); setPayload({ filterName: '', id: '', description: '' }); setFilters(blankFilter); setMetaFilters(blankFilter); setSearchByTagData(''); setSearchText(''); setFilteredBy(tagchipInfo?.length > 0 ? filteredBy : 'filters'); }}>Advanced Search</Button>
        </Box>
      </Box>
      {openFilterDialog && (
      <FilterDialog
        onApply={onFiltersApply}
        onClear={onFiltersClear}
        onClose={() => {
          setOpenFilterDialog(false);
        }}
        open={openFilterDialog}
        operators={filterOperators}
        metadataType={metadataType}
        metadataField={metadataField}
        addFilter={addFilter}
        clearFilters={clearFilters}
        filters={{ ...payload, filter: filters }}
        // setFilterDetail={setActiveFilter}
        handleOperatorChange={handleOperatorChange}
        handlePropertyChange={handlePropertyChange}
        handleMetaFieldChange={handleMetaFieldChange}
        handleValueChange={handleValueChange}
        removeFilter={removeFilter}
        analysisType={analysisType}
        getFilteredData={() => {
          if (filteredBy === 'filters') {
            setActiveFilter((currentMode === 'edit')
              ? { ...editFilter, filterName: updatedFilterDetails?.filterName, description: updatedFilterDetails?.description }
              : ((currentMode === 'active') ? { ...payload, filter: [...filters, ...metaFilters].filter((e : any) => e?.value !== '') }
                : { filter: [...filters?.filter((e : any) => e?.value !== ''), ...metaFilters?.filter((e : any) => e?.value !== '')] }));
            setSelectedFromList('search');
          } else {
            setSearchByTagData(searchText);
            setSelectedFromList('search');
          }
        }}
        // setCondition={setCondition}
        repoGuid={repoGuid}
        setReloadList={setReloadList}
        existingNames={savedSearchList?.map((e) => e?.name)}
        editMode={editMode}
        setCurrentMode={setCurrentMode}
        setChangesSaved={setChangesSaved}
        currentMode={currentMode}
        setUpdatedFilterDetails={setUpdatedFilterDetails}
        metaFilters={metaFilters}
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        setPayload={setPayload}
        setMetaFilters={setMetaFilters}
        loadingSearchFields={loadingSearchFields}
        setActiveFilter={setActiveFilter}
        setShowJsonPayload={setShowJsonPayload}
        setFilteredBy={setFilteredBy}
        filteredBy={filteredBy}
        setSearchText={setSearchText}
        searchText={searchText}
        setShowData={setShowData}
      />
      )}

      {twelvelabSearchFilterOpen && (
      <ProviderSearchFilterDialog
        open={twelvelabSearchFilterOpen}
        handleClose={() => setTwelveLAbSearchFilterOpen(false)}
        storeDynamicSchema={storeDynamicSchema}
        handleToastOpen={handleToastOpen}
        setProviderDynamicSchema={setProviderDynamicSchema}
        aiLinkConfigProvider={aiLinkConfigProvider}
        aiLinkBucketName={aiLinkBucketName}
        providerDynamicSchema={providerDynamicSchema}
        searchedDataByUSer={searchedDataByUSer}
        getSearchedValue={getSearchedValue}
      />
      )}

      <ConfirmationDialog
        message="Are you sure you want to delete selected search view?"
        onCancel={() => setIsDeleteSearch('')}
        onConfirm={() => {
          deleteSearchData(isDeleteSearch);
          setIsDeleteSearch('');
        }}
        open={Boolean(isDeleteSearch?.length)}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </Box>
  );
};

AnalysisFilter.propTypes = {
  disabled: PropTypes.bool,
  onFiltersApply: PropTypes.func,
  onFiltersClear: PropTypes.func,
  getFilteredData: PropTypes.func,
  filters: PropTypes.array,
  setCondition: PropTypes.func,
  isFilterActive: PropTypes.bool,
  analysisType: PropTypes.string,
  editMode: PropTypes.any,
  setEditMode: PropTypes.any,
  pathFilter: PropTypes.any,
  repoGuid: PropTypes.string,
  handleSearchResult: PropTypes.func,
  searchedDataByUSer: PropTypes.string,
  getSearchedValue: PropTypes.func,
  handleCloseSearch: PropTypes.func,
  setShowJsonPayload: PropTypes.func,
  setFilteredBy: PropTypes.func,
  filteredBy: PropTypes.string,
  setSearchByProvider: PropTypes.func,
  searchByProvider: PropTypes.string,
  isProviderSearchAdd: PropTypes.bool,
  setIsProviderSearchAdd: PropTypes.func,
  // aiSearchCapabilities: PropTypes.any,
  objectConfigList: PropTypes.any,
  setProviderDynamicSchema: PropTypes.func,
  aiLinkConfigProvider: PropTypes.string,
  aiLinkBucketName: PropTypes.string,
  storeDynamicSchema: PropTypes.any,
  setStoreDynamicSchema: PropTypes.func,
  providerDynamicSchema: PropTypes.any,
  getModes: PropTypes.any
};
