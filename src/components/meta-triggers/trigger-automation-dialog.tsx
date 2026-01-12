/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, ListItemButton, ListItemIcon, ListItemText, MenuItem, Radio, RadioGroup, Select, Stack, styled, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography, Zoom } from '@material-ui/core';
import { AddCircleOutline, ArrowDropDown, Close, Edit } from '@material-ui/icons';
import { useFormik } from 'formik';
import React, { useContext, useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { darkError, darkPrimary, lightNeutral } from 'src/colors';
import SdTimeField from 'src/components/sd-time-field';
import { ProjectContext } from 'src/contexts/project-context';
import { Filter } from 'src/icons/filter';
import { SdAnalysisTriggerFilterDialog } from 'src/shared/components/sd-analysis-trigger-filter-dialog';
import { SdInput } from 'src/shared/components/sd-input';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdSelect } from 'src/shared/components/sd-select';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { operatorsKey } from 'src/shared/utils/analysis-data';
import { convertToBytes } from 'src/shared/utils/commonFunctions';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { colorArray, getOperatorMapping, typesAccepted } from 'src/shared/utils/filter-operators';
import * as Yup from 'yup';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { StorageService } from 'src/api/storage-service';
import { ConfirmationDialog } from '../confirmation-dialog';
import { AutocompleteField } from '../autocomplete-field';

const CheckboxLabel = styled('span')(() => ({
  fontSize: 12,
  fontWeight: 400,
  letterSpacing: 0.15,
  lineHeight: 1.6,
}));

type FieldType = {
  type: string;
  tag?: string;
  totalCSVExport?: string;
  metadataSchemaId?: string;
  metaConfig?: any;
  listOfProvider?: string;
  listOfAiEnrichedProvider?: string;
};

const intervalData = [
  { name: '1 min', value: '1' },
  { name: '2 mins', value: '2' },
  { name: '5 mins', value: '5' },
  { name: '30 mins', value: '30' },
  { name: '1 hour', value: '60' },
  { name: '2 hours', value: '120' },
  { name: '4 hours', value: '240' },
  { name: '8 hours', value: '480' },
  { name: '12 hours', value: '720' },
];

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: '100%',
  height: '100%',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' }
});

const propertyList = [
  {
    label: 'File Name',
    name: 'fileName',
    type: 'string'
  },
  {
    label: 'File Size',
    name: 'size',
    type: 'number'
  },
  {
    label: 'Path',
    name: 'relativePath',
    type: 'string'
  }
];

const Types = [
  {
    label: 'Export CSV',
    value: 'csv_export'
  },
  {
    label: 'Add tag',
    value: 'addTag'
  },
  {
    label: 'Remove tag',
    value: 'removeTag'
  },
  {
    label: 'Export JSON',
    value: 'json_export'
  },
  {
    label: 'Meta Move',
    value: 'meta_move'
  },
  {
    label: 'Meta Clone',
    value: 'meta_clone'
  }
];

const metadataTypeList = [
  { label: 'Application', value: 'application' },
  { label: 'User Defined', value: 'user' },
  { label: 'Extended', value: 'extended' },
  { label: 'AI Enriched', value: 'aiEnriched' },
];

function TransitionZoomCenter(props) {
  return <Zoom style={{ transformOrigin: 'center' }} timeout="1" {...props} />;
}

const blankTypeTagList = { type: '', tag: '' };

export const TriggerAutomationDialog = (props) => {
  const { open, handleClose, handleToastOpen, refreshAutomationList, isEditMode, automationData, setIsEditMode } = props;
  const { project } = useContext(ProjectContext);
  const [sourceProjectsState, setSourceProjectsState] = useState<any[]>([]);
  const [actionsList, setActionsList] = useState([]);
  const [appliedFilters, setAppliedFilters] = useState({ filters: [], condition: 'and' });
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [isEditFilterView, setIsEditFilterView] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [appliedTags, setAppliedTags] = useState([]);
  const [filteredBy, setFilteredBy] = useState<string>('filters');
  const [isSaveClicked, setSaveClicked] = useState(false);
  const [loader, setLoader] = useState({ action: false, source: false, target: false });
  const [showData, setShowData] = useState<string>('filters');
  const [SubmitLoader, setSubmitLoader] = useState(false);
  const [addActionDialog, setAddActionDialog] = useState(false);
  const [newActionName, setNewActionName] = useState('');
  const [newActionDesc, setNewActionDesc] = useState('');
  const [multipleFields, setMultipleFields] = useState<FieldType[]>([{ type: '', tag: '' }]);
  const [colorPicker, setColorPicker] = useState(false);
  const [newColorTags, setNewColorTags] = useState({ label: '', color: '#A9B4BE' });
  const [selectedField, setSelectedField] = useState<Record<string, any>>({});
  const [defaultColorPicker, setDefaultColorPicker] = useState<string>(newColorTags?.color || '#A9B4BE');
  const [defaultColorLabel, setDefaultColorLabel] = useState<string>(newColorTags?.label || '');
  const [isViewAction, setIsViewAction] = useState(false);
  const [isConfirmDialog, setIsConfirmDialog] = useState(false);
  const [colorLabelList, setColorLabelList] = useState(null);
  const [selectedColorLabelId, setSelectedColorLabelId] = useState([]);
  const [groupselection, setGroupSelection] = useState('new');
  const [schemaList, setSchemaList] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [isSChemaListLoading, setIsSchemaListloading] = useState(false);
  const [editSchemaData, setEditSchemaData] = useState<any>({});
  const [page, setPage] = useState(0);

  const weekDays = [
    { label: 'Monday', value: 1 },
    { label: 'Tuesday', value: 2 },
    { label: 'Wednesday', value: 3 },
    { label: 'Thursday', value: 4 },
    { label: 'Friday', value: 5 },
    { label: 'Saturday', value: 6 },
    { label: 'Sunday', value: 0 }
  ];
  // const isFilteredByError = showData === 'filters' ? !appliedFilters?.filters?.length : !appliedTags?.length;

  const filterPayloadData = (filtersData, condition = 'and') => {
    const payload = filtersData?.reduce((acc, itm) => {
      const propName = itm?.property?.name;
      const operatorKey = operatorsKey[itm?.operator?.value];
      const value = itm?.property?.type === 'number'
        ? propName?.toLowerCase().includes('size') ? convertToBytes(itm?.value) : +itm?.value
        : (itm?.property?.type === 'date' ? new Date(itm?.value) : itm?.value);

      if (!['clientMachine', 'jobOwner'].includes(propName)) {
        if (!acc[propName]) acc[propName] = {};
        acc[propName][operatorKey] = value;
      } else {
        acc[propName] = itm?.value;
      }
      return acc;
    }, {});
    return { ...payload };
  };

  const bytesToString = (inputFilter, key, operatorKey, operatorValue, sizeUnit) => {
    const unitMap = {
      BYTES: 1,
      KB: 1024,
      MB: 1024 ** 2,
      GB: 1024 ** 3
    };
    const index = Object.keys(inputFilter?.size).indexOf(operatorKey);
    const factor = unitMap[sizeUnit[index]?.toUpperCase() || 'BYTES'];
    if (!factor) return null;

    const result = operatorValue / factor;
    const formatted = result % 1 === 0 ? result : result?.toFixed(2);
    return `${formatted} ${sizeUnit[index] === 'BYTES' ? 'Bytes' : sizeUnit[index] || 'Bytes'}`;
  };

  function convertFilter(inputFilter, sizeUnit = []) {
    const filter = inputFilter;
    const result = [];

    Object.keys(filter)?.forEach((key) => {
      const property = propertyList?.find((prop) => prop?.name === key);
      Object.entries(filter[key])?.forEach(([operatorKey, operatorValue]) => {
        const operator = typesAccepted?.find(
          (op) => op?.value === getOperatorMapping(operatorKey)
        );
        result.push({
          property: {
            label: property?.label,
            name: property?.name,
            type: property?.type
          },
          operator: {
            label: operator?.label,
            typesAccepted: operator?.typesAccepted,
            value: operator?.value
          },
          value: key === 'size' ? bytesToString(inputFilter, key, operatorKey, operatorValue, sizeUnit) || operatorValue : operatorValue
        });
      });
    });
    return result;
  }

  function extractSizeUnits(filters) {
    const units = [];
    for (const { property, value } of filters) {
      if (property?.name?.toLowerCase() === 'size' && typeof value === 'string') {
        const match = value?.match(/[\d.]+\s*(bytes|kb|mb|gb|tb|pb)?/i);
        if (match && match[1]) {
          const unit = match[1]?.toUpperCase();
          units?.push(unit);
        }
      }
    }
    return [...units];
  }

  const handleCloseDialog = () => {
    handleClose();
    setSaveClicked(false);
    setIsEditMode(false);
    setNewColorTags({ label: '', color: '#A9B4BE' });
    setGroupSelection('new');
    setSelectedColorLabelId([]);
  };

  const formik = useFormik({
    initialValues: {
      name: '',
      action: '',
      target: '',
      source: '',
      triggerType: '',
      scheduleType: 'daily',
      interval: '',
      dailyStartTime: '',
      weeklyStartTime: '',
      weekDay: [],
      tag: '',
      userMetadataTemplate: '',
      extendedMetadataProvider: '',
    },
    validationSchema: () => Yup.object().shape({
      name: CustomYup.stringReq,
      action: CustomYup.stringReq,
      target: CustomYup.stringReq,
      source: formik?.values?.triggerType !== 'csvWatch' ? CustomYup.stringReq : CustomYup.string,
      triggerType: CustomYup.stringReq,
      dailyStartTime: CustomYup.string.when('scheduleType', {
        is: (scheduleType) => scheduleType === 'daily' && formik?.values?.triggerType === 'schedule',
        then: CustomYup.stringReq
          .test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
        otherwise: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
      }),
      weeklyStartTime: CustomYup.string.when('scheduleType', {
        is: (scheduleType) => scheduleType === 'weekly' && formik?.values?.triggerType === 'schedule',
        then: CustomYup.stringReq
          .test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
        otherwise: CustomYup.string.test('isInvalidDate', 'Invalid Date', (value) => value !== 'Invalid Date'),
      }),
      weekDay: (formik?.values?.scheduleType === 'weekly' && formik?.values?.triggerType === 'schedule') ? CustomYup.arrayReq : CustomYup.array,
      userMetadataTemplate: formik?.values?.triggerType === 'onMetadataAdd' ? CustomYup.stringReq : CustomYup.string,
      extendedMetadataProvider: formik?.values?.triggerType === 'onMetadataAdd' ? CustomYup.stringReq : CustomYup.string
    }),
    onSubmit: async (values) => {
      const payload = {
        ...(!isEditMode ? { name: formik?.values?.name } : {}),
        ...(formik?.values?.triggerType !== 'csvWatch' ? { sourceRepoGuid: formik?.values?.source } : {}),
        actionId: formik?.values?.action,
        targetRepoGuid: formik?.values?.target,
        ...(!isEditMode ? { triggerType: formik?.values?.triggerType } : {}),
        ...((formik?.values?.triggerType === 'onCatalogAdd' || formik?.values?.triggerType === 'csvWatch' || formik?.values?.triggerType === 'onMetadataAdd') ? {} : { schedule: {
          frequency: formik?.values?.scheduleType,
          scheduleTime: formik?.values?.scheduleType === 'daily' ? formik?.values?.dailyStartTime : formik?.values?.weeklyStartTime,
          ...((formik?.values?.scheduleType === 'weekly' && formik?.values?.triggerType === 'schedule') ? { dayOfWeek: formik?.values?.weekDay } : {}),
        } }),
        ...((showData === 'tag' && formik?.values?.triggerType !== 'csvWatch') ? { tags: [...appliedTags] } : {}),
        ...((showData === 'filters' && formik?.values?.triggerType !== 'csvWatch') ? { filter: filterPayloadData(appliedFilters?.filters) } : {}),
        ...((showData === 'filters' && formik?.values?.triggerType !== 'csvWatch') ? { sizeUnit: extractSizeUnits(appliedFilters?.filters) } : {}),
        ...(formik?.values?.triggerType === 'onMetadataAdd' ? { userMetadataTemplate: formik?.values?.userMetadataTemplate?.split(',').map((item) => item?.trim()) } : {}),
        ...(formik?.values?.triggerType === 'onMetadataAdd' ? { extendedMetadataProvider: formik?.values?.extendedMetadataProvider?.split(',').map((item) => item?.trim()) } : {})
      };

      if (isEditMode) {
        try {
          setSubmitLoader(true);
          const result = await projectApi.updateTrigger(automationData?._id, formik?.values?.triggerType, payload);
          handleToastOpen({
            message: result?.message,
            status: true
          });
          refreshAutomationList();
        } catch (err) {
          handleToastOpen({
            message: err?.data?.message,
            status: false
          });
          console.error(err);
        } finally {
          setSubmitLoader(false);
          handleCloseDialog();
        }
      } else {
        try {
          setSubmitLoader(true);
          const result = await projectApi.addTrigger(payload);
          handleToastOpen({
            message: result?.message,
            status: true
          });
          refreshAutomationList();
          handleCloseDialog();
        } catch (err) {
          handleToastOpen({
            message: err?.data?.message,
            status: false
          });
          console.error(err);
        } finally {
          setSubmitLoader(false);
        }
      }
    }
  });

  const getPayload = () => {
    const payload = {
      ...(!isEditMode ? { name: formik?.values?.name } : {}),
      ...(formik?.values?.triggerType !== 'csvWatch' ? { sourceRepoGuid: formik?.values?.source } : {}),
      actionId: formik?.values?.action,
      targetRepoGuid: formik?.values?.target,
      ...(!isEditMode ? { triggerType: formik?.values?.triggerType } : {}),
      ...((formik?.values?.triggerType === 'onCatalogAdd' || formik?.values?.triggerType === 'csvWatch' || formik?.values?.triggerType === 'onMetadataAdd') ? {} : { schedule: {
        frequency: formik?.values?.scheduleType,
        scheduleTime: formik?.values?.scheduleType === 'daily' ? formik?.values?.dailyStartTime : formik?.values?.weeklyStartTime,
        dayOfWeek: formik?.values?.weekDay,
      } }),
      ...((showData === 'tag' && formik?.values?.triggerType !== 'csvWatch') ? { tags: [...appliedTags] } : {}),
      ...((showData === 'filters' && formik?.values?.triggerType !== 'csvWatch') ? { filter: filterPayloadData(appliedFilters?.filters) } : {}),
      ...((showData === 'filters' && formik?.values?.triggerType !== 'csvWatch') ? { sizeUnit: extractSizeUnits(appliedFilters?.filters) } : {}),
      ...(formik?.values?.triggerType === 'onMetadataAdd' ? { userMetadataTemplate: formik?.values?.userMetadataTemplate?.split(',').map((item) => item?.trim()) } : {}),
      ...(formik?.values?.triggerType === 'onMetadataAdd' ? { extendedMetadataProvider: formik?.values?.extendedMetadataProvider?.split(',').map((item) => item?.trim()) } : {})
    };
    return payload;
  };

  const getActionListData = async () => {
    try {
      setLoader((prev) => ({ ...prev, action: true }));
      const res = await projectApi.getActions();
      setActionsList([...res?.result]);

      if (isEditMode) {
        const data = res?.result?.find((item) => item?._id === automationData?.actionId);
        formik.setFieldValue('action', data?._id || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoader((prev) => ({ ...prev, action: false }));
    }
  };

  const getColorLabelList = async () => {
    try {
      setColorLabelList(null);
      const res = await projectApi.getColorLabelsList('action');
      setColorLabelList([...res?.result]);
    } catch (err) {
      setColorLabelList([]);
      console.error(err);
    }
  };

  const getSchemaData = async () => {
    setIsSchemaListloading(true);
    try {
      const res = await projectApi.getMetaDataSchemaList(page, 25);
      if (res?.result?.length === 0) {
        setHasMore(false); // ✅ Stop infinite scroll
      } else {
        setSchemaList((prev) => {
          const combined = [...prev, ...res?.result];
          const unique = Array.from(new Map(combined?.map((item) => [item?._id, item]))?.values());
          return unique;
        });
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setIsSchemaListloading(false);
    }
  };

  useEffect(() => {
    getActionListData();
    getColorLabelList();
    (async () => {
      try {
        setLoader((prev) => ({ ...prev, source: true, target: true }));
        let projects = await projectApi.getCollectionProject('false');
        projects = projects.sort((a: any, b: any) => (a.projectName < b.projectName ? -1 : 1));
        if (isEditMode) {
          if (automationData?.sourceRepoGuid) {
            const SourceData = projects?.find((item) => item?.repoGuid === automationData?.sourceRepoGuid);
            formik.setFieldValue('source', SourceData?.repoGuid || '');
          }
          if (automationData?.targetRepoGuid) {
            const targetData = projects?.find((item) => item?.repoGuid === automationData?.targetRepoGuid);
            formik.setFieldValue('target', targetData?.repoGuid || '');
          }
        }
        setSourceProjectsState([...projects]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoader((prev) => ({ ...prev, source: false, target: false }));
      }
    })();
  }, []);

  useEffect(() => {
    if (formik?.values?.triggerType === 'onCatalogAdd' || formik?.values?.triggerType === 'onMetadataAdd') {
      setFilteredBy('filters');
      setShowData('filters');
    }
  }, [formik?.values?.triggerType]);

  useEffect(() => {
    if (showData === 'tag') {
      setAppliedFilters({ filters: [], condition: 'and' });
    } else {
      setAppliedTags([]);
    }
  }, [showData, formik?.values?.triggerType]);

  useEffect(() => {
    getSchemaData();
  }, [page]);

  useEffect(() => {
    if (isEditMode) {
      if (automationData?.filter) {
        const data = convertFilter(automationData?.filter, automationData?.sizeUnit);
        setAppliedFilters((prevState) => ({ ...prevState, filters: [...data] }));
        setFilteredBy('filters');
        setShowData('filters');
      }
      if (automationData?.tags?.length > 0) {
        setFilteredBy('tag');
        setShowData('tag');
        setAppliedTags([...automationData?.tags]);
      }
      if (automationData?.schedule?.frequency === 'daily') {
        formik?.setFieldValue('scheduleType', 'daily');
        formik?.setFieldValue('dailyStartTime', automationData?.schedule?.scheduleTime);
      }

      if (automationData?.schedule?.frequency === 'weekly') {
        formik?.setFieldValue('scheduleType', 'weekly');
        formik?.setFieldValue('weeklyStartTime', automationData?.schedule?.scheduleTime);
        formik?.setFieldValue('weekDay', [...automationData?.schedule?.dayOfWeek]);
      }

      if (automationData?.type === 'onMetadataAdd') {
        formik?.setFieldValue('userMetadataTemplate', Array.isArray(automationData?.userMetadataTemplate) ? automationData?.userMetadataTemplate?.join(', ') : automationData?.userMetadataTemplate || '');
        formik.setFieldValue('extendedMetadataProvider', Array.isArray(automationData?.extendedMetadataProvider) ? automationData?.extendedMetadataProvider?.join(',') : automationData?.extendedMetadataProvider || '');
      }
      formik?.setFieldValue('name', automationData?.name);
      formik.setFieldValue('triggerType', automationData?.type);
    }
  }, [isEditMode]);

  const applyFilter = (filters, condition) => {
    setAppliedFilters({ filters, condition });
    setOpenFilterDialog(false); setIsEditFilterView(false);
  };

  const applyTags = (tags) => {
    setAppliedTags([...tags]);
    setOpenFilterDialog(false); setIsEditFilterView(false);
  };

  const handleDeleteChip = (index) => {
    if (showData === 'filters') {
      const temp = appliedFilters?.filters?.filter((e, i) => i !== index);
      setAppliedFilters({ ...appliedFilters, filters: temp });
    } else {
      const temp = appliedTags?.filter((e, i) => i !== index);
      setAppliedTags([...temp]);
    }
  };

  const getSchemaById = async (id) => {
    try {
      const res = await projectApi.getSchemaById(id);
      setEditSchemaData(res?.metadataSchema);
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditMetaConfigData = (row) => {
    const data = row?.map((item) => {
      if (item?.type === 'meta_move' || item?.type === 'meta_clone') {
        const updatedItem = {
          ...item,
          metaConfig: metadataTypeList
            .filter((val) => item.metaConfig[val.value])
            .map((val) => ({ label: val.label, value: val.value })),
          listOfProvider: item.metaConfig.listOfProvider.length > 0 ? item.metaConfig.listOfProvider?.join(',') : '',
          listOfAiEnrichedProvider: item.metaConfig.listOfAiEnrichedProvider.length > 0 ? item.metaConfig.listOfAiEnrichedProvider?.join(',') : ''
        };

        return updatedItem;
      }
      return item;
    });
    return data;
  };

  const handleEditData = (row) => {
    setNewActionName(row?.actionName);
    setNewActionDesc(row?.description);
    setNewColorTags({ label: row?.colorLabels?.label, color: row?.colorLabels?.colorCode });
    setMultipleFields(handleEditMetaConfigData(row?.actions));
    const SchemaId = row?.actions?.find((item) => item?.metadataSchemaId);
    if (SchemaId?.metadataSchemaId?.length > 0) {
      getSchemaById(SchemaId?.metadataSchemaId);
    }
  };

  function normalizePayload(input) {
    const result = { ...input };

    if (result?.type !== 'addTag' && result?.type !== 'removeTag') {
      delete result?.tag;
    }

    if (result?.type !== 'json_export') {
      delete result?.metadataSchemaId;
    }

    if (result?.type !== 'csv_export') {
      delete result?.totalCSVExport;
    }

    return result || {};
  }

  const transformed = () => multipleFields?.map((item) => {
    if (!item.metaConfig) return normalizePayload(item);
    let data = {};
    const transformedMetaConfig = item?.metaConfig?.reduce((acc, cfg) => {
      acc[cfg?.value] = true;
      return {
        ...(acc),
        ...(item?.metaConfig?.some((cfg) => cfg?.value === 'extended') && (item?.listOfProvider?.length > 0) ? { listOfProvider: item?.listOfProvider?.split(',')?.map((v) => v?.trim())?.filter(Boolean) } : {}),
        ...(item?.metaConfig?.some((cfg) => cfg?.value === 'aiEnriched') && (item?.listOfAiEnrichedProvider?.length > 0) ? { listOfAiEnrichedProvider: item?.listOfAiEnrichedProvider?.split(',')?.map((v) => v?.trim())?.filter(Boolean) } : {}),
      };
    }, {});
    data = {
      metaConfig: transformedMetaConfig,
    };

    const { listOfAiEnrichedProvider, listOfProvider, metaConfig, ...newItem } = item;

    return {
      ...((listOfAiEnrichedProvider || listOfAiEnrichedProvider === '' || listOfProvider === '' || listOfProvider) ? normalizePayload(newItem) : normalizePayload(item)),
      ...(item?.type === 'meta_move' || item?.type === 'meta_clone' ? data : {}),
    };
  });

  const getTriggerActionPayload = () => ({
    actionName: newActionName,
    description: newActionDesc,
    ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
    actions: transformed(),
  });

  const UpdateAction = async () => {
    const payload = {
      actionName: newActionName,
      description: newActionDesc,
      ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
      actions: transformed(),
    };

    try {
      setSubmitLoader(true);
      const res = await projectApi.updateActions(selectedField?._id, payload);
      // getActionsData();
      getActionListData();
      handleToastOpen({
        message: res?.message,
        status: true
      });
      setAddActionDialog(false);
      setSaveClicked(false);
      setIsViewAction(false);
    } catch (error) {
      console.error(error);
      handleToastOpen({
        message: error?.data?.error,
        status: false
      });
    } finally {
      setSubmitLoader(false);
    }
  };

  const handleValue = (ind, name, strValue) => {
    const value = (name === 'tag' && strValue !== '') ? strValue?.split(',')?.map((e) => e?.trim()) : strValue;
    const newArr = multipleFields.map((item, i) => {
      if (i === ind) {
        return { ...item, type: item?.type, [name]: value };
      }
      return item;
    });
    setMultipleFields(newArr);
  };

  const handleAddFileds = () => {
    const lastElement = multipleFields[multipleFields.length - 1];
    const isValid = lastElement?.metaConfig?.length > 0;
    if (lastElement?.type?.length > 0 && (lastElement?.type === 'csv_export' ? lastElement?.totalCSVExport?.toString()?.length > 0 : lastElement?.type === 'json_export' ? lastElement?.metadataSchemaId?.toString()?.length > 0 : lastElement?.type === 'meta_move' || lastElement?.type === 'meta_clone' ? isValid : lastElement?.tag?.length > 0)) {
      setMultipleFields((prev) => ([...prev, blankTypeTagList]));
    }
  };

  const validateKey = (event) => {
    const { key } = event;
    const isAlphabet = /^[a-zA-Z]$/.test(key);
    const isNumeric = /^[0-9]$/.test(key);
    const controlKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
    const isAllowedSymbol = key === ',';

    if (!isAlphabet && !isNumeric && !controlKeys.includes(key) && !isAllowedSymbol) {
      event.preventDefault();
    }
  };

  const handlePaste = (event) => {
    const paste = event.clipboardData.getData('text');
    const isValidPaste = /^[a-zA-Z0-9,]+$/.test(paste);
    if (!isValidPaste) {
      event.preventDefault();
    }
  };

  const handleLabelChange = (newLabel) => {
    setDefaultColorLabel(newLabel);
  };

  const handleColorChange = (newColorCode) => {
    setDefaultColorPicker(newColorCode);
    // setNewColorTags((prev) => ({ ...prev, color: newColorCode }));
  };

  const ListboxComponent = React.forwardRef((
    props: any,
    ref: React.Ref<HTMLUListElement>
  ) => {
    const { children, ...other } = props;

    const handleScroll = (event: React.UIEvent<HTMLElement>) => {
      const listboxNode = event.currentTarget;
      const bottom = listboxNode.scrollHeight - listboxNode.scrollTop
        <= listboxNode.clientHeight + 30;

      if (bottom && !isSChemaListLoading && hasMore) {
        setPage((prev) => prev + 1);
      }
    };

    return (
      <ul
        {...other}
        ref={ref}
        onScroll={handleScroll}
        style={{
          maxHeight: 300,
          overflow: 'auto',
          margin: 0,
          padding: 0,
          listStyle: 'none',
          backgroundColor: '#1b1b23',
          color: '#fff',
          borderRadius: 4,
        }}
      >
        {children}
        {isSChemaListLoading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 1.2,
              backgroundColor: '#1b1b23',
              borderTop: '1px solid #2b2b38',
            }}
          >
            <CircularProgress size={18} sx={{ color: '#32487f' }} />
          </Box>
        )}
      </ul>
    );
  });

  useEffect(() => {
    if (colorPicker) {
      setDefaultColorPicker(newColorTags?.color);
      setDefaultColorLabel(newColorTags?.label);
    }
  }, [colorPicker]);

  const customList = (items) => (
    <Box>
      <Table
        size="medium"
        sx={{ borderRadius: '8px', overflow: 'hidden' }}
      >
        <TableHead sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          backgroundColor: darkPrimary.dark,
          height: '36px'
        }}
        >
          <TableRow sx={{ backgroundColor: darkPrimary.dark }}>
            <TableCell
              sx={{
                p: '0px',
                paddingLeft: '12px',
                borderRadius: '6px 0 0 0',
                height: '56px',
                width: '110px',

              }}
              colSpan={2}
            >
              {' '}
              {/* Top left corner */}
              Acts
            </TableCell>
            <TableCell
              sx={{
                p: '0px', // Increased padding for height
                // borderRadius: '0 6px 0 0',
                height: '56px',
                width: '160px'
              }}
              align="left"
            >
              {' '}
              {/* Top right corner */}
              Tags/Number
            </TableCell>
            <TableCell
              sx={{
                p: '0px', // Increased padding for height
                // borderRadius: '0 6px 0 0',
                height: '56px',
                width: '160px'
              }}
              align="left"
            >
              {' '}
              {/* Top right corner */}
              List Of Provider
            </TableCell>
            <TableCell
              sx={{
                p: '0px', // Increased padding for height
                borderRadius: '0 6px 0 0',
                height: '56px',
                width: '160px'
              }}
              align="left"
            >
              {' '}
              {/* Top right corner */}
              List Of AI ENriched Provider
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody sx={{ bgcolor: 'background.paper', overflow: 'auto' }}>
          {items?.map((value, index) => {
            const labelId = `transfer-list-all-item-${value?.type}-label`;
            const getType = Types?.find((item) => item?.value === value?.type);
            const getTag = value?.tag?.length > 0 ? value?.tag?.join(', ') : value?.metadataSchemaId?.length > 0 ? editSchemaData?.name : (getType?.value === 'meta_move' || getType?.value === 'meta_clone') ? value.metaConfig?.map((item) => item?.label)?.join(', ') : value?.totalCSVExport?.toString();

            return (
              <TableRow>
                <TableCell
                  sx={{
                    p: '0px',
                    paddingLeft: '12px',
                    borderRadius: '0 0 0 6px',
                    height: '35px',
                  }}
                  colSpan={2}
                  align="left"
                >
                  <ListItemIcon>
                    <ListItemButton sx={{ p: 0 }}>
                      <Tooltip title={getType?.label}>
                        <ListItemText
                          id={labelId}
                          primary={<Typography variant="body2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100px' }}>{getType?.label}</Typography>}
                        />
                      </Tooltip>
                    </ListItemButton>
                  </ListItemIcon>
                </TableCell>

                <TableCell
                  sx={{
                    p: '0px',
                    // borderRadius: '0 0 6px 0',
                    height: '35px',
                  }}
                  align="left"
                >
                  <Tooltip title={getTag}>
                    <Typography variant="body2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100px' }}>
                      {getTag}
                    </Typography>
                  </Tooltip>
                </TableCell>

                <TableCell
                  sx={{
                    p: '0px',
                    // borderRadius: '0 0 6px 0',
                    height: '35px',
                  }}
                  align="left"
                >
                  <Tooltip title={value?.listOfProvider}>
                    <Typography variant="body2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100px' }}>
                      {value?.listOfProvider}
                    </Typography>
                  </Tooltip>
                </TableCell>

                <TableCell
                  sx={{
                    p: '0px',
                    borderRadius: '0 0 6px 0',
                    height: '35px',
                  }}
                  align="left"
                >
                  <Tooltip title={value?.listOfAiEnrichedProvider}>
                    <Typography variant="body2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100px' }}>
                      {value?.listOfAiEnrichedProvider}
                    </Typography>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Dialog
          open={open}
          onClose={(e) => {
            handleCloseDialog();
          }}
          PaperProps={{ sx: { maxWidth: '950px', width: '750px' } }}
        >
          <DialogTitle style={{ padding: '32px 16px 32px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {isEditMode ? 'Edit' : 'Add'}
            {' '}
            Automation
          </DialogTitle>
          <IconButton
            onClick={() => handleCloseDialog()} sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <Close />
          </IconButton>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Select Automation"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '24px' }}>
                    <SdSelect
                      autoFocus
                      name="triggerType"
                      disabled={isEditMode}
                      placeholder="Select Trigger Type"
                      value={formik?.values?.triggerType}
                      onChange={(e) => {
                        formik.setFieldValue('triggerType', e?.target?.value);
                      }}
                      error={!!(formik?.touched?.triggerType && formik?.errors?.triggerType && !formik?.values?.triggerType)}
                      helperText={formik?.touched?.triggerType && !formik?.values?.triggerType && formik?.errors?.triggerType}
                    >
                      <MenuItem key="schedule" value="schedule">On Schedule</MenuItem>
                      <MenuItem key="onCatalogAdd" value="onCatalogAdd">On Catalog Add</MenuItem>
                      <MenuItem key="csvWatch" value="csvWatch">On CSV Watch</MenuItem>
                      <MenuItem key="onMetadataAdd" value="onMetadataAdd">On Metadata Add</MenuItem>
                    </SdSelect>
                  </Box>
                )}
              />
            </Box>

            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Name"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '108px' }}>
                    <SdInput
                      variant="outlined"
                      name="name"
                      fullWidth
                      disabled={isEditMode}
                      sx={{
                        width: '100%',
                        '.MuiSelect-select': {
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }
                      }}
                      placeholder="Enter Name"
                      value={formik?.values?.name}
                      onChange={(event) => {
                        const { value } = event.target;
                        formik.setFieldValue('name', value);
                      }}
                      error={!!(formik?.touched?.name && formik?.errors?.name)}
                      helperText={formik?.touched?.name && formik?.errors?.name}
                    />
                  </Box>
                    )}
              />
            </Box>
            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Action"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '104px' }}>
                    <SdSelect
                      name="action"
                      placeholder="Select Action"
                      value={formik?.values?.action}
                      onChange={(e) => {
                        formik.setFieldValue('action', e?.target?.value);
                        // formik.setFieldValue('selectedProject', []);
                        // formik.setFieldValue('selectedTapes', []);
                      }}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                      IconComponent={(iconProps) => (
                        loader?.action === true ? (
                          <CircularProgress
                            size={20}
                            color="primary"
                            {...iconProps}
                          />
                        ) : (
                          <ArrowDropDown {...iconProps} />
                        )
                      )}
                      error={!!(formik?.touched?.action && formik?.errors?.action && !formik?.values?.action)}
                      helperText={formik?.touched?.action && !formik?.values?.action && formik?.errors?.action}
                    >
                      {
                            actionsList?.map((item) => (
                              <MenuItem key={item?._id} value={item?._id} sx={{ display: 'flex', justifyContent: 'space-between', '&:hover .edit-icon': { visibility: 'visible' } }}>
                                <Box>{item?.actionName}</Box>
                                <Box className="edit-icon" sx={{ visibility: 'hidden', display: 'flex', gap: '10px' }}>
                                  <IconButton onClick={() => { setIsViewAction(true); handleEditData(item); setSelectedField(item); setAddActionDialog(true); }} sx={{ borderRadius: '50%', padding: '0px' }}>
                                    <VisibilityIcon sx={{ color: '#7B61FF' }} fontSize="small" />
                                  </IconButton>
                                  <IconButton data-testid={`edit-${item?._id}`} onClick={() => { setIsViewAction(false); handleEditData(item); setSelectedField(item); setAddActionDialog(true); }} size="small" color="success" sx={{ padding: '0px' }}>
                                    <Edit fontSize="small" />
                                  </IconButton>
                                </Box>
                              </MenuItem>
                            ))
                          }
                    </SdSelect>
                  </Box>
                      )}
              />
            </Box>

            {formik?.values?.triggerType !== 'csvWatch' && (
            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Source"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '98px' }}>
                    <SdSelect
                      id="source"
                      name="source"
                      placeholder="Select Source"
                      value={formik?.values?.source}
                      onChange={(e) => {
                        formik.setFieldValue('source', e?.target?.value);
                      }}
                      IconComponent={(iconProps) => (
                        loader?.source === true ? (
                          <CircularProgress
                            size={20}
                            color="primary"
                            {...iconProps}
                          />
                        ) : (
                          <ArrowDropDown {...iconProps} />
                        )
                      )}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                      error={!!(formik?.touched?.source && formik?.errors?.source && !formik?.values?.source)}
                      helperText={formik?.touched?.source && !formik?.values?.source && formik?.errors?.source}
                    >
                      {
                        sourceProjectsState?.map((item) => (
                          <MenuItem key={item?.repoGuid} value={item?.repoGuid}>{item?.projectName}</MenuItem>
                        ))
                      }
                    </SdSelect>
                  </Box>
                )}
              />
            </Box>
            )}

            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Target"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '104px' }}>
                    <SdSelect
                      id="target"
                      name="target"
                      placeholder="Select Target"
                      value={formik?.values?.target}
                      onChange={(e) => {
                        formik.setFieldValue('target', e?.target?.value);
                      }}
                      IconComponent={(iconProps) => (
                        loader?.target === true ? (
                          <CircularProgress
                            size={20}
                            color="primary"
                            {...iconProps}
                          />
                        ) : (
                          <ArrowDropDown {...iconProps} />
                        )
                      )}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                      error={!!(formik?.touched?.target && formik?.errors?.target && !formik?.values?.target)}
                      helperText={formik?.touched?.target && !formik?.values?.target && formik?.errors?.target}
                    >
                      {
                        sourceProjectsState?.map((item) => (
                          <MenuItem key={item?.repoGuid} value={item?.repoGuid}>{item?.projectName}</MenuItem>
                        ))
                      }
                    </SdSelect>
                  </Box>
                )}
              />
            </Box>

            {formik?.values?.triggerType !== 'csvWatch' && (
              <Box sx={{ width: '100%' }}>
                <FormControlLabel
                  label="Filters By"
                  labelPlacement="start"
                  sx={{
                    m: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  control={(
                    <Box sx={{ width: 'calc(100% - 42px)', pl: '84px' }}>
                      <Box sx={{ width: '100%' }}>
                        <Button
                          variant="outlined"
                          sx={{ width: '100%',
                            height: '38px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            backgroundColor: lightNeutral[900],
                            ':hover': {
                              backgroundColor: lightNeutral[900],
                              border: '1px solid rgba(124, 133, 162, 0.5)',
                            },
                            border: '1px solid rgba(124, 133, 162, 0.5)'
                          }}
                        >
                          <Box sx={{ display: 'flex', minWidth: '360px' }}>
                            <Filter
                              viewBox="0 0 20 20" sx={{ marginRight: '0px', color: '#7b61ff' }}
                              onClick={() => {
                                setIsEditFilterView(false);
                                setOpenFilterDialog(true);
                              }}
                            />
                            <QueryRoot
                              onClick={() => {
                                setIsEditFilterView(true);
                                setOpenFilterDialog(true);
                                setFilteredBy(showData);
                              }}
                            >
                              {showData === 'filters' ? (
                                appliedFilters?.filters?.length > 0 && appliedFilters?.filters?.map((filter, index) => (
                                  <Tooltip title={filter?.value || ''}>
                                    <Chip style={{ cursor: 'pointer' }} label={filter?.value} onDelete={() => handleDeleteChip(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                                  </Tooltip>
                                ))
                              ) : (
                                appliedTags?.length > 0 && appliedTags?.map((value, index) => (
                                  <Tooltip title={value || ''}>
                                    <Chip style={{ cursor: 'pointer' }} label={value} onDelete={() => handleDeleteChip(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                                  </Tooltip>
                                ))
                              )}
                            </QueryRoot>
                          </Box>
                          {/* {(isSaveClicked && isFilteredByError && !addActionDialog) && <FormHelperText sx={{ whiteSpace: 'nowrap' }} error>This field is required</FormHelperText>} */}
                        </Button>
                      </Box>
                    </Box>
                    )}
                />
              </Box>
            )}

            {formik?.values?.triggerType === 'onMetadataAdd' && (
            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Template Name"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '40px' }}>
                    <SdInput
                      variant="outlined"
                      name="userMetadataTemplate"
                      fullWidth
                      sx={{
                        width: '100%',
                        '.MuiSelect-select': {
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }
                      }}
                      placeholder="Enter comma-delimited template names"
                      value={formik?.values?.userMetadataTemplate}
                      onChange={(event) => {
                        const { value } = event.target;
                        formik.setFieldValue('userMetadataTemplate', value);
                      }}
                      error={!!(formik?.touched?.userMetadataTemplate && formik?.errors?.userMetadataTemplate)}
                      helperText={formik?.touched?.userMetadataTemplate && formik?.errors?.userMetadataTemplate}
                    />
                  </Box>
                    )}
              />
            </Box>
            )}

            {formik?.values?.triggerType === 'onMetadataAdd' && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                label="Provider"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '88px' }}>
                    <SdInput
                      variant="outlined"
                      name="extendedMetadataProvider"
                      fullWidth
                      sx={{
                        width: '100%',
                        '.MuiSelect-select': {
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }
                      }}
                      placeholder="Enter comma-delimited provider names"
                      value={formik?.values?.extendedMetadataProvider}
                      onChange={(event) => {
                        const { value } = event.target;
                        formik.setFieldValue('extendedMetadataProvider', value);
                      }}
                      error={!!(formik?.touched?.extendedMetadataProvider && formik?.errors?.extendedMetadataProvider)}
                      helperText={formik?.touched?.extendedMetadataProvider && formik?.errors?.extendedMetadataProvider}
                    />
                  </Box>
                    )}
              />
              {/* <FormControlLabel
                id="provider"
                label="Provider"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '86px' }}>
                    <AutocompleteField
                      id="provider"
                      multiple
                      size="small"
                      name="extendedMetadataProvider"
                      disableCloseOnSelect
                      placeholder={!formik?.values?.extendedMetadataProvider?.length ? 'Select one or more provider' : ''}
                      renderTags={() => null}
                      options={objectConfigList}
                      getOptionLabel={(option: any) => option?.name || ''}
                      isOptionEqualToValue={(option: any, val: any) => option?.provider === val?.provider}
                      value={formik?.values?.extendedMetadataProvider}
                      onChange={(event, newValue: any) => {
                        formik.setFieldValue('extendedMetadataProvider', newValue);
                      }}
                      error={!!(formik?.touched?.extendedMetadataProvider && formik?.errors?.extendedMetadataProvider)}
                      helperText={formik?.touched?.extendedMetadataProvider && formik?.errors?.extendedMetadataProvider}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox
                            checked={selected}
                            sx={{ padding: '4px 9px' }}
                          />
                          {option?.name}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!formik?.values?.extendedMetadataProvider?.length ? 'Select one or more provider' : ''}
                          error={!!(formik?.touched?.extendedMetadataProvider && formik?.errors?.extendedMetadataProvider)}
                          InputProps={{
                            ...params.InputProps,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
                            startAdornment: (
                              <Typography
                                sx={{
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'auto',
                                  width: 'fit-content',
                                  maxWidth: '464px',
                                  '&::-webkit-scrollbar': { height: 0 },
                                }}
                              >
                                {formik?.values?.extendedMetadataProvider?.map((item) => item?.name)?.join(', ')}
                              </Typography>
                            ),
                          }}
                        />
                      )}
                    />
                  </Box>
                )}
              /> */}
            </Box>
            )}

            {formik?.values?.triggerType === 'schedule' && (
            <Box sx={{ display: 'flex' }}>
              <Typography variant="body2">Scheduling</Typography>
              <Stack sx={{ maxWidth: '700px', width: '100%', pl: '36px' }}>

                <Box sx={{ display: 'flex' }}>
                  <Box sx={{ flex: '0 0 100px', mt: '-5px' }}>
                    <FormControlLabel
                      control={(
                        <Radio
                          name="daily"
                          onChange={(e) => {
                            formik?.setFieldValue('scheduleType', 'daily');
                            formik?.setFieldValue('weeklyStartTime', '');
                            delete formik?.errors.weeklyStartTime;
                          }}
                          checked={formik?.values?.scheduleType === 'daily'}
                        />
                      )}
                      label="Daily"
                    />
                  </Box>
                  <Box sx={{ flexGrow: 1, mb: '25px' }}>
                    <div style={{ display: 'flex', gap: '33px', width: '50%' }}>
                      <div style={{ width: '100%' }}>
                        <Typography
                          variant="subtitle2"
                          display="block"
                          gutterBottom
                          sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
                        >
                          Run the selected directories every day at:
                        </Typography>
                        <div
                          style={{
                            marginTop: '10px',
                          }}
                        >
                          <SdTimeField
                            value={formik?.values?.dailyStartTime}
                            onChange={(e) => formik?.setFieldValue('dailyStartTime', e)}
                            disabled={formik?.values?.scheduleType !== 'daily'}
                            minutesStep={5}
                            placeholder="Start time"
                            error={
                              !!(
                                formik?.values.scheduleType === 'daily'
                                && formik?.touched.dailyStartTime
                                && formik?.errors.dailyStartTime
                              )
                            }
                            helperText={
                             formik?.values.scheduleType === 'daily'
                              && formik?.touched.dailyStartTime
                              && formik?.errors.dailyStartTime
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex' }}>
                  <Box sx={{ flex: '0 0 100px', mt: '-5px' }}>
                    <FormControlLabel
                      control={(
                        <Radio
                          name="weekly"
                          onChange={(e) => {
                            formik?.setFieldValue('scheduleType', 'weekly');
                            formik?.setFieldValue('dailyStartTime', '');
                            delete formik?.errors.dailyStartTime;
                          }}
                          checked={formik?.values?.scheduleType === 'weekly'}
                        />
                      )}
                      label="Weekly"
                    />
                  </Box>
                  <Box sx={{ flexGrow: 1, mb: '21px' }}>
                    <div style={{ display: 'flex', gap: '31px', marginBottom: '22px', width: '50%' }}>
                      <div style={{ width: '100%' }}>
                        <Typography
                          variant="subtitle2"
                          display="block"
                          gutterBottom
                          sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
                        >
                          Run the selected directories every week at:
                        </Typography>
                        <div style={{ marginTop: '10px' }}>
                          <SdTimeField
                            value={formik?.values?.weeklyStartTime}
                            onChange={(e) => formik?.setFieldValue('weeklyStartTime', e)}
                            disabled={formik?.values?.scheduleType !== 'weekly'}
                            minutesStep={5}
                            placeholder="Start time"
                            error={
                              !!(
                                formik?.values.scheduleType === 'weekly'
                                && formik?.touched.weeklyStartTime
                                && formik?.errors.weeklyStartTime
                              )
                            }
                            helperText={
                              formik?.values.scheduleType === 'weekly'
                              && formik?.touched.weeklyStartTime
                              && formik?.errors.weeklyStartTime
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <Grid
                      container
                      item
                      xs={12}
                      md={12}
                      columnSpacing={3}
                      sx={{ position: 'relative' }}
                    >
                      <Grid item xs={3} md={3}>
                        <FormControlLabel
                          disabled={formik.values.scheduleType !== 'weekly'}
                          control={(
                            <Checkbox
                              data-testid="allDays"
                              checked={weekDays.every((day) => formik.values?.weekDay.includes(day?.value))}
                              indeterminate={formik.values?.weekDay?.length > 0 && formik.values?.weekDay?.length < weekDays?.length}
                              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                                if (event?.target?.checked) {
                                  formik.setFieldValue('weekDay', [0, 1, 2, 3, 4, 5, 6]);
                                } else {
                                  formik.setFieldValue('weekDay', []);
                                }
                              }}
                            />
                          )}
                          label="All"
                        />
                      </Grid>
                      {
                        weekDays.map((item, index) => (
                          <Grid key={item?.value} item xs={3} md={3}>
                            <FormControlLabel
                              control={(
                                <Checkbox
                                  data-testid={`day${index}`}
                                  disabled={formik.values?.scheduleType !== 'weekly'}
                                  name="weekDay"
                                  checked={formik?.values?.scheduleType === 'weekly' && formik.values?.weekDay.includes(item?.value)}
                                  onChange={(e) => {
                                    const isChecked = e?.target?.checked;
                                    const currentDays = formik.values?.weekDay;
                                    if (isChecked) {
                                      formik.setFieldValue('weekDay', [...currentDays, item?.value]);
                                    } else {
                                      formik.setFieldValue(
                                        'weekDay',
                                        currentDays?.filter((v) => v !== item?.value)
                                      );
                                    }
                                  }}
                                />
                              )}
                              label={item?.label?.charAt(0)?.toUpperCase() + item?.label?.slice(1)}
                            />
                          </Grid>
                        ))
                      }
                      {
                        Boolean(formik.touched.weekDay && formik.errors.weekDay) && (
                          <Grid item xs={12}>
                            <FormHelperText error>{formik.touched.weekDay && formik.errors.weekDay}</FormHelperText>
                          </Grid>
                        )
                      }
                    </Grid>
                  </Box>
                </Box>

              </Stack>
            </Box>
            )}

          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={() => handleCloseDialog()}>Cancel</Button>
            <SdButtonGroup
              variant="contained"
              type="submit"
              onClick={() => {
                // if (formik?.values?.triggerType === 'csvWatch') {
                formik.handleSubmit();
                // }
                setSaveClicked(true);
              }}
              label="Submit"
              handleJsonClick={() => setShowJsonPayload('triggerUpdate')}
              loader={SubmitLoader}
            />
          </DialogActions>
        </Dialog>
      </form>
      {openFilterDialog && (
      <SdAnalysisTriggerFilterDialog
        open={openFilterDialog}
        handleClose={() => { setOpenFilterDialog(false); setIsEditFilterView(false); }}
        appliedFilters={appliedFilters}
        isEditFilterView={isEditFilterView}
        applyFilter={applyFilter}
        analysisType="triggerAutomation"
        properties={propertyList}
        filteredBy={filteredBy}
        setFilteredBy={setFilteredBy}
        applyTags={applyTags}
        appliedTags={appliedTags}
        TriggerType={formik?.values?.triggerType}
        setShowData={setShowData}
        showData={showData}
      />
      )}
      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[
          showJsonPyload === 'triggerUpdate'
            ? { url: isEditMode ? `/trigger/update?triggerId=${automationData?._id}&triggerType=${formik?.values?.triggerType}` : '/trigger/create', jsonData: getPayload() }
            : { url: `/action/update/${selectedField?._id}`, jsonData: getTriggerActionPayload() }
        ]}
      />
      )}

      <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
                      // TransitionComponent={TransitionZoom}
        title={isViewAction ? 'Action Details' : 'Edit Action'}
        message=""
                      // disabled={!newActionName?.length || !newActionDesc?.length || multipleFields?.some((item) => !item?.type?.length || !item?.tag?.length)}
        onCancel={() => {
          setAddActionDialog(false);
          setSaveClicked(false);
          setTimeout(() => {
            setIsViewAction(false);
          }, 1000);
        }}
        onConfirm={() => {
          setSaveClicked(true);

          if (newActionName?.length > 0 && newActionDesc?.length > 0 && multipleFields?.every((item) => item?.type?.length > 0 && (item?.type === 'csv_export' ? item?.totalCSVExport?.toString()?.length > 0 : item?.type === 'json_export' ? item?.metadataSchemaId?.toString()?.length > 0 : item?.type === 'meta_clone' || item?.type === 'meta_move' ? item?.metaConfig?.length > 0 : item?.tag?.length > 0) && (groupselection === 'new' ? newColorTags?.label?.length > 0 : selectedColorLabelId?.length > 0))) {
            if (selectedField?.colorLabels?.colorCode === newColorTags?.color && selectedField?.colorLabels?.label === newColorTags?.label && JSON.stringify(multipleFields) === JSON.stringify(selectedField?.actions)) {
              UpdateAction();
            } else {
              setIsConfirmDialog(true);
            }
          }
        }}
        open={addActionDialog}
        cancelText={!isViewAction && 'Cancel'}
        confirmText={!isViewAction && 'Update Action'}
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="JSON"
        additionalBtnColor="primary"
        additionalBtnVariant="contained"
        handleAdditionalBtn={() => setShowJsonPayload('addAction')}
        loader={SubmitLoader}
        size="700px"
        maxWidth="700px"
        extensionField={(
          <Box
            id="alert-dialog-slide-title"
            sx={{
              display: 'flex',
              gap: '20px',
              flexDirection: 'column',
              // alignItems: 'center',
              width: '100%',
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
                <FormControl sx={{ flexGrow: 1, ml: '78px' }} variant="outlined">
                  <>
                    {isViewAction ? (
                      <Typography variant="subtitle2">{newActionName}</Typography>
                    ) : (
                      <SdInput
                        variant="outlined"
                        placeholder="Enter Action Name"
                        InputProps={{
                          readOnly: isViewAction,
                        }}
                        onChange={(event) => setNewActionName(event.target.value)}
                        value={newActionName}
                        size="small"
                        error={isSaveClicked && !newActionName?.length}
                        helperText={isSaveClicked && (!newActionName?.length && 'Action name is required')}
                      />
                    )}
                  </>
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
                <FormControl sx={{ flexGrow: 1, ml: '40px' }} variant="outlined">
                  <>
                    {isViewAction ? (
                      <Typography variant="subtitle2">{newActionDesc}</Typography>
                    ) : (
                      <SdInput
                        variant="outlined"
                        placeholder="Enter Action Description"
                        InputProps={{
                          readOnly: isViewAction,
                        }}
                        onChange={(event) => setNewActionDesc(event.target.value)}
                        value={newActionDesc}
                        size="small"
                        autoFocus={false}
                        error={isSaveClicked && !newActionDesc?.length}
                        helperText={isSaveClicked && !newActionDesc?.length && 'Action description is required'}
                      />
                    )}
                  </>
                </FormControl>
                    )}
            />

            {!isViewAction && (
            <Box sx={{ width: '100%' }}>
              <Box sx={{ width: '100%', display: 'flex', mb: '10px' }}>
                <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center' }}>Group:</Typography>
                <Box sx={{ width: '100%', pl: '80px' }}>
                  <RadioGroup
                    name="recordType"
                    sx={{ display: 'flex', flexDirection: 'row' }}
                    value={groupselection}
                    onChange={(e) => {
                      setGroupSelection(e?.target?.value);
                    }}
                  >
                    <FormControlLabel
                      value="new"
                      control={<Radio />}
                      label="Create New"
                    />
                    <FormControlLabel
                      value="existing"
                      control={<Radio />}
                      label="Select Existing"
                    />
                  </RadioGroup>
                </Box>
              </Box>

              {groupselection === 'new' && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  width: '100%',
                }}
              >
                <Box
                  component="label"
                  htmlFor="action-desc"
                  sx={{
                    whiteSpace: 'nowrap',
                    fontWeight: 400,
                    color: 'white',
                    margin: 0,
                    fontSize: '14px',
                    letterSpacing: '0.15px',
                    lineHeight: 1.43,
                    fontFamily: 'Inter, sans-serif',
                    marginRight: '116px',
                  }}
                />

                <Tooltip title="Change color">
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Change color"
                    onClick={() => {
                      if (selectedColorLabelId?.length === 0) {
                        setColorPicker(true);
                      }
                      // setSelectedColorIndex(index);
                      // setColorPicker(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        // setSelectedColorIndex(index);
                        // setColorPicker(true);
                      }
                    }}
                    style={{
                      width: '25px',
                      height: '18px',
                      // borderRadius: '20%',
                      borderRadius: '50%',
                      backgroundColor: newColorTags?.color,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  />
                </Tooltip>
                <Box sx={{ width: '100%' }}>
                  <SdInput
                    id="action-desc"
                    variant="outlined"
                    placeholder="Enter a color label"
                    onChange={(event) => setNewColorTags((prev) => ({ ...prev, label: event.target.value }))}
                    value={newColorTags?.label}
                    size="small"
                    autoFocus={false}
                    sx={{ '& .MuiBox-root': { width: '100%' } }}
                    error={isSaveClicked && !newColorTags?.label?.length}
                    helperText={isSaveClicked && (!newColorTags?.label?.length && 'Color label is required')}
                  />
                </Box>
              </Box>
              )}

              {/* {outlined}
                          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <Button size="small" variant="contained">OR</Button>
                          </Box> */}

              {groupselection === 'existing' && (
              <Box sx={{ width: '100%' }}>
                <FormControlLabel
                  label=""
                  labelPlacement="start"
                  style={{
                    margin: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  control={(
                    <Box sx={{ width: '100%', pl: '122px' }}>
                      <AutocompleteField
                        multiple
                        size="small"
                        name="color"
                        data-testid="create color"
                        placeholder="Select the Group"
                        options={colorLabelList?.length > 0 ? [...colorLabelList] : []}
                        getOptionLabel={(option: any) => option?.label || ''}
                        isOptionEqualToValue={(option: any, val: any) => option?.label === val?.label}
                        error={isSaveClicked && selectedColorLabelId?.length === 0}
                        value={selectedColorLabelId}
                        onChange={(event: any, newValue: any[]) => {
                          if (selectedColorLabelId?.length === 1) {
                            const data = newValue?.[newValue.length - 1] || null;
                            if (data === null || data === undefined) {
                              setSelectedColorLabelId([]);
                            } else {
                              setSelectedColorLabelId([data]);
                            }
                          } else {
                            setSelectedColorLabelId(newValue);
                          }
                        }}
                        MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                        renderOption={(propsData, option: any, { selected }) => (
                          <li {...propsData} style={{ display: 'flex' }}>
                            <Box sx={{ pr: '10px', display: 'flex', alignItems: 'center' }}>
                              <div
                                role="button"
                                tabIndex={0}
                                aria-label="Change color"
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  borderRadius: '50%',
                                  backgroundColor: option?.colorCode,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  paddingTop: '5px',
                                }}
                              />
                            </Box>
                            {option?.label}
                          </li>
                        )}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            variant="outlined"
                            placeholder={selectedColorLabelId?.length === 0 ? 'Select the Group' : ''}
                            error={isSaveClicked && selectedColorLabelId?.length === 0}
                            helperText={(isSaveClicked && selectedColorLabelId?.length === 0) && 'Please select Group'}
                            InputProps={{
                              ...params.InputProps,
                              readOnly: true,
                              style: {
                                whiteSpace: 'nowrap',
                                overflowX: 'auto',
                                textOverflow: 'ellipsis',
                              },
                              startAdornment: (
                                <Typography
                                  sx={{
                                    fontSize: 14,
                                    fontWeight: 300,
                                    whiteSpace: 'nowrap',
                                    overflowX: 'auto',
                                    '&::-webkit-scrollbar': { height: 0 },
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {Array.isArray(selectedColorLabelId)
                                    && selectedColorLabelId.length > 0
                                    && selectedColorLabelId.length < 18
                                    && selectedColorLabelId.map((item, index) => (
                                      <Tooltip key={item?.label} title={item?.label || ''}>
                                        <Box sx={{ display: 'flex', gap: '5px' }}>
                                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <div
                                              role="button"
                                              tabIndex={0}
                                              aria-label="Change color"
                                              style={{
                                                width: '16px',
                                                height: '16px',
                                                borderRadius: '50%',
                                                backgroundColor: item?.colorCode,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                              }}
                                            />
                                          </Box>
                                          {item?.label}
                                        </Box>
                                      </Tooltip>
                                    ))}
                                  </Box>
                                </Typography>
                              ),
                              ...(colorLabelList === null
                                ? {
                                  endAdornment: (
                                    <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                  ),
                                }
                                : {}),
                            }}
                          />
                        )}
                      />
                      {/* {(isSaveClicked && selectedColorLabelId?.length === 0) && (<Typography sx={{ marginTop: '0px', fontWeight: 200, fontSize: '13px', color: '#F44336', display: 'flex', justifyContent: 'end' }}>Please select Group</Typography>)} */}

                    </Box>
                              )}
                />
              </Box>
              )}
            </Box>
            )}

            {isViewAction && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                gap: 1
              }}
            >
              <Box
                component="label"
                htmlFor="action-desc"
                sx={{
                  whiteSpace: 'nowrap',
                  fontWeight: 400,
                  color: 'white',
                  margin: 0,
                  fontSize: '14px',
                  letterSpacing: '0.15px',
                  lineHeight: 1.43,
                  fontFamily: 'Inter, sans-serif',
                  marginRight: '68px',
                }}
              >
                Group:
              </Box>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', }}>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Change color"
                  onClick={() => {
                    if (!isViewAction) {
                      setColorPicker(true);
                    }
                  // setSelectedColorIndex(index);
                  // setColorPicker(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                    // setSelectedColorIndex(index);
                    // setColorPicker(true);
                    }
                  }}
                  style={{
                    width: '18px',
                    height: '18px',
                    // borderRadius: '20%',
                    borderRadius: '50%',
                    backgroundColor: newColorTags?.color || '#A9B4BE',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                />
                <Typography variant="subtitle2">{newColorTags?.label}</Typography>
              </Box>

            </Box>
            )}

            <Box>
              {!isViewAction ? (
                multipleFields?.map(({ type, tag, totalCSVExport, metadataSchemaId, metaConfig = [], listOfProvider, listOfAiEnrichedProvider }, index, arr) => {
                  const extendedIncluded = metaConfig?.some((item) => ['extended'].includes(item?.value));
                  const aiEnrichedIncluded = metaConfig?.some((item) => ['aiEnriched'].includes(item?.value));
                  return (
                    <Box sx={{ width: '100%', display: 'flex', gap: '20px', marginBottom: '20px', pointerEvents: isViewAction ? 'none' : 'auto', }}>
                      <Box sx={{ display: 'box', height: '100%', alignItems: 'top' }}>
                        <SdSelect
                          label="Acts"
                          name="targetType"
                          placeholder="Select Action Acts"
                          width="210px"
                          value={type}
                          onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'type', e.target.value)}
                          error={isSaveClicked && !type?.length}
                          helperText={isSaveClicked && !type?.length && 'Acts is required'}
                        >
                          {Types?.map((e, i) => <MenuItem disabled={multipleFields?.some((item) => item?.type === e?.value)} value={e?.value} key={e?.label}>{e?.label}</MenuItem>)}
                        </SdSelect>
                        {(type === 'meta_clone' || type === 'meta_move') && (
                        <Typography sx={{ width: '210px', fontSize: '13px', color: '#ffa500' }}>Note: Native and Inherited metadata are exluded from Meta Clone and Meta Move</Typography>
                        )}
                      </Box>
                      {type === 'csv_export' ? (
                        <SdSelect
                          label="Number"
                          name="totalCSVExport"
                          placeholder="Select Number"
                          width="308px"
                          value={totalCSVExport || ''}
                          onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'totalCSVExport', e.target.value)}
                          error={isSaveClicked && !totalCSVExport?.toString()?.length}
                          helperText={(isSaveClicked && !totalCSVExport?.toString()?.length) && 'Number is required'}
                        >
                          {[1, 2, 3, 4, 5].map((num) => (<MenuItem key={num} value={num}>{num}</MenuItem>))}
                        </SdSelect>
                      ) : type === 'json_export' ? (
                        <AutocompleteField
                        // multiple
                          size="small"
                          name="metadataSchemaId"
                          label="Schema"
                          data-testid="metadataSchemaId"
                          placeholder="Select Schema"
                          options={schemaList}
                          value={schemaList?.find((opt) => opt?._id === metadataSchemaId) || editSchemaData}
                          inputValue={(schemaList?.find((opt) => opt?._id === metadataSchemaId)?.name || editSchemaData?.name)}
                          error={isSaveClicked && !metadataSchemaId?.toString()?.length}
                          helperText={(isSaveClicked && !metadataSchemaId?.toString()?.length) && 'Schema is required'}
                          ListboxComponent={
                                              ListboxComponent as React.ComponentType<React.HTMLAttributes<HTMLElement>>
                                            }
                          getOptionLabel={(option: any) => option?.name || ''}
                          isOptionEqualToValue={(option: any, val: any) => option?._id === val}
                          width="308px"
                          sx={{
                            '& .css-wb57ya-MuiFormControl-root-MuiTextField-root': {
                              width: '308px'
                            },
                            '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                              padding: '0px'
                            }
                          }}
                          onChange={(event: any, newValue: any) => {
                            handleValue(index, 'metadataSchemaId', newValue?._id || '');
                            setEditSchemaData(newValue === null ? {} : newValue);
                          }}
                          MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                          renderOption={(propsData, option: any, { selected }) => (
                            <li {...propsData} style={{ display: 'flex' }}>
                              {option?.name}
                            </li>
                          )}
                          renderInput={(params) => (
                            <TextField
                              {...params} placeholder="Select Schema" size="small" variant="outlined"
                              error={isSaveClicked && !metadataSchemaId?.toString()?.length}
                              helperText={(isSaveClicked && !metadataSchemaId?.toString()?.length) && 'Schema is required'}
                              InputProps={{
                                ...params.InputProps,
                              }}
                            />
                          )}
                        />
                      ) : (type === 'meta_clone' || type === 'meta_move') ? (
                        <Box sx={{ mb: '10px', width: '308px' }}>
                          <AutocompleteField
                            id="metadata"
                            multiple
                            size="small"
                            name="metadata"
                            label="Metadata"
                            disableCloseOnSelect
                            placeholder={!metaConfig?.length ? 'Select one or more metadata category' : ''}
                            renderTags={() => null}
                            options={metadataTypeList}
                            getOptionLabel={(option: any) => option?.label || ''}
                            isOptionEqualToValue={(option: any, val: any) => option?.value === val?.value}
                            value={metaConfig}
                            onChange={(e, newValue) => {
                              handleValue(index, 'metaConfig', newValue);
                            }}
                            error={isSaveClicked && !metaConfig?.length}
                            helperText={isSaveClicked && (!metaConfig?.length && 'Please select metadata')}
                            renderOption={(prop, option: any, { selected }) => (
                              <MenuItem {...prop}>
                                <Checkbox
                                  checked={selected}
                                  sx={{ padding: '4px 9px' }}
                                />
                                {option?.label}
                              </MenuItem>
                            )}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                variant="outlined"
                                placeholder={!metaConfig?.length ? 'Select one or more section' : ''}
                                error={isSaveClicked && !metaConfig?.length}
                                InputProps={{
                                  ...params.InputProps,
                                  style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
                                  startAdornment: (
                                    <Typography
                                      sx={{
                                        fontSize: 14,
                                        fontWeight: 300,
                                        whiteSpace: 'nowrap',
                                        overflowX: 'auto',
                                        width: '236px',
                                        maxWidth: 'fit-content',
                                        '&::-webkit-scrollbar': { height: 0 },
                                      }}
                                    >
                                      {metaConfig?.map((item) => item.label).join(', ')}
                                    </Typography>
                                  ),
                                }}
                              />
                            )}
                          />
                          {extendedIncluded && (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', mt: '10px' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <SdInput
                                variant="outlined"
                                label="Extended Metadata Providers"
                                placeholder="Enter comma-delimited provider names"
                                width="308px"
                                value={listOfProvider}
                                onKeyDown={validateKey}
                                onPaste={handlePaste}
                                onChange={(e) => handleValue(index, 'listOfProvider', e.target.value)}
                              />
                            </Box>
                          </Box>
                          )}
                          {aiEnrichedIncluded && (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', mt: '10px' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <SdInput
                                variant="outlined"
                                label="AI Enriched Metadata Providers"
                                placeholder="Enter comma-delimited provider names"
                                width="308px"
                                value={listOfAiEnrichedProvider}
                                onKeyDown={validateKey}
                                onPaste={handlePaste}
                                onChange={(e) => handleValue(index, 'listOfAiEnrichedProvider', e.target.value)}
                              />
                            </Box>
                          </Box>
                          )}
                        </Box>
                      ) : (

                        <SdInput
                          variant="outlined"
                          label="Tag"
                          name="tag"
                          placeholder="Add Action Tag"
                          InputProps={{
                            readOnly: isViewAction,
                          }}
                          width="308px"
                          disabled={type === 'csv_export'}
                          autoFocus={false}
                          value={tag}
                          onKeyDown={validateKey}
                          onPaste={handlePaste}
                          onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'tag', e.target.value)}
                          error={isSaveClicked && !tag?.length && type !== 'csv_export'}
                          helperText={isSaveClicked && !tag?.length && type !== 'csv_export' && 'Tag is required'}
                        />
                      )}
                      {/* <SdSelect
                      label="Tag"
                      name="targetType"
                      placeholder="Select Action Tag"
                      width="210px"
                      value={tag}
                      onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'tag', e.target.value)}
                      error={isSaveClicked && !tag?.length}
                      helperText={isSaveClicked && !tag?.length && 'Tag is required'}
                    >
                      {Tags?.map((e, i) => <MenuItem value={e?.value} key={e?.label}>{e?.label}</MenuItem>)}
                    </SdSelect> */}
                      {
                      arr.length !== 1
                      && (
                        <Box sx={{ display: 'flex', alignSelf: (type === 'meta_clone' || type === 'meta_move') ? 'center' : 'end', marginBottom: (type === 'meta_clone' || type === 'meta_move') ? (aiEnrichedIncluded && !extendedIncluded) ? '60px' : (extendedIncluded && !aiEnrichedIncluded) ? '60px' : (aiEnrichedIncluded && extendedIncluded) ? '130px' : '36px' : '10px', pointerEvents: isViewAction ? 'none' : 'auto', }}>
                          <Tooltip title="Remove">
                            <RemoveCircleOutlineIcon sx={{ cursor: 'pointer' }} color="disabled" onClick={() => setMultipleFields(multipleFields.filter((itm, ind) => ind !== index))} />
                          </Tooltip>
                        </Box>
                      )
                    }
                      {
                      (index === arr.length - 1)
                      && (
                      <Box sx={{ display: 'flex', alignSelf: (type === 'meta_clone' || type === 'meta_move') ? 'center' : 'end', marginBottom: (type === 'meta_clone' || type === 'meta_move') ? (aiEnrichedIncluded && !extendedIncluded) ? '60px' : (extendedIncluded && !aiEnrichedIncluded) ? '60px' : (aiEnrichedIncluded && extendedIncluded) ? '130px' : '36px' : '10px', pointerEvents: isViewAction ? 'none' : 'auto', }}>
                        <Tooltip title="Add">
                          <AddCircleOutline
                            sx={{ cursor: 'pointer' }} color="disabled"
                            onClick={() => handleAddFileds()}
                          />
                        </Tooltip>
                      </Box>
                      )
                    }
                    </Box>
                  );
                })

              ) : (
                customList(multipleFields)
              )}
            </Box>
          </Box>
                      )}
      />

      <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
        TransitionComponent={TransitionZoomCenter}
        // maxWidth="xs"
        // size="25%"
        message=""
        title="Edit a color label"
        open={colorPicker}
        onCancel={() => { setColorPicker(false); setDefaultColorPicker('#A9B4BE'); }}
        onConfirm={() => { setNewColorTags(({ label: defaultColorLabel, color: defaultColorPicker })); setColorPicker(false); }}
        confirmText="Ok"
        cancelText="Cancel"
        cancelVariant="text"
        extensionField={(
          <Box onClick={() => {}}>
            <FormControlLabel
              label="Name: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                cursor: 'default',
                justifyContent: 'space-between',
                alignItems: 'start',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '74px' }} variant="outlined">
                  <SdInput
                    name="name"
                    value={defaultColorLabel}
                    placeholder="Enter field name"
                    variant="outlined"
                    onChange={(e) => handleLabelChange(e.target.value)}
                    size="small"
                  />
                  <Box marginTop="30px">
                    {colorArray.map((row, rowIndex) => (
                      <div
                        key={row[0]}
                        style={{ display: 'flex' }}
                      >
                        {row.map((cc) => (
                          <Box
                            key={cc}
                            sx={{
                              width: '30px',
                              height: '30px',
                              backgroundColor: cc,
                              margin: '5px',
                              padding: '5px',
                              cursor: 'pointer',
                              borderRadius: '5px',
                              border: `2px solid ${defaultColorPicker === cc ? 'white' : 'transparent'}`,
                              transform: defaultColorPicker === cc ? 'scale(1.2)' : 'scale(1)',
                              transition: 'all 0.2s ease-in-out',
                              '&:hover': {
                                transform: defaultColorPicker === cc ? 'scale(1.2)' : 'scale(0.9)',
                              },
                            }}
                            onClick={() => handleColorChange(cc)}
                          />
                        ))}
                      </div>
                    ))}
                  </Box>
                </FormControl>
        )}
            />
          </Box>
        )}
      />

      <ConfirmationDialog
        message="You have made changes to the Group, Acts, or Tag. Are you sure you want to update the action with these changes?"
        onCancel={() => setIsConfirmDialog(false)}
        onConfirm={() => {
          UpdateAction();
          setIsConfirmDialog(false);
        }}
        open={isConfirmDialog}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </>
  );
};
